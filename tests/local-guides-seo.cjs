const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),guides=require('../public/local-guides.js'),handler=require('../server/seo-pages.js');
(async()=>{
 for(const p of Object.keys(guides.guides)){
  const g=guides.get(p);let html='';
  await handler({url:'/?action=page&path='+p},{setHeader(){},end:v=>html=v});
  assert.ok(g.title.length<=60,p+' title fits search results');
  assert.match(html,new RegExp('<title>'+g.title.replace('&','&amp;').replace(/[|]/g,'\\|')));
  assert.equal((html.match(/<h1\b/g)||[]).length,1,p+' has one h1');
  assert.match(html,/FAQPage/);
  assert.match(html,/"addressLocality":"Easton"/);
  assert.doesNotMatch(html,/streetAddress|Freemansburg|postalCode/,'no street address is published');
  assert.doesNotMatch(html,/Elite Jewelers|Don the Jeweler|guaranteed ranking|#1 jeweler/i,'no competitor names or ranking claims');
  for(const [,href] of g.related.map(([h])=>[h,h]))assert.ok(html.includes(`href="${href}"`),p+' links '+href);
 }
 const ctx={};vm.runInNewContext(fs.readFileSync(path.join(root,'public/local-guides.js'),'utf8'),ctx);
 for(const p of Object.keys(guides.guides))assert.equal(ctx.DonLocalGuides.render(p),guides.render(p),'server/client parity '+p);
 assert.match(fs.readFileSync(path.join(root,'dist/main.min.js'),'utf8'),/DonLocalGuides/,'guides ship in the client bundle');
 console.log('PASS local Easton/NYC guides: titles, one h1, FAQ schema, Easton locality without street address, internal links, server/client parity');
})().catch(e=>{console.error(e);process.exitCode=1});
