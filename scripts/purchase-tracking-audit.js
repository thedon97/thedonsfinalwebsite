const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const base=path.join(__dirname,'..');
const main=fs.readFileSync(path.join(base,'main.js'),'utf8');
function section(start,end){return main.slice(main.indexOf(start),main.indexOf(end,main.indexOf(start)));}
async function run(){
  const store=new Map(),events=[];
  const context={analyticsEnabled:false,navigator:{doNotTrack:'0'},location:{hash:'#/checkout-success?session_id=cs_test_confirmed'},sessionStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},URLSearchParams,Date,console,fetchWithTimeout:async()=>({ok:true,json:async()=>({paid:true,transactionId:'cs_test_confirmed',value:100,currency:'usd',items:[]})}),commerceItems:x=>x,trackEvent:(n,p)=>{events.push([n,p]);return true;}};
  vm.createContext(context);vm.runInContext(section('const purchaseTrackingInFlight =','\nfunction paymentStatusPage'),context);
  await context.verifyAndTrackPurchase();assert.equal(store.size,0,'disabled analytics must not mark a purchase delivered');
  context.analyticsEnabled=true;await context.verifyAndTrackPurchase();assert.equal(events.length,1);assert.equal(store.size,1);
  await context.verifyAndTrackPurchase();assert.equal(events.length,1,'reload must not queue a second purchase');
  store.clear();context.location.hash='#/checkout-success?session_id=cs_test_rejected';context.trackEvent=()=>false;await context.verifyAndTrackPurchase();assert.equal(store.size,0,'a rejected event must remain retryable');
  context.trackEvent=(n,p)=>{events.push([n,p]);return true;};context.navigator.doNotTrack='1';await context.verifyAndTrackPurchase();assert.equal(store.size,0,'DNT must suppress delivery');
  context.navigator.doNotTrack='0';context.navigator.globalPrivacyControl=true;await context.verifyAndTrackPurchase();assert.equal(store.size,0,'GPC must suppress delivery');
  context.navigator.globalPrivacyControl=false;
  let release,fetches=0;
  context.fetchWithTimeout=async()=>{fetches++;await new Promise(r=>release=r);return {ok:true,json:async()=>({paid:true,transactionId:'cs_test_concurrent',value:100,items:[]})};};
  context.location.hash='#/checkout-success?session_id=cs_test_concurrent';
  const first=context.verifyAndTrackPurchase(),second=context.verifyAndTrackPurchase();release();await Promise.all([first,second]);assert.equal(fetches,1,'simultaneous startup and init perform one verification');assert.equal(events.length,2,'simultaneous calls queue one event');
  context.location.hash='#/checkout-success?session_id=cs_test_retry';
  context.fetchWithTimeout=async()=>{throw Error('simulated outage');};await context.verifyAndTrackPurchase();
  context.fetchWithTimeout=async()=>({ok:true,json:async()=>({paid:false})});await context.verifyAndTrackPurchase();assert.equal(events.length,2,'unpaid or failed lookup does not queue');
  context.fetchWithTimeout=async()=>({ok:true,json:async()=>({paid:true,transactionId:'cs_test_retry',value:100,items:[]})});await context.verifyAndTrackPurchase();assert.equal(events.length,3,'failure and unpaid states remain retryable');
  context.location.hash='#/checkout-success?session_id=cs_test_blockedstorage';context.sessionStorage={getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}};await context.verifyAndTrackPurchase();await context.verifyAndTrackPurchase();assert.equal(events.length,4,'blocked storage still queues once per document');
  const source=fs.readFileSync(path.join(base,'server/checkout-session-status.js'),'utf8');
  let output;
  const session={id:'cs_test_confirmed',payment_status:'paid',amount_total:11800,total_details:{amount_tax:800,amount_shipping:1000},line_items:{data:[{amount_subtotal:11000,amount_tax:800,amount_total:10800,quantity:2,description:'Test ring',price:{product:{metadata:{product_id:'test'}}}}]}};
  const fakeStripe=class{constructor(){this.checkout={sessions:{retrieve:async()=>session}}}};
  const api={module:{exports:{}},require:n=>n==='stripe'?fakeStripe:{sendJson:(r,status,data)=>{output={status,data};}},process:{env:{STRIPE_SECRET_KEY:'mock-only'}},URL,console};
  vm.createContext(api);vm.runInContext(source,api);
  await api.module.exports({method:'GET',url:'/api/checkout-session-status?session_id=cs_test_confirmed'},{setHeader(){}});
  assert.equal(output.data.value,100,'GA4 revenue must exclude tax and shipping');assert.equal(output.data.items[0].price,50,'line value must use discounted total');
  session.line_items.data[0]={...session.line_items.data[0],amount_subtotal:11880,amount_total:10800,amount_tax:800,price:{tax_behavior:'inclusive'}};await api.module.exports({method:'GET',url:'/api/checkout-session-status?session_id=cs_test_confirmed'},{setHeader(){}});assert.equal(output.data.items[0].price,50,'inclusive tax must be removed after discount');
  session.payment_status='unpaid';await api.module.exports({method:'GET',url:'/api/checkout-session-status?session_id=cs_test_confirmed'},{setHeader(){}});assert.equal(output.data.paid,false);
  console.log('PASS: tracking privacy, delayed initialization, duplicate, concurrency, outage retry, unpaid retry, blocked storage, exclusive/inclusive tax and discount assertions; isolated mocks only.');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
