(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.DonLocalGuides=factory();})(typeof globalThis!=='undefined'?globalThis:this,function(){
/* Unique, intent-specific copy for the two local pages that matter most (Easton and New York City).
   Shared by the server render (crawlable HTML) and the browser app, so both always say the same thing.
   Facts only: appointment-only private jeweler, Mon-Fri 8 AM-6 PM, no walk-in showroom, no street address. */
const images=[
 {src:'/images/search/custom-engagement-rings-easton-pa.jpg',width:1200,height:1080,alt:'Oval diamond engagement ring with marquise side stones by The Don Jewelers',caption:'Oval diamond ring with marquise side stones',href:'/custom-engagement-rings'},
 {src:'/images/search/verde-oval-engagement-ring.jpg',width:720,height:480,alt:'Verde green oval engagement ring design with diamond accents',caption:'Verde oval engagement ring',href:'/products/giardino-verde-oval-engagement-ring-green-oval-cluster-engagement-ring'},
 {src:'/images/search/cielo-oval-engagement-ring.jpg',width:720,height:480,alt:'Cielo ice-blue oval engagement ring design with a slender diamond band',caption:'Cielo oval engagement ring',href:'/products/luce-di-como-oval-engagement-ring-ice-blue-oval-cascade-engagement-ring'}
];
const financing='Eligible clients can pay over time with Affirm, Klarna or Afterpay at checkout, subject to provider eligibility and approval. A $500 credit applies to qualifying custom jewelry purchases of $2,500 or more when financed, subject to applicable terms.';
const guides={
 '/jewelry-store-easton-pa':{
  path:'/jewelry-store-easton-pa',
  title:'Easton PA Jeweler | Custom Rings & Diamonds | The Don',
  label:'Your Private Jeweler in Easton, PA',
  eyebrow:'The Don Jewelers & Jewelry · Easton, PA',
  city:'Easton, Pennsylvania',
  description:'A private, appointment-only jeweler for Easton, PA: custom engagement rings, certified lab-grown and natural diamonds, bespoke gold jewelry and flexible financing.',
  sections:[
   ['Is The Don a jewelry store in Easton?','The Don Jewelers & Jewelry is a private jeweler serving Easton by appointment, not a walk-in showroom. You work one to one with the jeweler by phone, video call or a scheduled meeting, Monday to Friday, 8 AM to 6 PM. There is no sales floor and no rush: the time goes into your design, your diamond and your budget.'],
   ['What can I have made?','Custom engagement rings and wedding bands, diamond tennis bracelets and chains, name and initial pendants, signet rings and one-of-one pieces in solid 14K or 18K gold, with platinum for suitable designs. A sketch, a screenshot or simply an idea is enough to begin.'],
   ['How does a custom order work?','First a consultation on style, budget and timing. Then you choose a certified lab-grown or natural diamond. Your piece is modelled in precise 3D CAD and you approve every angle before anything is cast. Finally it is cast, set and hand-finished, and delivered in person by arrangement or by insured shipping.'],
   ['Why choose a private jeweler over a mall store?','You speak directly with the person designing your piece, review the certificate details of your exact diamond and approve the proportions in 3D before production. Every quote is built from your real specifications, so you see the full price before you commit.'],
   ['Do you offer financing?',financing],
   ['Which areas near Easton do you serve?','Easton, Bethlehem, Allentown and the wider Lehigh Valley by appointment, New York City, and clients nationwide by phone, video and insured shipping.']
  ],
  related:[['/engagement-rings-easton-pa','Engagement rings in Easton, PA'],['/engagement-rings-lehigh-valley','Engagement rings in the Lehigh Valley'],['/engagement-rings-nyc','Custom engagement rings in New York City']]
 },
 '/engagement-rings-nyc':{
  path:'/engagement-rings-nyc',
  title:'Custom Engagement Rings NYC | Diamond District | The Don',
  label:'Custom Engagement Rings in New York City',
  eyebrow:'The Don Jewelers & Jewelry · New York',
  city:'New York City',
  description:'Custom engagement rings for New York City couples with Diamond District craftsmanship: certified lab-grown or natural diamonds, 3D CAD approval and private appointments.',
  sections:[
   ['Diamond District craftsmanship, one to one','The Don Jewelers & Jewelry brings New York Diamond District sourcing and bench work to every ring, without showroom pressure. You work directly with the jeweler from the first sketch to the finished ring, by private appointment, phone or video call.'],
   ['Lab-grown or natural diamond?','Both are real diamonds. Lab-grown diamonds give you more size and quality for the budget; natural diamonds offer rarity. Compare shape, carat, cut, color and clarity with IGI or GIA certification where appropriate, and review the certificate for your exact stone before you approve it.'],
   ['Popular New York ring styles','Elongated ovals and cushions on hidden halos, emerald and radiant cuts in clean solitaires, east-west settings, toi et moi pairs and fine pave bands, in 14K or 18K yellow, white or rose gold, with platinum for suitable designs.'],
   ['How long does a custom ring take?','Timing depends on the approved design and the diamond you choose. Your schedule is confirmed with your quote, so share any proposal date at the very start and the plan is built around it.'],
   ['What does a custom engagement ring cost?','Every quote is built from your exact diamond, metal, size and design, so you see the full price before you approve the order. '+financing],
   ['Meeting in Manhattan or designing remotely','Clients in Manhattan, Brooklyn, Queens, the Bronx and Staten Island can begin online or by phone and arrange a private appointment. Anyone outside the city can design remotely and receive the finished ring by insured shipping.']
  ],
  related:[['/custom-engagement-rings','The custom engagement ring guide'],['/lab-diamond-engagement-rings-nyc','Lab-grown diamond engagement rings NYC'],['/jewelry-store-easton-pa','Private jeweler in Easton, PA']]
 }
};
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function get(path){return guides[path]||null;}
function schema(g,siteUrl){return [{'@context':'https://schema.org','@type':'Service',name:g.label,serviceType:'Custom jewelry and engagement ring design',areaServed:{'@type':'City',name:g.city},provider:{'@id':siteUrl+'/#jewelry-store'}},{'@context':'https://schema.org','@type':'FAQPage',mainEntity:g.sections.map(([q,a])=>({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))}];}
function render(path){const g=get(path);if(!g)return '';return `<main><section class="page-hero"><div class="page-hero-copy"><p class="eyebrow">${esc(g.eyebrow)}</p><h1>${esc(g.label)}</h1><p>${esc(g.description)}</p><div class="builder-actions"><a class="button button-gold" href="/request/appointment">Book a Private Consultation</a><a class="button button-dark" href="/category/engagement-rings">Explore Engagement Rings</a><a class="button button-light" href="tel:+14847612008">Call (484) 761-2008</a></div></div></section><section class="seo-guide-section" aria-label="Designs by The Don"><div class="product-grid">${images.map((im,i)=>`<article class="product-card"><a class="product-image-link" href="${esc(im.href)}"><img src="${esc(im.src)}" alt="${esc(im.alt)}" width="${im.width}" height="${im.height}" loading="${i?'lazy':'eager'}" decoding="async" style="width:100%;height:auto;object-fit:contain"></a><div class="product-card-body"><h3><a href="${esc(im.href)}">${esc(im.caption)}</a></h3></div></article>`).join('')}</div></section><section class="seo-guide-section" aria-label="${esc(g.label)}: questions and answers"><div class="trust-block-section">${g.sections.map(([h,b])=>`<article><h2>${esc(h)}</h2><p>${esc(b)}</p></article>`).join('')}</div><div class="builder-actions"><a class="button button-gold" href="/start-custom-ring-design">Start Your Custom Design</a><a class="button button-dark" href="/select-diamond">Compare Certified Diamonds</a><a class="button button-light" href="/jewelry-financing">Financing Terms</a></div></section><section class="seo-guide-section" aria-label="Related pages"><div class="section-heading"><h2>Explore more</h2></div><p>${g.related.map(([href,text])=>`<a href="${esc(href)}">${esc(text)}</a>`).join(' · ')}</p></section></main>`;}
return {guides,get,render,schema,images};});
