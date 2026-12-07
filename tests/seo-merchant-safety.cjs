const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const products = [
 {id:'priced', name:'Made to order ring', priceCents:180000, image:'don-logo.jpg'},
 {id:'quote', name:'Quote only', priceCents:180000, requiresQuote:true, image:'don-logo.jpg'},
 {id:'missing', name:'Missing artwork', priceCents:180000, image:'not-a-real-product.jpg'},
];
const filename=path.join(root,'server/merchant-feed.js');
const feedRequire = require('node:module').createRequire(filename);
const context={require:id=>id==='./_product-store'?{databaseConfigured:()=>false,listVisibleProducts:async()=>products,productSlug:p=>p.id}:feedRequire(id),__dirname:path.dirname(filename),module:{exports:{}},console};
vm.runInNewContext(fs.readFileSync(filename,'utf8')+';module.helpers={price,absoluteImage,optimizedLocalImage};',context);
assert.equal(context.module.helpers.price(products[1]),null);
assert.equal(context.module.helpers.absoluteImage('missing-artwork.jpg'),'');
assert.equal(context.module.helpers.absoluteImage('../package.json'),'');
assert.match(context.module.helpers.absoluteImage('don-logo.jpg'),/don-logo/);
assert.equal(context.module.helpers.absoluteImage('https://example.com/ring.jpg'),'https://example.com/ring.jpg');
(async()=>{
 let xml='';await context.module.exports({}, {setHeader(){},end:body=>xml=body});
 assert.match(xml,/<g:id>priced<\/g:id>/);assert.doesNotMatch(xml,/<g:id>(quote|missing)<\/g:id>/);
 assert.match(xml,/1800.00 USD/);assert.match(xml,/Made to order/);assert.match(xml,/<g:custom_label_0>made-to-order/);
 const seo=fs.readFileSync(path.join(root,'server/seo-pages.js'),'utf8');
 assert.doesNotMatch(seo,/shippingRate:|merchantReturnDays:|THEDON15|Toward your first custom order/);
 assert.match(seo,/opens: "08:00"/);assert.match(seo,/closes: "18:00"/);
 assert.doesNotMatch(seo,/streetAddress:/);assert.match(seo,/when financed/);
 console.log('PASS: quote exclusion, actual price, missing/traversal image rejection, made-to-order description, policy omission, approved hours and promotion');
})().catch(error=>{console.error(error);process.exitCode=1;});
