const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');
const api=require('../public/traffic-attribution');
test('tagged bio campaign retains safe labels and strips query strings',()=>{
 const row=api.parse('https://shop.example/start-custom-ring-design?utm_source=instagram&utm_medium=social&utm_campaign=custom_engagement&utm_content=bio&email=private@example.com','');
 assert.equal(row.source,'instagram');assert.equal(row.content,'bio');assert.equal(row.landingPath,'/start-custom-ring-design');assert.equal(row.evidence,'campaign_tag');assert.ok(!JSON.stringify(row).includes('private@'));
});
test('referral matching uses exact domains and does not invent identities',()=>{
 assert.equal(api.parse('https://shop.example/','https://l.instagram.com/redirect?secret=1').source,'instagram');
 assert.equal(api.parse('https://shop.example/','https://instagram.com.evil.example/').source,'other_referral');
 assert.equal(api.parse('https://shop.example/','https://shop.example/products').source,'direct_or_unknown');
 assert.equal(api.parse('not a url',''),null);
});
test('arbitrary fields, contact strings and script values are rejected',()=>{
 const result=api.sanitize({first:{source:'instagram',campaign:'person@example.com',content:'<script>',phone:'123'},last:{source:'facebook',medium:'4847612008',landingPath:'/user@example.com',observedAt:'not a date'},email:'secret'});
 assert.equal(result.first.campaign,undefined);assert.equal(result.last.medium,undefined);assert.equal(result.last.landingPath,undefined);assert.equal(result.last.observedAt,undefined);assert.equal(result.email,undefined);
});
function browser(blockStorage=false){const data=new Map();const window={location:{href:'https://shop.example/?utm_source=instagram&utm_medium=social&utm_content=bio'},document:{referrer:''},navigator:{doNotTrack:'0'},sessionStorage:{getItem:k=>{if(blockStorage)throw Error('blocked');return data.get(k)},setItem:(k,v)=>{if(blockStorage)throw Error('blocked');data.set(k,v)},removeItem:k=>data.delete(k)}};vm.runInNewContext(fs.readFileSync(require.resolve('../public/traffic-attribution'),'utf8'),{window,URL,Date});return window;}
test('consent, DNT and GPC suppress attribution and clear prior context',()=>{
 const w=browser();assert.deepEqual(JSON.parse(JSON.stringify(w.DonAttribution.capture({enabled:true,consentRequired:true}))),{});
 w.DonAttribution.capture({enabled:true,consentRequired:true,consentGranted:true});assert.equal(w.DonAttribution.get().first.source,'instagram');
 w.navigator.doNotTrack='1';assert.deepEqual(JSON.parse(JSON.stringify(w.DonAttribution.get())),{});
 w.navigator.doNotTrack='0';w.navigator.globalPrivacyControl=true;assert.deepEqual(JSON.parse(JSON.stringify(w.DonAttribution.capture({enabled:true}))),{});
});
test('internal navigation retains source; new campaign updates latest; blocked storage remains usable',()=>{
 const w=browser();w.DonAttribution.capture({enabled:true});w.location.href='https://shop.example/products';w.document.referrer='https://shop.example/';w.DonAttribution.capture({enabled:true});assert.equal(w.DonAttribution.get().last.source,'instagram');
 w.location.href='https://shop.example/?utm_source=facebook&utm_medium=social';w.DonAttribution.capture({enabled:true});assert.equal(w.DonAttribution.get().first.source,'instagram');assert.equal(w.DonAttribution.get().last.source,'facebook');
 assert.equal(w.DonAttribution.campaign().campaign_source,'facebook');
 const blocked=browser(true);assert.equal(blocked.DonAttribution.capture({enabled:true}).first.source,'instagram');
});

test('homepage loader obeys runtime consent and fails closed without leaking query strings',async()=>{
 async function run(options,consent='',failure=false){
  const w=browser();Object.assign(w.location,{origin:'https://shop.example',pathname:'/',hash:''});
  let start;const scripts=[];w.addEventListener=()=>{};w.setTimeout=fn=>{start=fn;};w.localStorage={getItem:()=>consent};
  w.document.querySelector=()=>null;w.document.head={appendChild:node=>scripts.push(node)};w.document.createElement=()=>({dataset:{},addEventListener(){}});
  vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../bootstrap.js'),'utf8'),{window:w,location:w.location,navigator:w.navigator,document:w.document,localStorage:w.localStorage,fetch:async()=>{if(failure)throw Error('offline');return {ok:true,json:async()=>({analytics:options})};}});
  await start();return {w,scripts};
 }
 assert.equal((await run({enabled:true,consentRequired:true,gaMeasurementId:'G-68DJH1C3QF'})).scripts.length,0);
 assert.equal((await run({enabled:false,gaMeasurementId:'G-68DJH1C3QF'})).scripts.length,0);
 assert.equal((await run({enabled:true,gaMeasurementId:'G-68DJH1C3QF'},'',true)).scripts.length,0);
 assert.equal((await run({enabled:true})).scripts.length,0,'missing measurement ID fails closed');
 assert.equal((await run({enabled:true,gaMeasurementId:'not-a-ga-id'})).scripts.length,0,'invalid measurement ID fails closed');
 const granted=await run({enabled:true,consentRequired:true,gaMeasurementId:'G-68DJH1C3QF'},'granted');assert.equal(granted.scripts.length,1);assert.equal(granted.w.DonAttribution.get().first.source,'instagram');
 const config=Array.from(granted.w.dataLayer[1]);assert.equal(config[0],'config');assert.equal(config[2].page_location,'https://shop.example/');assert.equal(config[2].campaign_source,'instagram');
});

