function storefrontVisible(product) {
  const identity = [product.id, product.name, product.category].join(" ").replace(/[-_]/g, " ");
  if (product.source === "wholesale-catalog" || /^wholesale-/i.test(product.id || "") ||
      (/\btennis\b/i.test(identity) && /\b(chains?|bracelets?|necklaces?)\b/i.test(identity))) return false;

  if (product.source === 'lgd-jewelry' || /^lgd-jewelry-/i.test(product.id || '')) return false;
  return product.id !== 'round-martini-diamond-studs' && !/archangel|slaying.lucifer|fear.no.evil|baby.angel|jesus.ring|dragon/i.test(`${product.id || ''} ${product.name || ''}`);
}
const featuredStuds = ['emerald-diamond-stud-earrings','oval-diamond-stud-earrings','pear-diamond-stud-earrings','round-brilliant-diamond-stud-earrings'];
const engagementDisplayOrder = [
 'green-oval-cluster-engagement-ring',
 'ice-blue-oval-cascade-engagement-ring',
 'pink-pear-blossom-engagement-ring',
 'champagne-marquise-scroll-engagement-ring',
 'blue-marquise-infinity-engagement-ring',
 'radiant-scroll-solitaire-engagement-ring',
 'marquise-crown-diamond-engagement-ring',
 'k24b-marquise-diamond-engagement-ring',
 'radiant-pave-diamond-engagement-ring',
 'radiant-marquise-accent-engagement-ring',
 'canary-pear-three-stone-engagement-ring',
 'oval-pave-yellow-gold-engagement-ring-2026',
 'radiant-three-stone-diamond-engagement-ring-2026',
 'blush-emerald-three-stone-engagement-ring',
 'oval-vine-yellow-gold-engagement-ring',
 'rose-three-stone-diamond-engagement-ring',
 'princess-solitaire-diamond-engagement-ring',
 'luna-solitaire',
 'yellow-oval-diamond-ring','pink-oval-engagement-ring','queen-aurelia-oval-marquise-ring'
];
function displayRank(product) {
  const text = `${product.id || ''} ${product.name || ''} ${product.category || ''}`;
  const engagementIndex = engagementDisplayOrder.indexOf(product.id);
  if (engagementIndex >= 0) return engagementIndex / 100;
  if (/engagement/i.test(text)) return .9;
  if (/donya|danya/i.test(text)) return 1;
  if (product.id === 'celeste-bezel-diamond-station-anklet') return 3;
  if (/anklet/i.test(text)) return 4;
  if (/eternity/i.test(text)) return 5;
  const stud = featuredStuds.indexOf(product.id);
  if (stud >= 0) return 6 + stud / 10;
  if (/necklace|tennis.chain/i.test(text)) return 7;
  return 8;
}

