const {wholesaleCents}=require('./_tennis-pricing');
// Private build-cost table (server-only). Never return cost components to a client.
const costs=require('./_tennis-build-costs');
const SKU=0,STYLE=1,PIECE=2,LENGTH=3,POINTER=4,MM=5,COUNT=6,CTW=7,GOLD_G=8,BUILD=9;
const PRICED_KARAT=14,PRICED_SHAPE='Round';
const PRICE_SOURCE='tennis-catalog-2026-11-01';

const sorted=(values)=>[...new Set(values)].sort((a,b)=>a-b);
// Public stone sizes per style and piece (no costs): pointer and millimetres only.
const sizes={};
for(const r of costs){const key=r[STYLE]+'|'+r[PIECE];(sizes[key]||(sizes[key]=new Map())).set(r[POINTER],r[MM]);}
for(const key of Object.keys(sizes))sizes[key]=[...sizes[key]].sort((a,b)=>a[0]-b[0]).map(([pointer,mm])=>({pointer,mm}));
const catalogPointers=sorted(costs.map(r=>r[POINTER]));
const legacyPointers=[2,5,10,15,20,25,30,40,50,75,100];

const options={piece:['chain','bracelet'],diamondType:['white','colored'],pointer:sorted([...catalogPointers,...legacyPointers]),karat:[14,18],metalColor:['White Gold','Yellow Gold','Rose Gold'],style:['Classic','Lightweight','Bezel','Custom'],shape:['Round','Oval','Emerald','Pear','Marquise'],color:['Any','Yellow','Pink','Blue','Green','Orange','Purple','Brown'],clarity:['VVS','VS','Confirm with jeweler'],chainLengths:[16,17,18,20,22,24,26,28,30],braceletLengths:[6,6.5,7,7.5,8,8.5,9],sizes,pricedLengths:{chain:[16,17,18],bracelet:[7]}};
const defaults={piece:'bracelet',diamondType:'white',pointer:6,length:7,karat:14,metalColor:'White Gold',style:'Classic',shape:'Round',color:'Any',clarity:'VVS'};

function validate(input={}){const c={...defaults};for(const key of Object.keys(defaults)){if(input[key]!==undefined&&input[key]!=='')c[key]=['pointer','length','karat'].includes(key)?Number(input[key]):String(input[key]);if(options[key]&&!options[key].includes(c[key]))throw Error('Please select a valid '+key+'.');}const lengths=c.piece==='chain'?options.chainLengths:options.braceletLengths;if(!lengths.includes(c.length))throw Error('Please choose an available length for this piece.');return c;}

// Exact catalog row for a white-diamond configuration, or null (quote only).
function catalogRow(c){if(c.diamondType!=='white'||c.karat!==PRICED_KARAT||c.shape!==PRICED_SHAPE||c.clarity==='Confirm with jeweler')return null;return costs.find(r=>r[STYLE]===c.style&&r[PIECE]===c.piece&&r[LENGTH]===c.length&&r[POINTER]===c.pointer)||null;}

function publicSpec(row){return {sku:row[SKU],stoneMm:row[MM],stoneCount:row[COUNT],totalCaratWeight:row[CTW],goldGrams:row[GOLD_G],diamondGrade:'F-G color, VVS clarity, CVD lab-grown'};}

function quoteReason(c){if(c.diamondType==='colored')return 'Colored diamond sets are matched by hand, so your jeweler prepares a personal quote.';if(c.karat!==PRICED_KARAT)return 'Instant pricing is available in 14K gold. 18K is quoted personally.';if(c.shape!==PRICED_SHAPE)return 'Instant pricing is available for round diamonds. Other shapes are quoted personally.';if(!['Classic','Lightweight'].includes(c.style))return 'Instant pricing covers Classic and Lightweight four-prong settings. This setting is quoted personally.';if(!options.pricedLengths[c.piece].includes(c.length))return 'Instant pricing covers '+(c.piece==='chain'?'16, 17 and 18 inch chains':'7 inch bracelets')+'. Your jeweler will quote this length personally.';if(c.clarity==='Confirm with jeweler')return 'Choose VVS or VS for an instant price, or request a personal quote.';return 'This diamond size is not in the instant-price collection for this setting. Choose a listed size or request a personal quote.';}

