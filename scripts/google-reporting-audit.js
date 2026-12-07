const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const sourcePath = path.join(__dirname, '../server/_google-reporting.js');
const original = fs.readFileSync(sourcePath, 'utf8');
const patched = original.replace(/\r\n/g, '\n');

async function report(code, payloads, configured = true) {
  let reports = 0;
  const module = { exports: {} };
  const context = {
    module, Buffer, URLSearchParams, Date,
    process: { env: configured ? { GOOGLE_SERVICE_ACCOUNT_JSON: JSON.stringify({client_email:'fixture@example.invalid',private_key:'test-only'}), GOOGLE_ANALYTICS_PROPERTY_ID:'123' } : {} },
    require: (id) => { assert.equal(id, 'crypto'); return { sign: () => Buffer.from('test-only') }; },
    fetch: async (url, options) => {
      if (url.includes('oauth2.googleapis.com')) return {ok:true,json:async()=>({access_token:'test-only'})};
      assert(url.includes('analyticsdata.googleapis.com'));
      const body = JSON.parse(options.body);
      const index = reports++;
      assert.equal(body.dimensions.length, index === 2 ? 1 : 0);
      return { ok:true, json:async()=>payloads[index] };
    }
  };
  vm.runInNewContext(code, context, {filename:'_google-reporting.js'});
  return JSON.parse(JSON.stringify(await module.exports.reportingSnapshot()));
}

const row = (...values) => ({metricValues:values.map(value=>({value:String(value)}))});
(async () => {
  const payloads = [{rows:[row(123,7,2500)]},{rows:[row(80,3,900)]},{rows:[{dimensionValues:[{value:'/engagement-rings'}],...row(12,2,500)}]}];
  const fixed = await report(patched,payloads);
  assert.deepEqual(fixed.analytics.current,{sessions:123,keyEvents:7,revenue:2500});
  assert.deepEqual(fixed.analytics.previous,{sessions:80,keyEvents:3,revenue:900});
  assert.equal(fixed.analytics.topLandingPages[0].sessions,12);
  const legacy = await report(patched,[{totals:[row(4,1,25)]},{totals:[row(2,0,0)]},{rows:[]}]);
  assert.equal(legacy.analytics.current.sessions,4);
  const empty = await report(patched,[{rows:[]},{rows:[]},{rows:[]}]);
  assert.equal(empty.analytics.current.sessions,0);
  const unconfigured = await report(patched,[],false);
  assert.equal(unconfigured.configured,false);
  assert.equal(unconfigured.analytics,null);
  console.log('Five Google reporting regression checks passed; no external requests.');
})().catch(error=>{console.error(error);process.exitCode=1;});
