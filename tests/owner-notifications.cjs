const assert = require('node:assert/strict');
const {sendBusinessEmail} = require('../server/_email-service');
process.env.RESEND_API_KEY='mock';
process.env.RESEND_TO_EMAIL='owner@example.test';
process.env.CRON_SECRET='synthetic';
let calls=[],accept=false;
global.fetch=async (url,options)=>{
  assert.equal(url,'https://api.resend.com/emails');
  calls.push(options);
  return {ok:accept,status:accept?200:503,json:async()=>accept?{id:'mock-mail'}:{}};
};
const payload={type:'Synthetic request',customer:{name:'Synthetic',email:'example@example.test'},jewelry:{productName:'Example'}};
(async()=>{
  assert.equal((await sendBusinessEmail(payload)).ok,false);
  assert.equal(calls.length,3);
  assert.equal(new Set(calls.map(c=>c.body)).size,1);
  assert.equal(new Set(calls.map(c=>c.headers['Idempotency-Key'])).size,1);
  for(const call of calls) assert.equal(JSON.parse(call.body).to,'owner@example.test');
  console.log('PASS owner-only retry, stable provider key and identical content');
  if (!process.env.TEST_PGLITE) return;
  const {PGlite}=require(process.env.TEST_PGLITE);
  const db=new PGlite();
  try {
    const path=require.resolve('../server/_db');
    require.cache[path]={loaded:true,exports:{databaseConfigured:()=>true,query:async(sql,args)=>{
      if(sql.includes('CREATE TABLE'))return db.exec(sql);
      return db.query(sql,args);
    }}};
    const store=require('../server/_lead-store'),cron=require('../server/cron/owner-notifications');
    const preexisting=await store.createLead(payload);
    const pending=await store.createLead(payload);
    await store.updateLeadEmailStatus(pending.id,{businessEmailStatus:'failed',customerEmailStatus:'sent',status:'email_failed'});
    async function run(key) {
      const res={setHeader(){},end(s){this.body=JSON.parse(s)}};
      await cron({method:'GET',headers:{authorization:'Bearer '+key}},res);
      return res;
    }
    assert.equal((await run('bad')).statusCode,403);
    accept=true;
    assert.equal((await run('synthetic')).body.processed,1);
    assert.equal(calls.length,4);
    assert.equal(JSON.parse(calls.at(-1).body).to,'owner@example.test');
    assert.equal((await store.getLead(pending.id)).businessEmailStatus,'sent');
    assert.equal((await store.getLead(preexisting.id)).businessEmailStatus,'pending');
    assert.equal((await run('synthetic')).body.processed,0);
    console.log('PASS synthetic PostgreSQL queue, cron authorization, no historical replay, no customer send');
  }finally{await db.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
