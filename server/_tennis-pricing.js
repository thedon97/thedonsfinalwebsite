// Owner-approved tennis pricing: supplier cost plus fifteen percent, rounded once.
function isTennisPiece(p){return /\btennis\b/i.test(p?.name||'')&&/\b(bracelet|chain|necklace)\b/i.test(p?.name||'');}
function wholesaleCents(costCents){const n=Number(costCents);return Number.isSafeInteger(n)&&n>0?Math.round(n*115/100):null;}
function publicOptions(fields){return (fields||[]).map(([label,values])=>[label,Array.isArray(values)?values.map(v=>Array.isArray(v)?v[0]:v):values]);}
function publicMetadata(value){if(Array.isArray(value))return value.map(publicMetadata);if(!value||typeof value!=='object')return value;const out={};for(const [k,v] of Object.entries(value)){if(/cost|supplierBasePrice|retailMarkup|unitPrice|^price$|^estimate$|priceCents|metalSurcharges/i.test(k))continue;out[k]=k==='fields'?publicOptions(v):publicMetadata(v);}return out;}
function tennisProduct(p){if(!isTennisPiece(p))return p;const hasSupplierCost=p.source==='lgd-jewelry';const cents=hasSupplierCost?wholesaleCents(Number(p.priceCents)):null;const meta=publicMetadata(p.metadata||{});if(!cents){meta.requiresQuote=true;meta.priceLabel='Request Pricing';}
return {...p,priceCents:cents,price:cents?cents/100:null,estimate:cents?cents/100:null,priceLabel:cents?'Wholesale price':'Request Pricing',requiresQuote:!cents||Boolean(p.requiresQuote||p.metadata?.requiresQuote),fields:publicOptions(p.fields||[]),metalSurcharges:{},metadata:meta};}
module.exports={isTennisPiece,wholesaleCents,tennisProduct};