function jewelryType(product) {
  const classify = text => /\banklets?\b/i.test(text) ? 'anklets'
    : /\b(?:earrings?|studs?|hoops?)\b/i.test(text) ? 'earrings'
    : /\b(?:pendants?|charms?)\b/i.test(text) ? 'pendants'
    : /\b(?:rings?|bands?)\b/i.test(text) ? 'rings'
    : /\bbracelets?\b/i.test(text) ? 'bracelets'
    : /\b(?:necklaces?|chains?)\b/i.test(text) ? 'necklaces'
    : /\bwatch(?:es)?\b/i.test(text) ? 'watches' : '';
  return classify(product.name || '') || classify(product.category || '') || 'other';
}
function normalizedAudience(value) {
  const text=String(value || '').toLowerCase().replace(/’/g,"'");
  if (/^(?:men|mens|men's|male|gent|gents)$/.test(text)) return 'men';
  if (/^(?:women|womens|women's|female|lady|ladies)$/.test(text)) return 'women';
  if (/^(?:unisex|both)$/.test(text)) return 'unisex';
  return '';
}
function isCustomCollection(product) {
  return /custom jewelry/i.test(product.category || '') || /^the-d[ao]nya-/i.test(product.id || '');
}
function jewelryAudience(product) {
  const name=String(product.name || '');
  const text=[name,product.category,...(product.secondaryCategories || product.metadata?.secondaryCategories || [])].join(' ').replace(/’/g,"'");
  // Engagement designs belong to the women's edit, including unlabelled imports.
  if (/\bengagement\b/i.test(text)) return 'women';
  if (/^lgd-jewelry-/.test(product.id || '') && jewelryType(product)==='earrings' && /lily|flower|butterfly|drop|dangle|hoop|halo|cluster/i.test(name+' '+(product.metadata?.jewelryType || ''))) return 'women';
  const declared=normalizedAudience(product.audience || product.gender || product.metadata?.audience || product.metadata?.gender);
  if (declared) return declared;
  const women=/\b(?:women(?:'s|s)?|female|ladies)\b/i.test(text);
  const men=/\b(?:men(?:'s|s)?|male|gents?)\b/i.test(text);
  if (women && men || /\bunisex\b/i.test(text)) return 'unisex';
  if (women) return 'women';
  if (men) return 'men';
  if (isCustomCollection(product)) return 'shared';
  const type=jewelryType(product), style=String(product.jewelryType || product.metadata?.jewelryType || '');
  if (type==='anklets') return 'women';
  if (type==='rings') return /\bwedding bands?\b|\bsignet\b|\bnugget\b|\bcuban\b/i.test(text) ? 'men' : 'women';
  if (type==='earrings') return /drop|dangl|hoop|flower|halo|cluster/i.test(name+' '+style) ? 'women' : 'unisex';
  if (type==='watches') return 'men';
  if (type==='pendants') {
    if (/flower|heart|pearl|butterfly|halo/i.test(name+' '+style)) return 'women';
    if (/^lgd-jewelry-/.test(product.id || '')) return /\bcross\b|star of david/i.test(name+' '+style) ? 'unisex' : 'women';
    return 'men';
  }
  if (type==='bracelets' || type==='necklaces') {
    if (/\bcuban\b|\brope\b|\bfigaro\b|silver cross/i.test(name+' '+style)) return 'men';
    // Plain, straight tennis designs are intentionally suitable in both edits.
    if (/^round tennis (?:bracelet|necklace)$/i.test(name) || /^(?:build your own|\d+(?:\.\d+)? ct lab|essential 2pt|signature 5pt|luxe 10pt|prestige 15pt|\d+-pointer|ten-pointer|fifteen-pointer|twenty-pointer|twenty-five-pointer).*tennis/i.test(name)) return 'unisex';
    return 'women';
  }
  return 'unassigned';
}
function matchesCollection(product, type = '', audience = '') {
  const text=[product.name,product.category,...(product.secondaryCategories || product.metadata?.secondaryCategories || [])].join(' ');
  if (audience && /\btennis\b/i.test(text)) return false;
  const audienceOfProduct=jewelryAudience(product);
  const isEngagement=/\bengagement\b/i.test(text);
  if (isEngagement) return type === 'engagement' && !audience;
  const isMensBand = jewelryType(product) === 'rings' && /\bbands?\b|\bwedding rings?\b/i.test(text) && audienceOfProduct === 'men';
  if (isMensBand) return type === 'mens-bands' && !audience;
  const categoryMatch=!type || type==='all' ? true
    : type==='engagement' || type==='mens-bands' ? false
    : type==='womens-bands' ? jewelryType(product)==='rings' && /\bbands?\b|eternity|half way/i.test(text+' '+(product.metadata?.jewelryType || '')) && audienceOfProduct==='women' && !isEngagement
    : type==='tennis' ? /\btennis\b/i.test(text)
    : type==='custom' ? /donya|danya|custom jewelry.*collections/i.test(text)
    : type==='wholesale' ? product.collection==='wholesale' || product.metadata?.collection==='wholesale'
    : jewelryType(product)===type;
  if (!categoryMatch) return false;
  if (type==='custom') return true;
  if (!audience) return true;
  const chosen=normalizedAudience(audience);
  if (!chosen) return false;
  if (chosen==='men' && isEngagement) return false;
  return audienceOfProduct===chosen || audienceOfProduct==='unisex';
}
function catalogSearchCriteria(query='', audience='', type='') {
  const normalized=String(query).toLowerCase().replace(/’/g,"'");
  const queryWomen=/\b(?:women(?:'s|s)?|female|ladies)\b/.test(normalized);
  const queryMen=/\b(?:men(?:'s|s)?|male|gents?)\b/.test(normalized);
  const queryAudience=queryWomen && !queryMen ? 'women' : queryMen && !queryWomen ? 'men' : '';
  const selectedAudience=normalizedAudience(audience);
  let selectedType=type;
  if (!selectedType) {
    if (/\bengagement\b/.test(normalized)) selectedType='engagement';
    else if (/\b(?:earrings?|studs?|hoops?)\b/.test(normalized)) selectedType='earrings';
    else if (/\bpendants?\b/.test(normalized)) selectedType='pendants';
    else if (/\bbracelets?\b/.test(normalized)) selectedType='bracelets';
    else if (/\banklets?\b/.test(normalized)) selectedType='anklets';
    else if (/\b(?:rings?|bands?)\b/.test(normalized)) selectedType='rings';
    else if (/\b(?:necklaces?|chains?)\b/.test(normalized)) selectedType='necklaces';
    else if (/\bwatch(?:es)?\b/.test(normalized)) selectedType='watches';
  }
  const terms=normalized.replace(/\b(?:women(?:'s|s)?|men(?:'s|s)?|female|male|ladies|gents?|jewelry|jewellery|jewelery|products?|options?)\b/g,' ').replace(/[^a-z0-9]+/g,' ').trim().split(/\s+/).filter(Boolean);
  return {audience:selectedAudience || queryAudience,type:selectedType,terms,conflict:Boolean(selectedAudience && queryAudience && selectedAudience!==queryAudience)};
}
function normalizedCatalogText(value) {
  const text=typeof value==='string' ? value : JSON.stringify(value || '');
  return text.toLowerCase().replace(/’/g,"'").replace(/\b(earrings|pendants|bracelets|necklaces|chains|rings|bands|anklets|studs|hoops)\b/g,word=>word.slice(0,-1)).replace(/\bwatches\b/g,'watch').replace(/\bchains?\b/g,'necklace');
}
function matchesCatalogSearch(product, query='', audience='', type='') {
  const criteria=catalogSearchCriteria(query,audience,type);
  if (criteria.conflict || !matchesCollection(product,criteria.type,criteria.audience)) return false;
  const haystack=normalizedCatalogText([product.id,product.name,product.category,product.secondaryCategories,product.description,product.lede,product.specs,product.badges,product.fields,product.metadata]);
  return criteria.terms.every(term=>haystack.includes(normalizedCatalogText(term)));
}
function catalogCategoryLabel(product, audience='') {
  if(isCustomCollection(product)) return product.category || 'Custom Collections';
  const kind=jewelryType(product), labels={rings:'Rings',earrings:'Earrings',pendants:'Pendants',bracelets:'Bracelets',necklaces:'Chains & Necklaces',anklets:'Anklets',watches:'Watches'};
  const edit=normalizedAudience(audience) || jewelryAudience(product);
  if(!labels[kind]) return product.category || 'Fine Jewelry';
  if(edit==='unisex') return 'Unisex '+labels[kind];
  if(!['men','women'].includes(edit)) return product.category || 'Fine Jewelry';
  if(/engagement/i.test(product.name+' '+product.category)) return 'Engagement Rings';
  if(matchesCollection(product,edit==='men'?'mens-bands':'womens-bands',edit)) return (edit==='men'?'Men’s':'Women’s')+' Wedding Bands';
  return (edit==='men'?'Men’s ':'Women’s ')+labels[kind];
}

module.exports = { catalogCategoryLabel, storefrontVisible, displayRank, jewelryType, jewelryAudience, isCustomCollection, normalizedAudience, matchesCollection, catalogSearchCriteria, matchesCatalogSearch, featuredStuds, engagementDisplayOrder };