function calculate(input,diamonds=[],{stale=false}={}){const c=validate(input);const row=catalogRow(c);
 let stone=null;
 if(c.diamondType==='colored'&&input.stockNumber){const d=diamonds.find(d=>String(d.stockNumber)===String(input.stockNumber));if(!d||stale)throw Error('Please choose a current diamond reference or request sourcing.');const raw=Number(String(d.price||'').replace(/[$,\s]/g,''));if(!Number.isFinite(raw)||raw<=0)throw Error('This diamond requires a supplier quote.');if(Math.abs(Number(d.carat)-c.pointer/100)>.015||String(d.shape).toLowerCase()!==c.shape.toLowerCase()||/HPHT/i.test(d.growthMethod||''))throw Error('This diamond does not match the selected size and shape.');stone={stockNumber:d.stockNumber,reportNumber:d.reportNumber||'',carat:d.carat,color:d.color,shape:d.shape,priceCents:wholesaleCents(Math.round(raw*100))};}
 const priceCents=row?wholesaleCents(row[BUILD]):null;
 if(priceCents){const s=publicSpec(row);return {configuration:c,priceCents,requiresQuote:false,payable:true,priceLabel:'Made-to-order price',priceVersion:PRICE_SOURCE,spec:s,message:'Made to order in 14K '+c.metalColor.toLowerCase()+' with '+s.stoneCount+' round lab-grown diamonds (about '+s.totalCaratWeight+' ct total, F-G color, VVS clarity). Gold weight is about '+s.goldGrams+' g and can vary slightly by finish.',stone:null};}
 return {configuration:c,priceCents:null,requiresQuote:true,payable:false,priceLabel:'Private quote',message:quoteReason(c),stone};}

// Server-authoritative line for checkout. Ignores any price sent by the browser.
function checkoutLine(input){const r=calculate(input);if(!r.payable||!r.priceCents)throw Error('This tennis design needs a personal quote before payment.');const c=r.configuration,s=r.spec;const title=(c.style==='Lightweight'?'Lightweight ':'')+'Tennis '+(c.piece==='chain'?'Chain':'Bracelet');return {unitAmount:r.priceCents,name:'Custom '+title+' - 14K '+c.metalColor+', '+c.length+' in, '+s.stoneMm+' mm lab-grown diamonds',imageUrl:c.piece==='chain'?'/assets/wholesale/round-necklace.webp':'/assets/wholesale/round-bracelet.webp',metadata:{product_source:'tennis-builder',product_name:('Custom '+title).slice(0,450),category:'Custom Tennis Jewelry',catalog_sku:s.sku,price_version:PRICE_SOURCE,selected_options:['Piece: '+c.piece,'Style: '+c.style,'Length: '+c.length+' in','Metal: 14K '+c.metalColor,'Stone: '+s.stoneMm+' mm / '+c.pointer+' pt round','Stones: '+s.stoneCount,'Total: about '+s.totalCaratWeight+' ct','Diamonds: '+s.diamondGrade,'Clarity preference: '+c.clarity].join(' | ').slice(0,450),selections:JSON.stringify(c).slice(0,450)}};}

function coloredChoices(input,diamonds=[],{stale=false}={}){const c=validate(input);if(stale)return [];return diamonds.filter(d=>Number(d.carat)>0&&Math.abs(Number(d.carat)-c.pointer/100)<=.015&&String(d.shape).toLowerCase()===c.shape.toLowerCase()&&!/HPHT/i.test(d.growthMethod||'')&&(c.color==='Any'||String(d.color).toLowerCase().includes(c.color.toLowerCase()))&&(!['VS','VVS'].includes(c.clarity)||String(d.clarity).toUpperCase().startsWith(c.clarity))).filter(d=>Number(String(d.price||'').replace(/[$,\s]/g,''))>0).slice(0,12).map(d=>({stockNumber:d.stockNumber,carat:d.carat,color:d.color,clarity:d.clarity,shape:d.shape,reportNumber:d.reportNumber||'',imageUrl:d.imageUrl||'',reportUrl:d.reportUrl||'',priceCents:wholesaleCents(Math.round(Number(String(d.price).replace(/[$,\s]/g,''))*100))}));}

module.exports={options,defaults,validate,calculate,checkoutLine,coloredChoices,_private:{catalogRow,PRICE_SOURCE}};
