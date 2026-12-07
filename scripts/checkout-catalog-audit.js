const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict');
delete process.env.DATABASE_URL;
const store=require('../server/_product-store');
async function main(){
 let body,sessionInput,payload, savedLeads=0;
 const contact=()=>({customer:{name:"Synthetic Checkout",email:"checkout@example.test",phone:"+12125550199"},followUpConsent:false,idempotencyKey:`catalog_audit_${String(savedLeads).padStart(8,"0")}`});
 const fakeStripe=class{constructor(){this.checkout={sessions:{create:async(input,opts)=>{assert.equal(opts.idempotencyKey,`checkout-${body.idempotencyKey}`);assert.equal(input.customer_email,body.customer.email);assert.equal(input.metadata.lead_id,`audit-${savedLeads}`);sessionInput=input;return {id:'cs_test_audit',client_secret:'audit_secret'}}}}}};
 const fakeRequire=id=>id==='stripe'?fakeStripe:id==='./_http'?{readJson:async()=>body,sendJson:(res,status,data)=>{res.statusCode=status;payload=data;}}:id==='./_product-store'?store:id==='./_lead-store'?{configured:()=>true,checkoutLead:async(p,key,hash)=>{assert.ok(p.customer.email);assert.ok(key);assert.match(hash,/^[a-f0-9]{64}$/);savedLeads++;return {id:savedLeads,publicId:`audit-${savedLeads}`};},updateLeadCheckout:async(id)=>({id,publicId:`audit-${id}`})}:id==='./send-request'?{_test:{processFallbackEmails:async()=>{},processLeadEmails:async()=>{},processCheckoutContactEmail:async()=>({ok:true})}}:require('../server/'+id.replace('./',''));
 const context={module:{exports:{}},require:fakeRequire,process:{env:{STRIPE_SECRET_KEY:'audit_mock_only',SITE_URL:'https://www.thedonjewelersandjewelrynyc.com'}},console:{warn(){},error(){}},URL};
 vm.createContext(context);vm.runInContext(fs.readFileSync('server/create-checkout-session.js','utf8'),context);
 const handler=context.module.exports,products=await store.listVisibleProducts(), failures=[];
 const priced=products.find(p=>p.priceCents&&!p.requiresQuote&&!p.metadata?.requiresQuote);const contactRequest={...contact(),productId:priced.id,contactOnly:true};body=contactRequest;sessionInput=null;delete context.process.env.STRIPE_SECRET_KEY;{const r={};await handler({method:'POST',headers:{}},r);assert.equal(r.statusCode,200);assert.ok(payload.contactSaved);assert.ok(payload.notificationOk);assert.equal(sessionInput,null,'no Stripe session during contact capture');assert.equal(savedLeads,1);}context.process.env.STRIPE_SECRET_KEY='audit_mock_only';

 let purchasable=0,quotes=0;
 for(const p of products){
  body={...contact(),productId:p.id,selections:{}};sessionInput=null;payload=null;
  const res={};await handler({method:'POST',headers:{host:'www.thedonjewelersandjewelrynyc.com'}},res);
  if(p.priceCents && !p.requiresQuote && !p.metadata?.requiresQuote){
   if(res.statusCode!==200 || !sessionInput || sessionInput.line_items[0].price_data.unit_amount!==p.priceCents) failures.push({id:p.id,status:res.statusCode,message:payload?.message,expected:p.priceCents,actual:sessionInput?.line_items?.[0]?.price_data?.unit_amount});
   else purchasable++;
  }else{assert.equal(res.statusCode,400);quotes++;}
 }
 body={...contact(),productId:products.find(p=>p.priceCents).id,selections:{Metal:'invalid-metal'}};const res={};await handler({method:'POST',headers:{}},res);assert.equal(res.statusCode,400);
 const tennis=require('../server/_tennis-builder');const tennisBase={...tennis.defaults,piece:'chain',length:18,pointer:25,style:'Lightweight',metalColor:'Yellow Gold'};
 body={...contact(),kind:'tennis-builder',configuration:{...tennisBase,priceCents:1,unitAmount:1}};sessionInput=null;{const r={};await handler({method:'POST',headers:{}},r);assert.equal(r.statusCode,200);assert.equal(sessionInput.line_items[0].price_data.unit_amount,tennis.calculate(tennisBase).priceCents);assert.equal(sessionInput.metadata.product_source,'tennis-builder');}
 for(const quoteOnly of [{karat:18},{style:'Bezel'},{diamondType:'colored'},{length:22}]){body={kind:'tennis-builder',configuration:{...tennisBase,...quoteOnly}};sessionInput=null;const r={};await handler({method:'POST',headers:{}},r);assert.equal(r.statusCode,400);assert.equal(sessionInput,null);}
 assert.equal(savedLeads,purchasable+2,'every purchasable catalog and tennis checkout must persist a lead');
 const result={persistedSyntheticLeads:savedLeads,mode:'isolated Stripe and email mocks; no external side effects',purchasable,quoteOnly:quotes,failures,invalidOptionRejected:true,tennisBuilderCheckoutRepriced:true,tennisBuilderQuoteOnlyRejected:true};
 fs.mkdirSync('audit',{recursive:true});fs.writeFileSync('audit/checkout-functions.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));if(failures.length)process.exitCode=1;
}
main().catch(e=>{console.error(e);process.exitCode=1});
