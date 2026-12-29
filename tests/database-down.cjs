const assert = require('node:assert/strict');
process.env.DATABASE_URL = 'postgres://invalid.invalid/test';
process.env.STRIPE_SECRET_KEY = 'sk_test_synthetic';
process.env.STRIPE_WEBHOOK_SECRET = 'synthetic';
let confirmations = 0;
let accepted = true, calls = [], messages = [], event;
function stub(id, exports) {
  const filename = require.resolve(id);
  require.cache[filename] = {loaded:true, filename, exports};
}
stub('pg',{Pool:class {async query(){throw Error('quota exceeded');}}});
stub('stripe',class {
  checkout = {sessions:{create: async (params,opts) => {
    calls.push({params,opts});
    return {id:'cs_test_stub',client_secret:'stub'};
  }}};
  webhooks = {constructEvent(raw,signature){
    if(signature!=='valid')throw Error('bad signature');
    return event;
  }};
});
stub('../server/_email-service',{
  businessEmail:()=> 'owner@example.test', requestSubject:()=> 'test', resendConfigured:()=>true,
  sendBusinessEmail:async p=>{messages.push(p);return {ok:accepted};},
  sendCustomerConfirmation:async()=>{confirmations++;return {ok:true}}
});
const checkout=require('../server/create-checkout-session');
const form=require('../server/send-request');
const hook=require('../server/stripe-webhook');
async function request(handler,body,signature){
  const req={method:'POST',headers:{'stripe-signature':signature},body:structuredClone(body),async *[Symbol.asyncIterator](){yield Buffer.from('{}');}};
  const res={setHeader(){},end(s){this.data=JSON.parse(s);}};
  await handler(req,res);
  assert.doesNotMatch(JSON.stringify(res.data),/quota|bypassed|database/i);
  return [res.statusCode,res.data];
}
(async()=>{
  const body={customer:{name:'TEST Do Not Fulfill',email:'test@example.test',phone:'2125550100'},productId:'pink-oval-engagement-ring',idempotencyKey:'database_down_12345',followUpConsent:true,price:1,unitAmount:1};
  const [status,capture]=await request(checkout,{...body,contactOnly:true});
  assert.equal(status,200);assert.equal(capture.contactSaved,false);assert.equal(messages.length,1);
  const [code,session]=await request(checkout,body);
  assert.equal(code,200);assert.equal(session.clientSecret,'stub');assert.equal(messages.length,2);
  const {params,opts}=calls[0];
  assert.equal(params.line_items[0].price_data.unit_amount,195000);
  assert.equal(params.metadata.customer_phone,body.customer.phone);
  assert.equal(params.metadata.customer_name,body.customer.name);
  assert.equal(params.metadata.lead_id,capture.leadId);
  assert.equal(opts.idempotencyKey,'checkout-'+body.idempotencyKey);
  for(const bad of [{customer:{}},{productId:'unknown'},{selections:{'Diamond Type':'Natural'}}])
    assert.equal((await request(checkout,{...body,...bad}))[0],400);
  assert.equal(calls.length,1);
  for(const type of ['Custom request','Appointment','Product inquiry','Consultation','Wholesale']){
    const [status,result]=await request(form,{type,customer:body.customer});
    assert.equal(status,200);assert.equal(result.saved,false);assert.equal(result.emailed,true);
    assert.equal(messages.at(-1).type,type);
  }
  event={type:'checkout.session.completed',data:{object:{id:'cs_test_stub',payment_status:'paid',metadata:params.metadata}}};
  const count=messages.length;
  assert.equal((await request(hook,{},'invalid'))[0],400);assert.equal(messages.length,count);
  assert.equal((await request(hook,{},'valid'))[0],200);assert.equal(messages.at(-1).notificationKey,'payment-cs_test_stub');
  const before=confirmations;
  event.type='checkout.session.expired';
  event.data.object.payment_status='unpaid';
  assert.equal((await request(hook,{},'valid'))[0],200);
  assert.equal(messages.at(-1).notificationKey,'checkout.session.expired-cs_test_stub');
  assert.equal(confirmations,before);
  accepted=false;
  assert.equal((await request(hook,{},'valid'))[0],503);
  assert.equal((await request(form,{customer:body.customer}))[0],503);
  assert.equal((await request(checkout,{...body,contactOnly:true}))[0],503);
  console.log('PASS database outage, server pricing, validation, email acceptance, signed Stripe fallback');
})().catch(e=>{console.error(e);process.exitCode=1;});
