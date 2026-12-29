function storefrontVisible(e) {
  const identity = [e.id, e.name, e.category].join(" ").replace(/[-_]/g, " ");
  if (e.source === "wholesale-catalog" || /^wholesale-/i.test(e.id || "") ||
      (/\btennis\b/i.test(identity) && /\b(chains?|bracelets?|necklaces?)\b/i.test(identity))) return false;

    return "lgd-jewelry" !== e.source && !/^lgd-jewelry-/i.test(e.id || "") && "round-martini-diamond-studs" !== e.id && !/archangel|slaying.lucifer|fear.no.evil|baby.angel|jesus.ring|dragon|fleur.royale|eternal.rose|donya.pink.rose/i.test(`${e.id || ""} ${e.name || ""}`);
}

const featuredStuds = [ "emerald-diamond-stud-earrings", "oval-diamond-stud-earrings", "pear-diamond-stud-earrings", "round-brilliant-diamond-stud-earrings" ], engagementDisplayOrder = [ "green-oval-cluster-engagement-ring", "ice-blue-oval-cascade-engagement-ring", "pink-pear-blossom-engagement-ring", "champagne-marquise-scroll-engagement-ring", "blue-marquise-infinity-engagement-ring", "radiant-scroll-solitaire-engagement-ring", "marquise-crown-diamond-engagement-ring", "k24b-marquise-diamond-engagement-ring", "radiant-pave-diamond-engagement-ring", "radiant-marquise-accent-engagement-ring", "canary-pear-three-stone-engagement-ring", "oval-pave-yellow-gold-engagement-ring-2026", "radiant-three-stone-diamond-engagement-ring-2026", "blush-emerald-three-stone-engagement-ring", "oval-vine-yellow-gold-engagement-ring", "rose-three-stone-diamond-engagement-ring", "princess-solitaire-diamond-engagement-ring", "luna-solitaire", "yellow-oval-diamond-ring", "pink-oval-engagement-ring", "queen-aurelia-oval-marquise-ring" ];

function displayRank(e) {
    const t = `${e.id || ""} ${e.name || ""} ${e.category || ""}`, a = engagementDisplayOrder.indexOf(e.id);
    if (a >= 0) return a / 100;
    if (/engagement/i.test(t)) return .9;
    if (/donya|danya/i.test(t)) return 1;
    if ("celeste-bezel-diamond-station-anklet" === e.id) return 3;
    if (/anklet/i.test(t)) return 4;
    if (/eternity/i.test(t)) return 5;
    const n = featuredStuds.indexOf(e.id);
    return n >= 0 ? 6 + n / 10 : /necklace|tennis.chain/i.test(t) ? 7 : 8;
}

function jewelryType(e) {
    const t = e => /\banklets?\b/i.test(e) ? "anklets" : /\b(?:earrings?|studs?|hoops?)\b/i.test(e) ? "earrings" : /\b(?:pendants?|charms?)\b/i.test(e) ? "pendants" : /\b(?:rings?|bands?)\b/i.test(e) ? "rings" : /\bbracelets?\b/i.test(e) ? "bracelets" : /\b(?:necklaces?|chains?)\b/i.test(e) ? "necklaces" : /\bwatch(?:es)?\b/i.test(e) ? "watches" : "";
    return t(e.name || "") || t(e.category || "") || "other";
}

function normalizedAudience(e) {
    const t = String(e || "").toLowerCase().replace(/’/g, "'");
    return /^(?:men|mens|men's|male|gent|gents)$/.test(t) ? "men" : /^(?:women|womens|women's|female|lady|ladies)$/.test(t) ? "women" : /^(?:unisex|both)$/.test(t) ? "unisex" : "";
}

function isCustomCollection(e) {
    return /custom jewelry/i.test(e.category || "") || /^the-d[ao]nya-/i.test(e.id || "");
}

function jewelryAudience(e) {
    const t = String(e.name || ""), a = [ t, e.category, ...e.secondaryCategories || e.metadata?.secondaryCategories || [] ].join(" ").replace(/’/g, "'");
    if (/\bengagement\b/i.test(a)) return "women";
    if (/^lgd-jewelry-/.test(e.id || "") && "earrings" === jewelryType(e) && /lily|flower|butterfly|drop|dangle|hoop|halo|cluster/i.test(t + " " + (e.metadata?.jewelryType || ""))) return "women";
    const n = normalizedAudience(e.audience || e.gender || e.metadata?.audience || e.metadata?.gender);
    if (n) return n;
    const i = /\b(?:women(?:'s|s)?|female|ladies)\b/i.test(a), o = /\b(?:men(?:'s|s)?|male|gents?)\b/i.test(a);
    if (i && o || /\bunisex\b/i.test(a)) return "unisex";
    if (i) return "women";
    if (o) return "men";
    if (isCustomCollection(e)) return "shared";
    const r = jewelryType(e), s = String(e.jewelryType || e.metadata?.jewelryType || "");
    return "anklets" === r ? "women" : "rings" === r ? /\bwedding bands?\b|\bsignet\b|\bnugget\b|\bcuban\b/i.test(a) ? "men" : "women" : "earrings" === r ? /drop|dangl|hoop|flower|halo|cluster/i.test(t + " " + s) ? "women" : "unisex" : "watches" === r ? "men" : "pendants" === r ? /flower|heart|pearl|butterfly|halo/i.test(t + " " + s) ? "women" : /^lgd-jewelry-/.test(e.id || "") ? /\bcross\b|star of david/i.test(t + " " + s) ? "unisex" : "women" : "men" : "bracelets" === r || "necklaces" === r ? /\bcuban\b|\brope\b|\bfigaro\b|silver cross/i.test(t + " " + s) ? "men" : /^round tennis (?:bracelet|necklace)$/i.test(t) || /^(?:build your own|\d+(?:\.\d+)? ct lab|essential 2pt|signature 5pt|luxe 10pt|prestige 15pt|\d+-pointer|ten-pointer|fifteen-pointer|twenty-pointer|twenty-five-pointer).*tennis/i.test(t) ? "unisex" : "women" : "unassigned";
}

function matchesCollection(e, t = "", a = "") {
    const n = [ e.name, e.category, ...e.secondaryCategories || e.metadata?.secondaryCategories || [] ].join(" ");
    if (a && /\btennis\b/i.test(n)) return !1;
    const i = jewelryAudience(e), o = /\bengagement\b/i.test(n);
    if (o) return "engagement" === t && !a;
    if ("rings" === jewelryType(e) && /\bbands?\b|\bwedding rings?\b/i.test(n) && "men" === i) return "mens-bands" === t && !a;
    if (t && "all" !== t && ("engagement" === t || "mens-bands" === t || !("womens-bands" === t ? "rings" === jewelryType(e) && /\bbands?\b|eternity|half way/i.test(n + " " + (e.metadata?.jewelryType || "")) && "women" === i && !o : "tennis" === t ? /\btennis\b/i.test(n) : "custom" === t ? /donya|danya|custom jewelry.*collections/i.test(n) : "wholesale" === t ? "wholesale" === e.collection || "wholesale" === e.metadata?.collection : jewelryType(e) === t))) return !1;
    if ("custom" === t) return !0;
    if (!a) return !0;
    const r = normalizedAudience(a);
    return !(!r || "men" === r && o || i !== r && "unisex" !== i);
}

function catalogSearchCriteria(e = "", t = "", a = "") {
    const n = String(e).toLowerCase().replace(/’/g, "'"), i = /\b(?:women(?:'s|s)?|female|ladies)\b/.test(n), o = /\b(?:men(?:'s|s)?|male|gents?)\b/.test(n), r = i && !o ? "women" : o && !i ? "men" : "", s = normalizedAudience(t);
    let d = a;
    return d || (/\bengagement\b/.test(n) ? d = "engagement" : /\b(?:earrings?|studs?|hoops?)\b/.test(n) ? d = "earrings" : /\bpendants?\b/.test(n) ? d = "pendants" : /\bbracelets?\b/.test(n) ? d = "bracelets" : /\banklets?\b/.test(n) ? d = "anklets" : /\b(?:rings?|bands?)\b/.test(n) ? d = "rings" : /\b(?:necklaces?|chains?)\b/.test(n) ? d = "necklaces" : /\bwatch(?:es)?\b/.test(n) && (d = "watches")), 
    {
        audience: s || r,
        type: d,
        terms: n.replace(/\b(?:women(?:'s|s)?|men(?:'s|s)?|female|male|ladies|gents?|jewelry|jewellery|jewelery|products?|options?)\b/g, " ").replace(/[^a-z0-9]+/g, " ").trim().split(/\s+/).filter(Boolean),
        conflict: Boolean(s && r && s !== r)
    };
}

function normalizedCatalogText(e) {
    return ("string" == typeof e ? e : JSON.stringify(e || "")).toLowerCase().replace(/’/g, "'").replace(/\b(earrings|pendants|bracelets|necklaces|chains|rings|bands|anklets|studs|hoops)\b/g, e => e.slice(0, -1)).replace(/\bwatches\b/g, "watch").replace(/\bchains?\b/g, "necklace");
}

function matchesCatalogSearch(e, t = "", a = "", n = "") {
    const i = catalogSearchCriteria(t, a, n);
    if (i.conflict || !matchesCollection(e, i.type, i.audience)) return !1;
    const o = normalizedCatalogText([ e.id, e.name, e.category, e.secondaryCategories, e.description, e.lede, e.specs, e.badges, e.fields, e.metadata ]);
    return i.terms.every(e => o.includes(normalizedCatalogText(e)));
}

function catalogCategoryLabel(e, t = "") {
    if (isCustomCollection(e)) return e.category || "Custom Collections";
    const a = jewelryType(e), n = {
        rings: "Rings",
        earrings: "Earrings",
        pendants: "Pendants",
        bracelets: "Bracelets",
        necklaces: "Chains & Necklaces",
        anklets: "Anklets",
        watches: "Watches"
    }, i = normalizedAudience(t) || jewelryAudience(e);
    return n[a] ? "unisex" === i ? "Unisex " + n[a] : [ "men", "women" ].includes(i) ? /engagement/i.test(e.name + " " + e.category) ? "Engagement Rings" : matchesCollection(e, "men" === i ? "mens-bands" : "womens-bands", i) ? ("men" === i ? "Men’s" : "Women’s") + " Wedding Bands" : ("men" === i ? "Men’s " : "Women’s ") + n[a] : e.category || "Fine Jewelry" : e.category || "Fine Jewelry";
}

const money = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2
}), contactEmail = "thedonjewelersandjewelry@gmail.com", phoneDisplay = "(484) 761-2008", phoneHref = "tel:+14847612008", businessName = "The Don Jewelers & Jewelry", brandAliases = [ "The Don Jewelers", "The Don Jewelers and Jewelry", "Don Jewelers", "The Don Jewelers NYC", "The Don Jewelers & Jewelry NYC", "Don Jewelers NYC" ], serviceArea = "NYC, Manhattan, the Diamond District, the Tri-State area, Easton PA, Bethlehem PA, Allentown PA, Pennsylvania, Florida clients by virtual consultation and insured shipping, and clients nationwide", stripePaymentLink = "https://buy.stripe.com/14A5kEeX9aYgfrKfCw5kk00", siteUrl = "https://www.thedonjewelersandjewelrynyc.com", gaMeasurementId = "G-68DJH1C3QF", asset = e => {
    const t = String(e || "");
    if (/^(?:https?:)?\/\//i.test(t) || /^(?:data|blob):/i.test(t)) return t;
    const a = `/${t.replace(/^\/+/, "").replace(/\.(?:png|jpe?g)(?=$|[?#])/i, "-catalog.webp")}`;
    return /\.(?:webp|avif|svg)$/i.test(a) ? `${a}?v=luxury-photos-20261024-r6` : a;
}, mediaSrc = e => /^https?:\/\//i.test(String(e || "")) ? e : asset(e), fallbackImage = "don-logo-catalog.webp", defaultSeoImage = "queen-aurelia-oval-marquise-ring-catalog.webp", primarySeoImage = "images/search/custom-engagement-rings-easton-pa.jpg", featuredSeoImages = [ primarySeoImage, "images/search/verde-oval-engagement-ring.jpg", "images/search/cielo-oval-engagement-ring.jpg", "queen-aurelia-oval-marquise-ring-catalog.webp", "engagement-ring-feature-catalog.webp", "triple-row-diamond-tennis-bracelet-catalog.webp", "diamond-banner-catalog.webp" ], imageSafety = `loading="lazy" decoding="async" fetchpriority="low" width="720" height="720" onerror="this.onerror=null;this.src='${asset(fallbackImage)}';"`, instagramHandle = "@los_thejeweler", googleBusinessProfileUrl = "https://www.google.com/maps?cid=10897305807300151837", googleBusinessProfileUrlSecondary = "https://share.google/z4jwjnAfyaquvfGCz", googleReviewUrl = googleBusinessProfileUrl, appointmentUrl = "#/request/appointment", officialSocialLinks = [ "https://www.instagram.com/los_thejeweler/", "https://www.facebook.com/profile.php?id=100089172553878", googleBusinessProfileUrl ], verifiedGoogleReviews = [ {
    name: "Catlin Rogers",
    rating: 5,
    profile: "Google Profile · 4 reviews · 4 photos",
    featured: !0,
    photos: [ {
        src: "/catlin-rogers-review-ring-catalog.webp",
        alt: "Catlin Rogers wearing her custom red gemstone engagement ring"
    }, {
        src: "/catlin-rogers-review-proposal-catalog.webp",
        alt: "Catlin Rogers celebrating her engagement"
    } ],
    text: "I couldn’t be happier with my custom engagement ring from Don Jewelers & Jewelry! From the very beginning, the entire process was smooth, professional, and personalized. They took the time to listen to exactly what we wanted and brought our vision to life beautifully. The craftsmanship is absolutely stunning. Every detail is perfect, and the ring sparkles even more in person. I’ve received so many compliments, and I can’t stop looking at it! It’s clear they truly care about the quality of their work and making each piece special. If you’re looking for a trustworthy jeweler who creates beautiful custom jewelry and provides outstanding customer service, I highly recommend Don Jewelers & Jewelry. They made such an important moment in our lives even more memorable. Thank you for creating a ring I’ll cherish forever! Located in Lehigh Valley, PA!"
}, {
    name: "Chris Torres",
    rating: 5,
    profile: "Google Profile · 5 reviews",
    text: "This is the best jeweler in town. This place is trustworthy, kind, and truly experienced. The Don made it happen—my wife’s engagement ring came out extremely beautiful. This is all 100% real jewelry; you won’t have to go anywhere else! Kay Jewelers has nothing on The Don!"
}, {
    name: "Alex Cruz",
    rating: 5,
    profile: "Google Profile · 5 reviews",
    text: "Los helped me out with a custom diamond pinky ring that looks great and helps represent the brand well! Thanks again!!"
}, {
    name: "Los",
    rating: 5,
    profile: "Google Profile · 5 reviews",
    text: "Had the wonderful opportunity to work with Carlos on a giveaway. I won a beautiful gemstone and Carlos turned it into a ring."
}, {
    name: "Matthew Haddad",
    rating: 5,
    profile: "Google Profile · 5 reviews",
    text: "Carlos is a 10/10 guy. Easy to deal with and completes all the orders I have in any reasonable timeframe!"
}, {
    name: "Johnny Billz",
    rating: 5,
    profile: "Google Profile · 5 reviews",
    text: "Carlos is not only efficient but knowledgeable about everything that he has crafted. Ensures that his clients get exactly what they are looking for! Highly recommend."
}, {
    name: "Sasha",
    rating: 5,
    profile: "Google Profile · 4 reviews",
    text: "This is the jeweler to go to for a custom engagement ring and lab grown diamond. From the design to the pricing, the experience was phenomenal."
}, {
    name: "Ahmed Mohammed",
    rating: 5,
    profile: "Google Profile · 4 reviews",
    text: "Ordered a custom engagement ring. The owner, Carlos, was super knowledgeable, accommodating, and very fair on price, especially for the quality he provides. Truly a gem to work with."
}, {
    name: "Karen Meneses",
    rating: 5,
    profile: "Google Profile · 4 reviews",
    text: "Ordered something from here. He delivered in a timely manner and made sure I was happy with my piece."
} ], locationTargets = [ "NYC Diamond District", "Manhattan NY", "New York City", "Tri-State Area", "New York", "New Jersey", "Connecticut", "Lehigh Valley PA", "Easton PA", "Bethlehem PA", "Allentown PA", "Pennsylvania", "United States" ], primaryKeywords = [ "custom jeweler", "private jeweler", "engagement rings", "diamond engagement rings", "custom engagement rings", "diamond tennis chain", "diamond tennis bracelet", "lab grown diamonds", "natural diamonds", "diamond pendant", "diamond cross", "gold chains", "14k gold", "18k gold", "white gold", "yellow gold", "rose gold", "custom jewelry", "diamond jewelry", "wedding rings", "wedding bands", "bridal jewelry", "fine jewelry", "luxury jewelry", "jewelry financing", "diamond dealer", "NYC jeweler", "Manhattan jeweler", "Diamond District jeweler", "Easton jeweler", "Lehigh Valley jeweler", "custom jewelry NYC", "engagement rings NYC", "tennis chains NYC", "diamond chains", "lab diamond rings", "custom diamond pendant", "watch dealer", "Rolex", "Cartier", "Audemars Piguet", "Patek Philippe", "jewelry gifts", "anniversary jewelry", "birthday jewelry", "custom grillz", "CAD jewelry design", "diamond consultation" ], baseCarats = [ [ "1 carat", 1900 ], [ "1.5 carat", 2160 ], [ "2 carat", 2420 ], [ "2.5 carat", 2680 ], [ "3 carat", 2940 ], [ "3.5 carat", 3200 ], [ "4 carat", 3460 ], [ "4.5 carat", 3720 ], [ "5 carat", 3980 ], [ "5.5 carat", 4240 ], [ "6 carat", 4500 ] ], lunaCarats = [ [ "1 carat", 2200 ], [ "1.5 carat", 2460 ], [ "2 carat", 2720 ], [ "2.5 carat", 2980 ], [ "3 carat", 3240 ], [ "3.5 carat", 3500 ], [ "4 carat", 3760 ], [ "4.5 carat", 4020 ], [ "5 carat", 4280 ], [ "5.5 carat", 4540 ], [ "6 carat", 4800 ] ], ovalCarats = [ [ "1 carat", 1600 ], [ "1.5 carat", 1860 ], [ "2 carat", 2120 ], [ "2.5 carat", 2380 ], [ "3 carat", 2640 ], [ "3.5 carat", 2900 ], [ "4 carat", 3160 ], [ "4.5 carat", 3420 ], [ "5 carat", 3680 ], [ "5.5 carat", 3940 ], [ "6 carat", 4200 ] ], mensWeddingBandDiamondWeights = [ [ "6mm / approx. 1.50 ctw", 2800 ], [ "8mm / approx. 2.50 ctw", 3950 ], [ "10mm / approx. 4.00 ctw", 5650 ], [ "12mm / approx. 5.50 ctw", 7250 ], [ "14mm / approx. 7.00 ctw", 9250 ] ], mensWeddingBandCertifiedCarats = ovalCarats.map(([e, t]) => [ `IGI certified ${e}`, t + 1200 ]), mensWeddingBandMetals = [ "14K Yellow Gold", "14K White Gold", "14K Rose Gold", "18K Yellow Gold", "18K White Gold", "18K Rose Gold", "Platinum" ], mensWeddingBandSurcharges = {
    "18K Yellow Gold": 375,
    "18K White Gold": 375,
    "18K Rose Gold": 375,
    Platinum: 850
}, tennisBraceletPointers = [ [ "10 pointers / approx. 5.5 carats", 1499 ], [ "15 pointers", 2399 ], [ "20 pointers", 3299 ], [ "25 pointers", 4199 ], [ "30 pointers", 5099 ], [ "35 pointers", 5999 ], [ "40 pointers", 6899 ] ], earringCarats = [ [ "1 carat", 650 ], [ "1.5 carat", 925 ], [ "2 carat", 1300 ], [ "2.5 carat", 1675 ], [ "3 carat", 2050 ], [ "3.5 carat", 2425 ], [ "4 carat", 2800 ], [ "4.5 carat", 3175 ], [ "5 carat", 3550 ], [ "5.5 carat", 3925 ], [ "6 carat", 4300 ] ], premiumStudEarringCarats = [ [ "1 carat", 1075 ], [ "1.5 carat", 1325 ], [ "2 carat", 1575 ], [ "2.5 carat", 1825 ], [ "3 carat", 2075 ], [ "3.5 carat", 2325 ], [ "4 carat", 2575 ], [ "4.5 carat", 2825 ], [ "5 carat", 3075 ], [ "5.5 carat", 3325 ], [ "6 carat", 3575 ] ], monarchRingCarats = [ [ "1 carat", 1950 ], [ "1.5 carat", 2325 ], [ "2 carat", 2700 ], [ "2.5 carat", 3075 ], [ "3 carat", 3450 ], [ "3.5 carat", 3825 ], [ "4 carat", 4200 ], [ "4.5 carat", 4575 ], [ "5 carat", 4950 ], [ "5.5 carat", 5325 ], [ "6 carat", 5700 ] ], queenAureliaCarats = [ [ "1 carat", 2600 ], [ "1.5 carat", 3e3 ], [ "2 carats", 3400 ], [ "2.5 carats", 3800 ], [ "3 carats", 4200 ], [ "3.5 carats", 4600 ], [ "4 carats", 5e3 ], [ "4.5 carats", 5400 ], [ "5 carats", 5800 ], [ "5.5 carats", 6200 ], [ "6 carats", 6600 ] ], ringSizes = [ "3", "3.5", "4", "4.5", "5", "5.5", "6", "6.5", "7", "7.5", "8", "8.5", "9", "9.5", "10", "10.5", "11", "11.5", "12", "12.5", "13" ], metals = [ "14K Yellow Gold", "14K White Gold", "14K Rose Gold", "18K Yellow Gold", "18K White Gold", "18K Rose Gold", "Platinum" ], braceletMetals = [ "14K Yellow Gold", "14K White Gold", "14K Rose Gold", "18K Yellow Gold", "18K White Gold", "18K Rose Gold", "Platinum", "Silver" ], braceletGoldMetals = [ "14K Yellow Gold", "14K White Gold", "14K Rose Gold", "18K Yellow Gold", "18K White Gold", "18K Rose Gold" ], pendantMetals = [ "14K Yellow Gold", "14K White Gold", "14K Rose Gold", "18K Yellow Gold", "18K White Gold", "18K Rose Gold", "Platinum", "Silver" ], pendantGoldPlatinumMetals = [ "14K Yellow Gold", "14K White Gold", "14K Rose Gold", "18K Yellow Gold", "18K White Gold", "18K Rose Gold", "Platinum" ], shapes = [ "Round", "Cushion", "Emerald", "Asscher", "Oval", "Pear", "Marquise", "Radiant", "Custom Shape" ], engagementRingMetalSurcharges = {
    "18K Yellow Gold": 600,
    "18K White Gold": 600,
    "18K Rose Gold": 600,
    Platinum: 625
}, diamondTypeOptions = [ "Natural Diamond", "Lab-Grown Diamond" ], quoteMetals = [ "14K White Gold", "14K Yellow Gold", "14K Rose Gold", "18K White Gold", "18K Yellow Gold", "18K Rose Gold", "Platinum" ], quoteCategories = [ "Custom Engagement Ring Request", "Custom Tennis Bracelet Request", "Custom Pendant Request", "Custom Chain Request", "Custom Grillz Request", "Custom CAD Project Request", "General Contact Form", "Product Inquiry Form", "Request Custom Design Form" ], quoteQualityOptions = [ "VVS", "VS", "SI", "DE Color", "Natural diamond quote", "Lab-grown diamond quote", "Not sure yet" ], importedDiamondQualityOptions = [ "VVS", "VS" ], handcraftedNotice = "Due to the handcrafted nature of fine jewelry, final gold weight, diamond weight, stone count, and specifications may vary slightly. Contact us to request exact weight and specifications before purchase.", premiumStudMetalSurcharges = {
    "18K Yellow Gold": 375,
    "18K White Gold": 375,
    "18K Rose Gold": 375,
    Platinum: 625
}, premiumStudProducts = [ [ "asscher-diamond-stud-earrings", "Asscher Diamond Stud Earrings", "asscher-stud-earrings-product-black-catalog.webp", "Asscher cut diamond screw-back stud earrings", "Asscher" ], [ "cushion-diamond-stud-earrings", "Cushion Diamond Stud Earrings", "cushion-stud-earrings-product-black-catalog.webp", "Cushion cut diamond screw-back stud earrings", "Cushion" ], [ "emerald-diamond-stud-earrings", "Emerald Diamond Stud Earrings", "emerald-stud-earrings-product-black-catalog.webp", "Emerald cut diamond screw-back stud earrings", "Emerald" ], [ "oval-diamond-stud-earrings", "Oval Diamond Stud Earrings", "oval-stud-earrings-product-black-catalog.webp", "Oval cut diamond screw-back stud earrings", "Oval" ], [ "pear-diamond-stud-earrings", "Pear Diamond Stud Earrings", "pear-stud-earrings-product-black-catalog.webp", "Pear shape diamond screw-back stud earrings", "Pear" ], [ "round-brilliant-diamond-stud-earrings", "Round Brilliant Diamond Stud Earrings", "round-stud-earrings-product-black-catalog.webp", "Round brilliant diamond screw-back stud earrings", "Round" ] ].map(([e, t, a, n, i]) => ({
    id: e,
    category: "Women's Earrings",
    secondaryCategories: [ "Men's Earrings" ],
    name: t,
    price: 1075,
    estimate: 1075,
    priceLabel: "Starting at $1,075 for 1 carat",
    image: a,
    alt: n,
    lede: `${t} with screw-back posts, starting at $1,075 for 1 carat total weight. Select total carat weight from 1 to 6 carats, diamond quality, and metal. Final pricing updates by carat weight and metal, with natural diamonds available by request.`,
    cta: `Message Us for Custom ${i} Stud Earrings`,
    metalSurcharges: premiumStudMetalSurcharges,
    badges: [ "Diamond Studs", "Screw Backs", "Starting at $1,075", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Total Diamond Weight", premiumStudEarringCarats ], [ "Diamond Shape", [ i ] ], [ "Diamond Type", [ "Lab-Grown Diamond", "Natural Diamond" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Back Type", [ "Screw back" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
})), ringMetalOptions = [ "14K Yellow Gold", "14K White Gold", "14K Rose Gold", "18K Yellow Gold", "18K White Gold", "18K Rose Gold", "Platinum" ], ringQuoteFields = (e, t = [ "Custom ring" ]) => [ [ "Metal", ringMetalOptions ], [ "Ring Size", ringSizes ], [ "Stone Shape", Array.isArray(e) ? e : [ e ] ], [ "Diamond Type", [ "Lab-Grown Diamond", "Natural Diamond", "Not sure yet" ] ], [ "Diamond Color", [ "D", "E", "F", "Custom color request" ] ], [ "Clarity", [ "VVS", "VS", "SI by request" ] ], [ "Setting Style", t ], [ "Specification Note", [ "Final pricing varies by gold, diamond type, carat weight, stone quality, and customization." ] ] ], emeraldRadianceMetals = [ [ "14K Yellow Gold", 1600 ], [ "14K White Gold", 1600 ], [ "14K Rose Gold", 1600 ], [ "18K Yellow Gold", 2200 ], [ "18K White Gold", 2200 ], [ "18K Rose Gold", 2200 ] ], azureMarquiseCarats = [ [ "1 carat", 1800 ], [ "1.5 carat", 2200 ], [ "2 carats", 2600 ], [ "2.5 carats", 3e3 ], [ "3 carats", 3400 ], [ "3.5 carats", 3800 ], [ "4 carats", 4200 ], [ "4.5 carats", 4600 ], [ "5 carats", 5e3 ], [ "5.5 carats", 5400 ], [ "6 carats", 5800 ] ], bandMetalOptions = [ "14K Yellow Gold", "14K White Gold", "14K Rose Gold", "18K Yellow Gold", "18K White Gold", "18K Rose Gold" ], bandMetalOptionsWithSilver = [ "Silver", ...bandMetalOptions ], mensBandFields = (e, t) => [ [ "Metal", bandMetalOptions ], [ "Ring Size", ringSizes ], [ "Band Width", [ "6mm", "7mm", "8mm", "10mm", "Custom width" ] ], [ "Diamond Layout", e ], [ "Diamond Type", [ "Lab-Grown Diamond", "Natural Diamond", "Not sure yet" ] ], [ "Diamond Color", [ "D", "E", "F", "Custom color request" ] ], [ "Clarity", [ "VVS", "VS", "SI by request" ] ], [ "Finish", t ], [ "Specification Note", [ "Request final pricing by exact gold weight, diamond weight, ring size, width, and finish." ] ] ], mensBandMetalSurcharges = {
    "18K Yellow Gold": 375,
    "18K White Gold": 375,
    "18K Rose Gold": 375
}, anchorPendantMetalSurcharges = {
    "18K Yellow Gold": 425,
    "18K White Gold": 425,
    "18K Rose Gold": 425
}, ankletLengthOptions = [ "8.5 inches", "9 inches", "9.5 inches", "10 inches", "10.5 inches", "Custom Size - Message Request" ], ankletProducts = [ {
    id: "celeste-bezel-diamond-station-anklet",
    category: "Anklets",
    name: "Celeste Bezel Diamond Station Anklet",
    price: 965,
    estimate: 965,
    priceLabel: "Starting at $965 in 14K gold",
    image: "bracelet-01-catalog.webp",
    alt: "Gold bezel-set lab diamond station anklet on a black background",
    lede: "Made-to-order 14K lab-grown diamond station anklet with five bezel-set diamond stations and an estimated 0.35 to 0.50 CTW, depending on final size and customization.",
    cta: "Request Celeste Anklet Quote",
    badges: [ "Anklets", "Lab Diamonds", "14K Gold", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", [ [ "14K Yellow Gold", 965 ], [ "14K White Gold", 965 ], [ "14K Rose Gold", 965 ], [ "18K Yellow Gold", 1300 ], [ "18K White Gold", 1300 ], [ "18K Rose Gold", 1300 ] ] ], [ "Anklet Length", ankletLengthOptions ], [ "Diamond Type", [ "Lab-Grown Diamond" ] ], [ "Estimated Diamond Weight", [ "Approx. 0.35 to 0.50 CTW" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "lumiere-pearl-paperclip-anklet",
    category: "Anklets",
    name: "Lumiere Pearl Paperclip Anklet",
    price: 1100,
    estimate: 1100,
    priceLabel: "Starting at $1,100 in 14K gold",
    image: "bracelet-04-catalog.webp",
    alt: "Gold paperclip anklet with pearl stations on a black satin background",
    lede: "Made-to-order pearl paperclip anklet in 14K gold with luminous pearl stations and adjustable chain detail.",
    cta: "Request Pearl Anklet Quote",
    badges: [ "Anklets", "Pearls", "14K Gold", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", [ [ "14K Yellow Gold", 1100 ], [ "14K White Gold", 1100 ], [ "14K Rose Gold", 1100 ], [ "18K Yellow Gold", 1500 ], [ "18K White Gold", 1500 ], [ "18K Rose Gold", 1500 ] ] ], [ "Anklet Length", ankletLengthOptions ], [ "Pearl Detail", [ "Pearl stations" ] ], [ "Production", [ "Made to Order" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "fleur-diamond-cluster-station-anklet",
    category: "Anklets",
    name: "Fleur Diamond Cluster Station Anklet",
    price: 1e3,
    estimate: 1e3,
    priceLabel: "Starting at $1,000 in 14K gold",
    image: "bracelet-05-catalog.webp",
    alt: "Gold lab diamond flower cluster station anklet on black satin",
    lede: "Made-to-order 14K lab-grown diamond cluster station anklet with floral diamond stations and an estimated 0.55 to 0.75 CTW, depending on anklet length and final stone layout.",
    cta: "Request Fleur Anklet Quote",
    badges: [ "Anklets", "Lab Diamonds", "Cluster Detail", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", [ [ "14K Yellow Gold", 1e3 ], [ "14K White Gold", 1e3 ], [ "14K Rose Gold", 1e3 ], [ "18K Yellow Gold", 1350 ], [ "18K White Gold", 1350 ], [ "18K Rose Gold", 1350 ] ] ], [ "Anklet Length", ankletLengthOptions ], [ "Diamond Type", [ "Lab-Grown Diamond" ] ], [ "Estimated Diamond Weight", [ "Approx. 0.55 to 0.75 CTW" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
} ], customCollectionProducts = [ {
    id: "archangel-slaying-lucifer-concept",
    category: "Custom Jewelry & Collections",
    secondaryCategories: [ "Custom Pendants", "Made to Order", "Signature Collection" ],
    name: "Archangel Slaying Lucifer Pendant",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "archangel-slaying-lucifer-concept-catalog.webp",
    alt: "Archangel and Lucifer sculptural pendant concept shown from front, side, and back",
    lede: "Archangel and Lucifer sculptural pendant concept shown from front, side, and back. Final metal weight, stone specifications, dimensions, and pricing are confirmed during consultation.",
    cta: "Request Archangel Slaying Lucifer Pendant Consultation",
    badges: [ "Custom Jewelry", "Made to Order", "Custom Pendants" ],
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Collection", [ "Custom Jewelry & Collections" ] ], [ "Design Type", [ "Custom Pendants" ] ], [ "Production", [ "Made to Order" ] ], [ "Customization", [ "Confirm metal, stones, size, engraving, and finish during consultation" ] ] ],
    notice: "Concept render supplied by The Don Jewelers. Final dimensions, metal weight, stone count, stone weight, and pricing are confirmed before production."
}, {
    id: "fear-no-evil-baby-angel-pendant",
    category: "Custom Jewelry & Collections",
    secondaryCategories: [ "Custom Pendants", "Made to Order", "Signature Collection" ],
    name: "Fear No Evil Baby Angel Pendant by The Don Jewelers",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "fear-no-evil-baby-angel-pendant-catalog.webp",
    alt: "Fear No Evil baby angel pendant concept shown from front and back",
    lede: "Fear No Evil baby angel pendant concept shown from front and back. Final metal weight, stone specifications, dimensions, and pricing are confirmed during consultation.",
    cta: "Request Fear No Evil Baby Angel Pendant Consultation",
    badges: [ "Custom Jewelry", "Made to Order", "Custom Pendants" ],
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Collection", [ "Custom Jewelry & Collections" ] ], [ "Design Type", [ "Custom Pendants" ] ], [ "Production", [ "Made to Order" ] ], [ "Customization", [ "Confirm metal, stones, size, engraving, and finish during consultation" ] ] ],
    notice: "Concept render supplied by The Don Jewelers. Final dimensions, metal weight, stone count, stone weight, and pricing are confirmed before production."
}, {
    id: "fear-no-evil-baby-angel-ring",
    category: "Custom Jewelry & Collections",
    secondaryCategories: [ "Custom Rings", "Made to Order", "Signature Collection" ],
    name: "Fear No Evil Baby Angel Ring by The Don Jewelers",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "fear-no-evil-baby-angel-ring-catalog.webp",
    alt: "Fear No Evil baby angel statement ring concept shown from front and side",
    lede: "Fear No Evil baby angel statement ring concept shown from front and side. Final metal weight, stone specifications, dimensions, and pricing are confirmed during consultation.",
    cta: "Request Fear No Evil Baby Angel Ring Consultation",
    badges: [ "Custom Jewelry", "Made to Order", "Custom Rings" ],
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Collection", [ "Custom Jewelry & Collections" ] ], [ "Design Type", [ "Custom Rings" ] ], [ "Production", [ "Made to Order" ] ], [ "Customization", [ "Confirm metal, stones, size, engraving, and finish during consultation" ] ] ],
    notice: "Concept render supplied by The Don Jewelers. Final dimensions, metal weight, stone count, stone weight, and pricing are confirmed before production."
}, {
    id: "jesus-ring-by-the-don-jewelers",
    category: "Custom Jewelry & Collections",
    secondaryCategories: [ "Religious Pieces", "Made to Order", "Signature Collection" ],
    name: "Jesus Ring by The Don Jewelers",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "jesus-ring-by-the-don-jewelers-catalog.webp",
    alt: "Detailed Jesus portrait ring concept with cathedral-inspired side architecture",
    lede: "Detailed Jesus portrait ring concept with cathedral-inspired side architecture. Final metal weight, stone specifications, dimensions, and pricing are confirmed during consultation.",
    cta: "Request Jesus Ring by The Don Jewelers Consultation",
    badges: [ "Custom Jewelry", "Made to Order", "Religious Pieces" ],
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Collection", [ "Custom Jewelry & Collections" ] ], [ "Design Type", [ "Religious Pieces" ] ], [ "Production", [ "Made to Order" ] ], [ "Customization", [ "Confirm metal, stones, size, engraving, and finish during consultation" ] ] ],
    notice: "Concept render supplied by The Don Jewelers. Final dimensions, metal weight, stone count, stone weight, and pricing are confirmed before production."
}, {
    id: "rose-gold-ruby-twin-dragon-ring",
    category: "Custom Jewelry & Collections",
    secondaryCategories: [ "Custom Rings", "Made to Order", "Signature Collection" ],
    name: "Rose Gold & Ruby Twin Dragon Ring",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "rose-gold-ruby-twin-dragon-ring-catalog.webp",
    alt: "Twin dragon ring concept in rose gold with ruby and diamond accents",
    lede: "Twin dragon ring concept in rose gold with ruby and diamond accents. Final metal weight, stone specifications, dimensions, and pricing are confirmed during consultation.",
    cta: "Request Rose Gold & Ruby Twin Dragon Ring Consultation",
    badges: [ "Custom Jewelry", "Made to Order", "Custom Rings" ],
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Collection", [ "Custom Jewelry & Collections" ] ], [ "Design Type", [ "Custom Rings" ] ], [ "Production", [ "Made to Order" ] ], [ "Customization", [ "Confirm metal, stones, size, engraving, and finish during consultation" ] ] ],
    notice: "Concept render supplied by The Don Jewelers. Final dimensions, metal weight, stone count, stone weight, and pricing are confirmed before production."
}, {
    id: "rose-gold-sapphire-twin-dragon-ring",
    category: "Custom Jewelry & Collections",
    secondaryCategories: [ "Custom Rings", "Made to Order", "Signature Collection" ],
    name: "Rose Gold & Sapphire Twin Dragon Ring",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "rose-gold-sapphire-twin-dragon-ring-catalog.webp",
    alt: "Twin dragon ring concept in rose gold with sapphire and diamond accents",
    lede: "Twin dragon ring concept in rose gold with sapphire and diamond accents. Final metal weight, stone specifications, dimensions, and pricing are confirmed during consultation.",
    cta: "Request Rose Gold & Sapphire Twin Dragon Ring Consultation",
    badges: [ "Custom Jewelry", "Made to Order", "Custom Rings" ],
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Collection", [ "Custom Jewelry & Collections" ] ], [ "Design Type", [ "Custom Rings" ] ], [ "Production", [ "Made to Order" ] ], [ "Customization", [ "Confirm metal, stones, size, engraving, and finish during consultation" ] ] ],
    notice: "Concept render supplied by The Don Jewelers. Final dimensions, metal weight, stone count, stone weight, and pricing are confirmed before production."
}, {
    id: "yellow-gold-ruby-twin-dragon-ring",
    category: "Custom Jewelry & Collections",
    secondaryCategories: [ "Custom Rings", "Made to Order", "Signature Collection" ],
    name: "Yellow Gold & Ruby Twin Dragon Ring",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "yellow-gold-ruby-twin-dragon-ring-catalog.webp",
    alt: "Twin dragon ring concept in yellow gold with ruby and diamond accents",
    lede: "Twin dragon ring concept in yellow gold with ruby and diamond accents. Final metal weight, stone specifications, dimensions, and pricing are confirmed during consultation.",
    cta: "Request Yellow Gold & Ruby Twin Dragon Ring Consultation",
    badges: [ "Custom Jewelry", "Made to Order", "Custom Rings" ],
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Collection", [ "Custom Jewelry & Collections" ] ], [ "Design Type", [ "Custom Rings" ] ], [ "Production", [ "Made to Order" ] ], [ "Customization", [ "Confirm metal, stones, size, engraving, and finish during consultation" ] ] ],
    notice: "Concept render supplied by The Don Jewelers. Final dimensions, metal weight, stone count, stone weight, and pricing are confirmed before production."
}, {
    id: "yellow-gold-ruby-twin-dragon-pendant",
    category: "Custom Jewelry & Collections",
    secondaryCategories: [ "Custom Pendants", "Made to Order", "Signature Collection" ],
    name: "Yellow Gold & Ruby Twin Dragon Pendant",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "yellow-gold-ruby-twin-dragon-pendant-catalog.webp",
    alt: "Twin dragon pendant concept in yellow gold with ruby and diamond accents",
    lede: "Twin dragon pendant concept in yellow gold with ruby and diamond accents. Final metal weight, stone specifications, dimensions, and pricing are confirmed during consultation.",
    cta: "Request Yellow Gold & Ruby Twin Dragon Pendant Consultation",
    badges: [ "Custom Jewelry", "Made to Order", "Custom Pendants" ],
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Collection", [ "Custom Jewelry & Collections" ] ], [ "Design Type", [ "Custom Pendants" ] ], [ "Production", [ "Made to Order" ] ], [ "Customization", [ "Confirm metal, stones, size, engraving, and finish during consultation" ] ] ],
    notice: "Concept render supplied by The Don Jewelers. Final dimensions, metal weight, stone count, stone weight, and pricing are confirmed before production."
}, {
    id: "yellow-gold-sapphire-twin-dragon-pendant",
    category: "Custom Jewelry & Collections",
    secondaryCategories: [ "Custom Pendants", "Made to Order", "Signature Collection" ],
    name: "Yellow Gold & Sapphire Twin Dragon Pendant",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "yellow-gold-sapphire-twin-dragon-pendant-catalog.webp",
    alt: "Twin dragon pendant concept in yellow gold with sapphire and diamond accents",
    lede: "Twin dragon pendant concept in yellow gold with sapphire and diamond accents. Final metal weight, stone specifications, dimensions, and pricing are confirmed during consultation.",
    cta: "Request Yellow Gold & Sapphire Twin Dragon Pendant Consultation",
    badges: [ "Custom Jewelry", "Made to Order", "Custom Pendants" ],
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Collection", [ "Custom Jewelry & Collections" ] ], [ "Design Type", [ "Custom Pendants" ] ], [ "Production", [ "Made to Order" ] ], [ "Customization", [ "Confirm metal, stones, size, engraving, and finish during consultation" ] ] ],
    notice: "Concept render supplied by The Don Jewelers. Final dimensions, metal weight, stone count, stone weight, and pricing are confirmed before production."
}, {
    id: "yellow-gold-sapphire-twin-dragon-ring",
    category: "Custom Jewelry & Collections",
    secondaryCategories: [ "Custom Rings", "Made to Order", "Signature Collection" ],
    name: "Yellow Gold & Sapphire Twin Dragon Ring",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "yellow-gold-sapphire-twin-dragon-ring-catalog.webp",
    alt: "Twin dragon ring concept in yellow gold with sapphire and diamond accents",
    lede: "Twin dragon ring concept in yellow gold with sapphire and diamond accents. Final metal weight, stone specifications, dimensions, and pricing are confirmed during consultation.",
    cta: "Request Yellow Gold & Sapphire Twin Dragon Ring Consultation",
    badges: [ "Custom Jewelry", "Made to Order", "Custom Rings" ],
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Collection", [ "Custom Jewelry & Collections" ] ], [ "Design Type", [ "Custom Rings" ] ], [ "Production", [ "Made to Order" ] ], [ "Customization", [ "Confirm metal, stones, size, engraving, and finish during consultation" ] ] ],
    notice: "Concept render supplied by The Don Jewelers. Final dimensions, metal weight, stone count, stone weight, and pricing are confirmed before production."
} ], customCollectionPricing = {
    "archangel-slaying-lucifer-concept": {
        price: 7600,
        estimate: 7600,
        priceLabel: "$7,600 in solid 14K gold",
        fields: [ [ "Metal", [ [ "Solid 14K Yellow Gold", 7600 ], [ "Solid 18K Yellow Gold", 7600 ], [ "Solid 24K Yellow Gold", 7600 ] ] ] ]
    },
    "fear-no-evil-baby-angel-pendant": {
        price: 4400,
        estimate: 4400,
        priceLabel: "$4,400 in solid 14K gold",
        fields: [ [ "Metal", [ [ "Solid 14K Yellow Gold", 4400 ] ] ] ]
    },
    "fear-no-evil-baby-angel-ring": {
        price: 2800,
        estimate: 2800,
        priceLabel: "$2,800 in solid 14K gold",
        fields: [ [ "Metal", [ [ "Solid 14K Yellow Gold", 2800 ] ] ] ]
    },
    "jesus-ring-by-the-don-jewelers": {
        price: 3200,
        estimate: 3200,
        priceLabel: "From $3,200 in solid 14K gold",
        fields: [ [ "Metal", [ [ "Solid 14K Yellow Gold", 3200 ], [ "Solid 18K Yellow Gold", 4600 ] ] ] ]
    },
    "rose-gold-ruby-twin-dragon-ring": {
        price: 2800,
        estimate: 2800,
        priceLabel: "$2,800 in solid 14K rose gold",
        fields: [ [ "Metal", [ [ "Solid 14K Rose Gold", 2800 ] ] ] ]
    },
    "rose-gold-sapphire-twin-dragon-ring": {
        price: 2800,
        estimate: 2800,
        priceLabel: "$2,800 in solid 14K rose gold",
        fields: [ [ "Metal", [ [ "Solid 14K Rose Gold", 2800 ] ] ] ]
    },
    "yellow-gold-ruby-twin-dragon-ring": {
        price: 2800,
        estimate: 2800,
        priceLabel: "$2,800 in solid 14K yellow gold",
        fields: [ [ "Metal", [ [ "Solid 14K Yellow Gold", 2800 ] ] ] ]
    },
    "yellow-gold-ruby-twin-dragon-pendant": {
        price: 4800,
        estimate: 4800,
        priceLabel: "$4,800 in solid 14K yellow gold",
        fields: [ [ "Metal", [ [ "Solid 14K Yellow Gold", 4800 ] ] ] ]
    },
    "yellow-gold-sapphire-twin-dragon-pendant": {
        price: 4800,
        estimate: 4800,
        priceLabel: "$4,800 in solid 14K yellow gold",
        fields: [ [ "Metal", [ [ "Solid 14K Yellow Gold", 4800 ] ] ] ]
    },
    "yellow-gold-sapphire-twin-dragon-ring": {
        price: 2800,
        estimate: 2800,
        priceLabel: "$2,800 in solid 14K yellow gold",
        fields: [ [ "Metal", [ [ "Solid 14K Yellow Gold", 2800 ] ] ] ]
    }
};

customCollectionProducts.forEach(e => {
    const t = customCollectionPricing[e.id];
    if (!t) return;
    const a = e.fields.filter(([e]) => ![ "Metal", "Production", "Specification Note", "Price Notice" ].includes(e));
    Object.assign(e, t, {
        buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
        fields: [ ...t.fields, [ "Production", [ "Made to Order" ] ], ...a, [ "Specification Note", [ "Message for exact specifications and more information before purchase" ] ], [ "Price Notice", [ "Prices are subject to change; the team will confirm final specifications and current pricing" ] ] ],
        notice: "Prices are subject to change. Message us for exact metal weight, dimensions, stone specifications, and more information. A team member will contact you to confirm the purchase and final specifications before production."
    });
});

const uploadedMensBandProducts = [ {
    id: "marquise-crown-diamond-engagement-ring",
    category: "Engagement Rings",
    name: "Marquise Crown Diamond Engagement Ring",
    price: 2200,
    estimate: 2200,
    image: "assets/engagement-portraits/marquise-crown-diamond-engagement-ring-catalog.webp",
    alt: "Yellow gold marquise diamond engagement ring with side diamonds",
    lede: "Select a diamond size, stone shape, diamond color, clarity, metal, and exact ring size. Your luxury engagement ring summary updates instantly.",
    cta: "Request Marquise Crown Ring Quote",
    badges: [ "Engagement Ring", "Marquise Center", "14K or 18K Gold", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Diamond Size", lunaCarats ], [ "Stone Shape", shapes ], [ "Diamond Color", [ "D", "E", "F", "Custom color request" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Ring Size", ringSizes ] ]
}, {
    id: "atlas-brushed-diamond-mens-band",
    category: "Wedding Bands",
    secondaryCategories: [ "Men's Rings" ],
    name: "Atlas Brushed Diamond Men's Band",
    price: 1800,
    estimate: 1800,
    priceLabel: "Starting at $1,800 in 14K gold",
    image: "mens-band-black-02-catalog.webp",
    alt: "Yellow gold brushed men's wedding band with diamond channel",
    lede: "A yellow gold men's wedding band with a brushed center, polished rails, and a round diamond channel. Built by width, ring size, gold karat, and diamond quality.",
    cta: "Request Atlas Men's Band Quote",
    metalSurcharges: mensBandMetalSurcharges,
    badges: [ "Men's Ring", "Wedding Band", "14K or 18K Gold", "Request Pricing" ],
    buttons: [ "Request Pricing", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: mensBandFields([ "Round diamond center channel", "Half diamond channel", "Full diamond channel", "Custom diamond layout" ], [ "Brushed center", "Polished rails", "Satin center", "Custom finish" ])
}, {
    id: "imperial-scroll-diamond-mens-band",
    category: "Wedding Bands",
    secondaryCategories: [ "Men's Rings" ],
    name: "Imperial Scroll Diamond Men's Band",
    price: 1825,
    estimate: 1825,
    priceLabel: "Starting at $1,825 in 14K gold",
    image: "mens-band-black-03-catalog.webp",
    alt: "Yellow gold engraved men's wedding band with floral diamond accents",
    lede: "A carved yellow gold men's band with black scroll engraving, floral detail, and diamond accents. Final pricing depends on width, gold weight, engraving, and stone layout.",
    cta: "Request Imperial Scroll Band Quote",
    metalSurcharges: mensBandMetalSurcharges,
    badges: [ "Men's Ring", "Wedding Band", "Engraved", "14K or 18K Gold" ],
    buttons: [ "Request Pricing", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: mensBandFields([ "Floral diamond accents", "Diamond flower stations", "No diamonds", "Custom diamond accents" ], [ "Black enamel scroll", "Engraved gold", "Polished edges", "Custom engraving" ])
}, {
    id: "sterling-flora-engraved-mens-band",
    category: "Wedding Bands",
    secondaryCategories: [ "Men's Rings" ],
    name: "Sterling Fleur Engraved Men's Band",
    price: 800,
    estimate: 800,
    priceLabel: "Starting at $800 in silver",
    image: "mens-band-black-04-catalog.webp",
    alt: "Silver engraved men's wedding band with floral detail",
    lede: "A silver floral engraved men's wedding band with milgrain edges and refined bright-cut detail, quoted by size, width, and engraving depth.",
    cta: "Request Sterling Fleur Band Quote",
    badges: [ "Men's Ring", "Wedding Band", "Engraved", "Silver" ],
    buttons: [ "Request Pricing", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", [ "Silver" ] ], [ "Ring Size", ringSizes ], [ "Band Width", [ "6mm", "7mm", "8mm", "10mm", "Custom width" ] ], [ "Diamond Layout", [ "Floral diamond accents", "No diamonds", "Custom diamond stations" ] ], [ "Diamond Type", [ "Lab-Grown Diamond", "Natural Diamond", "Not sure yet" ] ], [ "Diamond Color", [ "D", "E", "F", "Custom color request" ] ], [ "Clarity", [ "VVS", "VS", "SI by request" ] ], [ "Finish", [ "Floral engraving", "Milgrain edges", "High polish interior", "Custom engraving" ] ], [ "Specification Note", [ "Request final pricing by exact silver weight, diamond weight, ring size, width, and finish." ] ] ]
}, {
    id: "regent-three-row-diamond-mens-band",
    category: "Wedding Bands",
    secondaryCategories: [ "Men's Rings" ],
    name: "Regent Three-Row Diamond Men's Band",
    price: 2800,
    estimate: 2800,
    priceLabel: "Starting at $2,800 in 14K gold",
    image: "mens-band-black-05-catalog.webp",
    alt: "Two-tone men's diamond wedding band with three diamond rows",
    lede: "A bold two-tone men's wedding band with princess-cut center diamonds and round diamond rows, custom quoted by width, carat weight, metal, and ring size.",
    cta: "Request Regent Diamond Band Quote",
    badges: [ "Men's Ring", "Wedding Band", "Two-Tone", "Request Pricing" ],
    buttons: [ "Request Pricing", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: mensBandFields([ "Princess-cut center row", "Round diamond outer rows", "Three-row diamond setting", "Custom row layout" ], [ "Two-tone polished", "White gold center", "Yellow gold rails", "Custom two-tone finish" ])
}, {
    id: "aureate-floral-diamond-mens-band",
    category: "Wedding Bands",
    secondaryCategories: [ "Men's Rings" ],
    name: "Oriette Fleur Diamond Men's Band",
    price: 1850,
    estimate: 1850,
    priceLabel: "Starting at $1,850 in 14K gold",
    image: "mens-band-black-06-catalog.webp",
    alt: "Yellow gold floral engraved men's wedding band with diamond accents",
    lede: "A yellow gold floral engraved men's band with bead borders and diamond accents, made to order in 14K or 18K gold.",
    cta: "Request Oriette Fleur Band Quote",
    metalSurcharges: mensBandMetalSurcharges,
    badges: [ "Men's Ring", "Wedding Band", "Floral Engraving", "14K or 18K Gold" ],
    buttons: [ "Request Pricing", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: mensBandFields([ "Diamond floral stations", "Scattered diamond accents", "No diamonds", "Custom diamond accents" ], [ "Floral engraving", "Beaded edges", "High polish interior", "Custom finish" ])
}, {
    id: "titan-brushed-diamond-edge-mens-band",
    category: "Wedding Bands",
    secondaryCategories: [ "Men's Rings" ],
    name: "Titan Brushed Diamond Edge Men's Band",
    price: 1850,
    estimate: 1850,
    priceLabel: "Starting at $1,850 in 14K white gold",
    image: "mens-band-black-07-catalog.webp",
    alt: "White gold brushed men's wedding band with diamond edges",
    lede: "A wide white gold men's band with a brushed center and diamond-set edges, quoted by width, ring size, diamond weight, and gold karat.",
    cta: "Request Titan Diamond Edge Band Quote",
    metalSurcharges: mensBandMetalSurcharges,
    badges: [ "Men's Ring", "Wedding Band", "Diamond Edges", "14K or 18K Gold" ],
    buttons: [ "Request Pricing", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: mensBandFields([ "Diamond edges", "Single diamond edge", "Double diamond edge", "Custom diamond edge layout" ], [ "Brushed center", "Polished bevels", "Satin center", "Custom finish" ])
} ], uploadedRingProducts = [ {
    id: "rose-three-stone-diamond-engagement-ring",
    category: "Engagement Rings",
    name: "Rose Three-Stone Diamond Engagement Ring",
    price: 2200,
    estimate: 2200,
    image: "assets/engagement-portraits/rose-three-stone-diamond-engagement-ring-catalog.webp",
    alt: "Rose gold three-stone diamond engagement ring on black stone",
    lede: "Select a diamond size, stone shape, diamond color, clarity, metal, and exact ring size. Your luxury engagement ring summary updates instantly.",
    cta: "Request Rose Three-Stone Ring Quote",
    badges: [ "Engagement Ring", "Three-Stone", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Diamond Size", lunaCarats ], [ "Stone Shape", shapes ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Ring Size", ringSizes ] ]
}, {
    id: "emerald-radiance-gold-ring",
    category: "Women's Rings",
    name: "Emerald Radiance Gold Ring",
    price: 1600,
    estimate: 1600,
    priceLabel: "Starting at $1,600 in 14K gold",
    image: "ring-product-black-02-catalog.webp",
    alt: "Emerald cut green gemstone ring in yellow gold with diamond band",
    lede: "A green emerald-cut center stone ring with a diamond pave band, available in 14K or 18K gold options. Starting at $1,600 before final stone and gold selections.",
    cta: "Request Emerald Radiance Ring Quote",
    badges: [ "Women's Ring", "Emerald Style", "Starting at $1,600" ],
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", emeraldRadianceMetals ], [ "Ring Size", ringSizes ], [ "Center Stone", [ "Emerald", "Green gemstone", "Custom gemstone" ] ], [ "Stone Shape", [ "Emerald cut" ] ], [ "Diamond Quality", [ "VVS", "VS" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Setting Style", [ "Pave band", "Four-prong emerald setting" ] ] ]
}, {
    id: "petite-diamond-half-eternity-band",
    category: "Women's Rings",
    name: "Petite Diamond Half Eternity Band",
    price: 950,
    estimate: 950,
    priceLabel: "Starting at $950 in 14K gold",
    image: "ring-product-black-03-catalog.webp",
    alt: "White gold petite round diamond half eternity band",
    lede: "A slim half eternity band with round diamonds across the top, made to order by ring size, metal, and diamond quality.",
    cta: "Request Petite Eternity Band Quote",
    badges: [ "Women's Ring", "Diamond Band", "Made to Order" ],
    metalSurcharges: engagementRingMetalSurcharges,
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: ringQuoteFields("Round", [ "Half eternity", "Stacking band" ])
}, {
    id: "fleur-marquise-diamond-wrap-ring",
    category: "Women's Rings",
    name: "Fleur Marquise Diamond Wrap Ring",
    price: 975,
    estimate: 975,
    priceLabel: "Starting at $975 in 14K gold",
    image: "ring-product-black-04-catalog.webp",
    alt: "White gold flower wrap ring with marquise diamonds",
    lede: "A floral diamond wrap ring with marquise-petal flower stations and pave detail, quoted by metal, ring size, and diamond layout.",
    cta: "Request Fleur Wrap Ring Quote",
    badges: [ "Women's Ring", "Flower Design", "Marquise Diamonds" ],
    metalSurcharges: engagementRingMetalSurcharges,
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: ringQuoteFields("Marquise", [ "Open wrap ring", "Flower design", "Pave band" ])
}, {
    id: "princess-solitaire-diamond-engagement-ring",
    category: "Engagement Rings",
    name: "Classic Princess Diamond Engagement Ring",
    price: 1600,
    estimate: 1600,
    image: "assets/engagement-portraits/princess-solitaire-diamond-engagement-ring-catalog.webp",
    alt: "White gold princess cut diamond solitaire engagement ring",
    lede: "Select a diamond size, princess stone shape, diamond color, clarity, metal, and exact ring size. Your luxury engagement ring summary updates instantly.",
    cta: "Request Classic Princess Ring Quote",
    badges: [ "Engagement Ring", "Princess Cut", "Solitaire" ],
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Diamond Size", ovalCarats ], [ "Stone Shape", [ "Princess" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Ring Size", ringSizes ] ]
}, {
    id: "marquise-leaf-diamond-ring",
    category: "Women's Rings",
    name: "Marquise Leaf Diamond Ring",
    price: 975,
    estimate: 975,
    priceLabel: "Starting at $975 in 14K gold",
    image: "ring-product-black-06-catalog.webp",
    alt: "White gold leaf ring with marquise diamond leaf shapes",
    lede: "A leaf-inspired diamond ring with marquise shapes and pave detail, made to order in your selected metal and ring size.",
    cta: "Request Marquise Leaf Ring Quote",
    badges: [ "Women's Ring", "Leaf Design", "Diamond Accent" ],
    metalSurcharges: engagementRingMetalSurcharges,
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: ringQuoteFields("Marquise", [ "Leaf design", "Pave band" ])
}, {
    id: "royal-duo-diamond-band-set",
    category: "Men's Rings",
    name: "Royal Duo Diamond Band Set",
    price: 4200,
    estimate: 4200,
    priceLabel: "Starting at $4,200 in 14K gold",
    image: "ring-product-black-07-catalog.webp",
    alt: "Yellow gold diamond band pair with polished and diamond-set bands",
    lede: "A bold yellow gold diamond band set with polished and diamond-set options, quoted by width, ring size, gold karat, and diamond layout.",
    cta: "Request Royal Duo Band Quote",
    badges: [ "Men's Ring", "Diamond Band", "Made to Order" ],
    metalSurcharges: engagementRingMetalSurcharges,
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: ringQuoteFields("Round", [ "Wide band", "Diamond rows", "Pair or single ring" ])
}, {
    id: "azure-marquise-diamond-cluster-ring",
    category: "Women's Rings",
    name: "Azure Marquise Diamond Cluster Ring",
    price: 1800,
    estimate: 1800,
    priceLabel: "Starting at $1,800 for 1 carat",
    image: "ring-product-black-09-catalog.webp",
    alt: "Blue marquise center stone ring with diamond cluster halo",
    lede: "A statement marquise blue center stone ring framed with diamond clusters, quoted by center stone, diamond quality, and metal.",
    cta: "Request Azure Marquise Ring Quote",
    badges: [ "Women's Ring", "Marquise Center", "Statement Ring" ],
    metalSurcharges: engagementRingMetalSurcharges,
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Diamond Size", azureMarquiseCarats ], ...ringQuoteFields("Marquise", [ "Cluster halo", "Statement ring" ]) ]
}, {
    id: "radiant-cut-diamond-eternity-band",
    category: "Women's Rings",
    name: "Radiant Cut Diamond Eternity Band",
    price: 2400,
    estimate: 2400,
    priceLabel: "Starting at $2,400 in 14K gold",
    image: "ring-product-black-10-catalog.webp",
    alt: "Radiant cut diamond eternity band in white gold",
    lede: "A radiant-cut diamond eternity band built to order by ring size, metal, total carat weight, and diamond quality.",
    cta: "Request Radiant Eternity Band Quote",
    badges: [ "Women's Ring", "Eternity Band", "Radiant Cut" ],
    metalSurcharges: engagementRingMetalSurcharges,
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: ringQuoteFields("Radiant", [ "Full eternity", "Shared-prong setting" ])
}, {
    id: "oval-diamond-eternity-band",
    category: "Women's Rings",
    name: "Oval Diamond Eternity Band",
    price: 1800,
    estimate: 1800,
    priceLabel: "Starting at $1,800 in 14K gold",
    image: "ring-product-black-11-catalog.webp",
    alt: "Oval diamond eternity band in white gold",
    lede: "An oval diamond eternity band with continuous stones, quoted by metal, ring size, diamond quality, and total carat weight.",
    cta: "Request Oval Eternity Band Quote",
    badges: [ "Women's Ring", "Eternity Band", "Oval Diamonds" ],
    metalSurcharges: engagementRingMetalSurcharges,
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: ringQuoteFields("Oval", [ "Full eternity", "Shared-prong setting" ])
}, {
    id: "emerald-cut-diamond-eternity-band",
    category: "Women's Rings",
    name: "Emerald Cut Diamond Eternity Band",
    price: 1600,
    estimate: 1600,
    priceLabel: "Starting at $1,600 in 14K gold",
    image: "ring-product-black-12-catalog.webp",
    alt: "Emerald cut diamond eternity band in white gold",
    lede: "An emerald-cut diamond eternity band with step-cut stones, made to order by ring size, metal, and diamond specification.",
    cta: "Request Emerald Eternity Band Quote",
    badges: [ "Women's Ring", "Eternity Band", "Emerald Cut" ],
    metalSurcharges: engagementRingMetalSurcharges,
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: ringQuoteFields("Emerald", [ "Full eternity", "Shared-prong setting" ])
}, {
    id: "pear-diamond-open-bypass-ring",
    category: "Women's Rings",
    name: "Pear Diamond Open Bypass Ring",
    price: 1200,
    estimate: 1200,
    priceLabel: "Starting at $1,200 in 14K gold",
    image: "ring-product-black-13-catalog.webp",
    alt: "Open bypass diamond ring with pear and round halo details",
    lede: "An open bypass ring with pear and round diamond halo stations, quoted by ring size, metal, and diamond layout.",
    cta: "Request Pear Bypass Ring Quote",
    badges: [ "Women's Ring", "Bypass Design", "Pear Diamond" ],
    metalSurcharges: engagementRingMetalSurcharges,
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: ringQuoteFields([ "Pear", "Round" ], [ "Open bypass", "Halo detail", "Pave band" ])
}, {
    id: "emerald-halo-diamond-ring",
    category: "Women's Rings",
    name: "Emerald Halo Diamond Ring",
    price: 1600,
    estimate: 1600,
    priceLabel: "Starting at $1,600 in 14K gold",
    image: "ring-product-black-14-catalog.webp",
    alt: "Emerald center stone ring with diamond halo and pave band",
    lede: "An emerald center ring with a diamond halo and pave band, available by custom quote in your selected metal and ring size.",
    cta: "Request Emerald Halo Ring Quote",
    badges: [ "Women's Ring", "Emerald Halo", "Pave Band" ],
    metalSurcharges: engagementRingMetalSurcharges,
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: ringQuoteFields("Emerald", [ "Halo setting", "Pave band" ])
} ], donyaFloralCollectionProducts = [ {
    id: "the-donya-fleur-royale-engagement-ring",
    category: "Custom Jewelry & Collections",
    secondaryCategories: [ "Engagement Rings", "Women's Rings", "Made to Order", "Signature Collection" ],
    name: "The Donya Fleur Royale Engagement Ring",
    price: 2600,
    estimate: 2600,
    priceLabel: "Starting at $2,600 in 14K gold",
    metalSurcharges: engagementRingMetalSurcharges,
    image: "IMG_9729-catalog.webp",
    alt: "The Donya Fleur Royale yellow-gold engagement ring with an elongated cushion-cut white center diamond and diamond-set leaf shoulders",
    lede: "A yellow-gold cathedral engagement ring centered by an elongated cushion-cut white diamond. Sculpted leaf forms sweep through the raised shoulders, with fine white-diamond pavé accenting the botanical details.",
    cta: "Start Your Order",
    badges: [ "Engagement Ring", "Botanical Cathedral", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Pricing", "Start Your Order", "Financing Available" ],
    fields: [ [ "Diamond Size", queenAureliaCarats ], [ "Center Stone Shape", [ "Elongated Cushion" ] ], [ "Metal", metals ], [ "Ring Size", ringSizes ], [ "Collection", [ "Custom Jewelry & Collections" ] ], [ "Visible Design", [ "Elongated cushion-cut white center diamond, cathedral setting, and diamond-set leaf shoulders" ] ], [ "Production", [ "Made to Order" ] ], [ "Customization", [ "Confirm center-stone specifications and final pavé details during consultation" ] ] ],
    notice: "Final metal, diamond specifications, ring size, production details, and pricing are confirmed before the order begins."
}, {
    id: "the-danya-eternal-rose-engagement-ring",
    category: "Custom Jewelry & Collections",
    secondaryCategories: [ "Engagement Rings", "Women's Rings", "Made to Order", "Signature Collection" ],
    name: "The Danya Eternal Rose Engagement Ring",
    price: 2600,
    estimate: 2600,
    priceLabel: "Starting at $2,600 in 14K gold",
    metalSurcharges: engagementRingMetalSurcharges,
    image: "assets/engagement-portraits/the-danya-eternal-rose-engagement-ring-catalog.webp",
    alt: "The Danya Eternal Rose rose-gold engagement ring with a round white center diamond and white-diamond rose petals",
    lede: "A rose-gold cathedral engagement ring shaped as a layered bloom around a round white center diamond. Polished petal borders frame delicate white-diamond pavé, while open shoulders lift the floral setting above a smooth shank.",
    cta: "Start Your Order",
    badges: [ "Engagement Ring", "Rose Bloom", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Pricing", "Start Your Order", "Financing Available" ],
    fields: [ [ "Diamond Size", queenAureliaCarats ], [ "Center Stone Shape", [ "Round" ] ], [ "Metal", metals ], [ "Ring Size", ringSizes ], [ "Collection", [ "Custom Jewelry & Collections" ] ], [ "Visible Design", [ "Round white center diamond, layered bloom, white-diamond pavé petals, and cathedral shoulders" ] ], [ "Production", [ "Made to Order" ] ], [ "Customization", [ "Confirm center-stone specifications and final pavé details during consultation" ] ] ],
    notice: "Final metal, diamond specifications, ring size, production details, and pricing are confirmed before the order begins."
}, {
    id: "the-donya-pink-rose-engagement-ring",
    category: "Custom Jewelry & Collections",
    secondaryCategories: [ "Engagement Rings", "Women's Rings", "Made to Order", "Signature Collection" ],
    name: "The Donya Pink Rose Engagement Ring",
    price: 2600,
    estimate: 2600,
    priceLabel: "Starting at $2,600 in 14K gold",
    metalSurcharges: engagementRingMetalSurcharges,
    image: "assets/engagement-portraits/the-donya-pink-rose-engagement-ring-catalog.webp",
    alt: "The Donya Pink Rose rose-gold engagement ring with a white center diamond and pink-diamond pavé petals",
    lede: "A rose-gold floral engagement ring with a round white center diamond rising from layered pink-diamond pavé petals. Polished rose-gold edges define the bloom, and the petal-inspired cathedral shoulders flow into a clean rounded shank.",
    cta: "Start Your Order",
    badges: [ "Engagement Ring", "Pink Diamond Bloom", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Pricing", "Start Your Order", "Financing Available" ],
    fields: [ [ "Diamond Size", queenAureliaCarats ], [ "Center Stone Shape", [ "Round" ] ], [ "Metal", metals ], [ "Ring Size", ringSizes ], [ "Collection", [ "Custom Jewelry & Collections" ] ], [ "Visible Design", [ "Round white center diamond, floral setting, pink-diamond pavé petals, and cathedral shoulders" ] ], [ "Production", [ "Made to Order" ] ], [ "Customization", [ "Confirm center-stone specifications and final pavé details during consultation" ] ] ],
    notice: "Final metal, diamond specifications, ring size, production details, and pricing are confirmed before the order begins."
}, {
    id: "the-donya-rose-bloom-earrings",
    category: "Custom Jewelry & Collections",
    secondaryCategories: [ "Women's Earrings", "Made to Order", "Signature Collection" ],
    name: "The Donya Rosé Bloom Earrings",
    price: 2450,
    estimate: 2450,
    priceLabel: "Starting at $2,450 in 14K rose gold; 18K starts at $3,200",
    image: "IMG_9727-catalog.webp",
    alt: "Matching Donya Rosé Bloom rose-gold earrings with pink-diamond pavé petals and white center diamonds",
    lede: "A matching pair of rose-gold floral stud earrings formed by polished spiral petals filled with pink-diamond micro-pavé. Each bloom is centered by a round white diamond held in an evenly spaced prong setting.",
    cta: "Start Your Order",
    badges: [ "Women's Earrings", "Pink Diamond Bloom", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Pricing", "Start Your Order", "Financing Available" ],
    fields: [ [ "Metal", [ [ "14K Rose Gold", 2450 ], [ "18K Rose Gold", 3200 ] ] ], [ "Collection", [ "Custom Jewelry & Collections" ] ], [ "Jewelry Type", [ "Women's Stud Earrings" ] ], [ "Visible Design", [ "Rose-gold spiral petals, pink-diamond micro-pavé, round white center diamonds, and post backs" ] ], [ "Production", [ "Made to Order" ] ], [ "Customization", [ "Confirm center-stone specifications, earring dimensions, backing, and final pavé details during consultation" ] ] ],
    notice: "Final metal, diamond specifications, dimensions, backing style, production details, and pricing are confirmed before the order begins."
}, {
    id: "the-donya-golden-bloom-earrings",
    category: "Custom Jewelry & Collections",
    secondaryCategories: [ "Women's Earrings", "Made to Order", "Signature Collection" ],
    name: "The Donya Golden Bloom Earrings",
    price: 2450,
    estimate: 2450,
    priceLabel: "Starting at $2,450 in 14K yellow gold; 18K starts at $3,200",
    image: "IMG_9724-catalog.webp",
    alt: "Matching Donya Golden Bloom yellow-gold earrings with white-diamond pavé petals and white center diamonds",
    lede: "A matching pair of yellow-gold floral stud earrings with layered spiral petals outlined in polished gold. White-diamond micro-pavé fills each petal, surrounding a larger round white center diamond in an evenly spaced prong setting.",
    cta: "Start Your Order",
    badges: [ "Women's Earrings", "White Diamond Bloom", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Pricing", "Start Your Order", "Financing Available" ],
    fields: [ [ "Metal", [ [ "14K Yellow Gold", 2450 ], [ "18K Yellow Gold", 3200 ] ] ], [ "Collection", [ "Custom Jewelry & Collections" ] ], [ "Jewelry Type", [ "Women's Stud Earrings" ] ], [ "Visible Design", [ "Yellow-gold spiral petals, white-diamond micro-pavé, round white center diamonds, and post backs" ] ], [ "Production", [ "Made to Order" ] ], [ "Customization", [ "Confirm center-stone specifications, earring dimensions, backing, and final pavé details during consultation" ] ] ],
    notice: "Final metal, diamond specifications, dimensions, backing style, production details, and pricing are confirmed before the order begins."
}, {
    id: "the-donya-midnight-bloom-earrings",
    category: "Custom Jewelry & Collections",
    secondaryCategories: [ "Women's Earrings", "Made to Order", "Signature Collection" ],
    name: "The Donya Midnight Bloom Earrings",
    price: 2450,
    estimate: 2450,
    priceLabel: "Starting at $2,450 in 14K white gold; 18K starts at $3,200",
    image: "IMG_9726-catalog.webp",
    alt: "Matching Donya Midnight Bloom white-gold earrings with blue-diamond pavé petals and white center diamonds",
    lede: "A matching pair of white-gold floral stud earrings defined by polished spiral petals set with deep blue-diamond micro-pavé. A round white center diamond brightens each bloom in an evenly spaced prong setting.",
    cta: "Start Your Order",
    badges: [ "Women's Earrings", "Blue Diamond Bloom", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Pricing", "Start Your Order", "Financing Available" ],
    fields: [ [ "Metal", [ [ "14K White Gold", 2450 ], [ "18K White Gold", 3200 ] ] ], [ "Collection", [ "Custom Jewelry & Collections" ] ], [ "Jewelry Type", [ "Women's Stud Earrings" ] ], [ "Visible Design", [ "White-gold spiral petals, blue-diamond micro-pavé, round white center diamonds, and post backs" ] ], [ "Production", [ "Made to Order" ] ], [ "Customization", [ "Confirm center-stone specifications, earring dimensions, backing, and final pavé details during consultation" ] ] ],
    notice: "Final metal, diamond specifications, dimensions, backing style, production details, and pricing are confirmed before the order begins."
} ], products = [ ...customCollectionProducts, ...donyaFloralCollectionProducts, ...ankletProducts, ...uploadedMensBandProducts, ...uploadedRingProducts, {
    id: "queen-aurelia-oval-marquise-ring",
    category: "Engagement Rings",
    name: "Queen Aurelia Oval Marquise Ring",
    price: 2600,
    estimate: 2600,
    image: "queen-aurelia-oval-marquise-ring-catalog.webp",
    alt: "Oval center diamond engagement ring with marquise side stones and carved band details",
    lede: "A regal oval center diamond engagement ring with marquise side stones set along a carved band, designed with a crown-like basket and elegant side detail for a princess or queen.",
    cta: "Message Us for Custom Queen Aurelia Design",
    fields: [ [ "Diamond Size", queenAureliaCarats ], [ "Center Stone Shape", [ "Oval", "Marquise" ] ], [ "Side Stone Shape", [ "Marquise side stones" ] ], [ "Band Detail", [ "Carved marquise-side band" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Ring Size", ringSizes ] ]
}, {
    id: "luna-solitaire",
    category: "Engagement Rings",
    name: "Radiant Cut Diamond Ring with Tapered Baguettes",
    price: 2200,
    estimate: 2200,
    image: "assets/engagement-portraits/luna-solitaire-catalog.webp",
    alt: "Radiant diamond engagement ring on hand",
    lede: "Select a diamond size, stone shape, diamond color, clarity, metal, and exact ring size. Your luxury engagement ring summary updates instantly.",
    cta: "Message Us for Custom Design / Custom Stone Size",
    fields: [ [ "Diamond Size", lunaCarats ], [ "Stone Shape", shapes ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Ring Size", ringSizes ] ]
}, {
    id: "wedding-band",
    category: "Wedding Bands",
    name: "Classic Plain Wedding Band",
    price: 1800,
    estimate: 1800,
    image: "gold-engagement-rings-catalog.webp",
    alt: "Gold wedding bands in a black jewelry box",
    lede: "Choose your band metal and exact ring size for a clean classic plain wedding band request.",
    cta: "Message Us for Custom Band Design",
    fields: [ [ "Metal", metals ], [ "Ring Size", ringSizes ] ]
}, {
    id: "mens-royal-filigree-princess-channel-wedding-band",
    category: "Wedding Bands",
    name: "Royal Filigree Princess Channel Men's Wedding Band",
    price: 2300,
    estimate: 2300,
    priceLabel: "Starting at $2,300 in 14K gold",
    image: "mens-royal-filigree-princess-channel-wedding-band-catalog.webp",
    alt: "Yellow gold men's wedding band with engraved filigree and princess channel diamonds",
    lede: "A made-to-order men's wedding band with royal filigree engraving, beaded borders, and lab-grown princess channel diamonds. Pricing starts at $2,300 in 14K gold and varies by ring size, metal, diamond weight, and modifications.",
    cta: "Message Us for Men's Wedding Band Quote",
    metalSurcharges: mensWeddingBandSurcharges,
    badges: [ "Men's Wedding Band", "Lab-Grown Diamonds", "14K Starting Price", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Request Custom Order", "Financing Available" ],
    notice: handcraftedNotice,
    fields: [ [ "Diamond Weight", mensWeddingBandDiamondWeights ], [ "Metal", mensWeddingBandMetals ], [ "Ring Size", ringSizes ], [ "Diamond Cut", [ "Princess cut channel diamonds" ] ], [ "Certification", [ "IGI certified lab-grown diamonds when available" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Modification Note", [ "Pricing varies depending on selected size and any modifications" ] ], [ "Production", [ "Made to Order" ] ] ]
}, {
    id: "mens-white-gold-asscher-channel-wedding-band",
    category: "Wedding Bands",
    name: "White Gold Asscher Channel Men's Wedding Band",
    price: 2800,
    estimate: 2800,
    priceLabel: "Starting at $2,800 in 14K gold",
    image: "mens-white-gold-asscher-channel-wedding-band-catalog.webp",
    alt: "White gold men's wedding band with Asscher channel diamonds and satin finish",
    lede: "A made-to-order men's white gold wedding band with satin-finish shoulders and lab-grown Asscher-style channel diamonds. Pricing starts at $2,800 in 14K gold and varies by size, metal, diamond weight, and modifications.",
    cta: "Message Us for Asscher Channel Band Quote",
    metalSurcharges: mensWeddingBandSurcharges,
    badges: [ "Men's Wedding Band", "Lab-Grown Diamonds", "Asscher Style", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Request Custom Order", "Financing Available" ],
    notice: handcraftedNotice,
    fields: [ [ "Diamond Weight", mensWeddingBandDiamondWeights ], [ "Metal", mensWeddingBandMetals ], [ "Ring Size", ringSizes ], [ "Diamond Cut", [ "Asscher style channel diamonds", "Emerald cut channel diamonds by request" ] ], [ "Certification", [ "IGI certified lab-grown diamonds when available" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Modification Note", [ "Pricing varies depending on selected size and any modifications" ] ], [ "Production", [ "Made to Order" ] ] ]
}, {
    id: "mens-pear-cut-filigree-diamond-wedding-band",
    category: "Wedding Bands",
    name: "Imperial Pear Cut Filigree Men's Wedding Band",
    price: 2800,
    estimate: 2800,
    priceLabel: "Starting at $2,800 in 14K gold",
    image: "mens-pear-cut-filigree-diamond-wedding-band-catalog.webp",
    alt: "Yellow gold men's filigree wedding band with pear cut diamond center",
    lede: "A made-to-order men's filigree wedding band with a pear-shaped IGI certified lab-grown center diamond. The diamond-size pricing follows the classic oval/marquise scaling and starts at $2,800 in 14K gold.",
    cta: "Message Us for Pear Cut Men's Band Quote",
    metalSurcharges: mensWeddingBandSurcharges,
    badges: [ "Men's Wedding Band", "IGI Certified", "Pear Shape", "Lab-Grown Diamond", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Request Custom Order", "Financing Available" ],
    notice: handcraftedNotice,
    fields: [ [ "Certified IGI Diamond Size", mensWeddingBandCertifiedCarats ], [ "Metal", mensWeddingBandMetals ], [ "Ring Size", ringSizes ], [ "Diamond Cut", [ "Pear shape" ] ], [ "Diamond Type", [ "Lab-Grown Diamond" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Modification Note", [ "Pricing varies depending on selected size and any modifications" ] ], [ "Production", [ "Made to Order" ] ] ]
}, {
    id: "mens-asscher-cut-filigree-diamond-wedding-band",
    category: "Wedding Bands",
    name: "Sovereign Asscher Cut Filigree Men's Wedding Band",
    price: 2800,
    estimate: 2800,
    priceLabel: "Starting at $2,800 in 14K gold",
    image: "mens-asscher-cut-filigree-diamond-wedding-band-catalog.webp",
    alt: "Yellow gold men's filigree wedding band with Asscher cut diamond center",
    lede: "A made-to-order men's filigree wedding band with an Asscher-cut IGI certified lab-grown center diamond. The diamond-size pricing follows the classic oval/marquise scaling and starts at $2,800 in 14K gold.",
    cta: "Message Us for Asscher Cut Men's Band Quote",
    metalSurcharges: mensWeddingBandSurcharges,
    badges: [ "Men's Wedding Band", "IGI Certified", "Asscher Cut", "Lab-Grown Diamond", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Request Custom Order", "Financing Available" ],
    notice: handcraftedNotice,
    fields: [ [ "Certified IGI Diamond Size", mensWeddingBandCertifiedCarats ], [ "Metal", mensWeddingBandMetals ], [ "Ring Size", ringSizes ], [ "Diamond Cut", [ "Asscher cut" ] ], [ "Diamond Type", [ "Lab-Grown Diamond" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Modification Note", [ "Pricing varies depending on selected size and any modifications" ] ], [ "Production", [ "Made to Order" ] ] ]
}, {
    id: "mens-engraved-satin-filigree-wedding-band",
    category: "Wedding Bands",
    name: "Regal Satin Filigree Men's Wedding Band",
    price: 2800,
    estimate: 2800,
    priceLabel: "Starting at $2,800 in 14K gold",
    image: "mens-engraved-satin-filigree-wedding-band-catalog.webp",
    alt: "Yellow gold men's wedding band with satin center and engraved filigree edges",
    lede: "A made-to-order men's wedding band with satin center texture, high-polish borders, and carved filigree detail. Pricing starts at $2,800 in 14K gold and varies by metal, ring size, width, and modifications.",
    cta: "Message Us for Satin Filigree Band Quote",
    metalSurcharges: mensWeddingBandSurcharges,
    badges: [ "Men's Wedding Band", "14K Starting Price", "Made to Order", "Customizable" ],
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Request Custom Order", "Financing Available" ],
    notice: handcraftedNotice,
    fields: [ [ "Band Build", [ [ "Standard filigree build", 2800 ], [ "Heavier custom build", 3950 ], [ "Wide custom build", 5650 ] ] ], [ "Metal", mensWeddingBandMetals ], [ "Ring Size", ringSizes ], [ "Finish", [ "Satin center", "High polish", "Custom finish" ] ], [ "Diamond Option", [ "No diamonds", "Add lab-grown diamonds by request" ] ], [ "Modification Note", [ "Pricing varies depending on selected size and any modifications" ] ], [ "Production", [ "Made to Order" ] ] ]
}, {
    id: "mens-round-diamond-filigree-wedding-band",
    category: "Wedding Bands",
    name: "Round Diamond Filigree Men's Wedding Band",
    price: 2800,
    estimate: 2800,
    priceLabel: "Starting at $2,800 in 14K gold",
    image: "mens-round-diamond-filigree-wedding-band-catalog.webp",
    alt: "Yellow gold men's wedding band with round diamonds and engraved filigree detail",
    lede: "A made-to-order men's wedding band with engraved filigree work, beaded borders, and lab-grown round diamonds. Pricing starts at $2,800 in 14K gold and varies by selected size, diamond weight, metal, and modifications.",
    cta: "Message Us for Round Diamond Men's Band Quote",
    metalSurcharges: mensWeddingBandSurcharges,
    badges: [ "Men's Wedding Band", "Lab-Grown Diamonds", "Round Diamonds", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Request Custom Order", "Financing Available" ],
    notice: handcraftedNotice,
    fields: [ [ "Diamond Weight", mensWeddingBandDiamondWeights ], [ "Metal", mensWeddingBandMetals ], [ "Ring Size", ringSizes ], [ "Diamond Cut", [ "Round" ] ], [ "Certification", [ "IGI certified lab-grown diamonds when available" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Modification Note", [ "Pricing varies depending on selected size and any modifications" ] ], [ "Production", [ "Made to Order" ] ] ]
}, {
    id: "ready-engagement-ring-4662",
    category: "Engagement Rings",
    name: "Classic Oval Engagement Ring",
    price: 1600,
    estimate: 1600,
    image: "assets/engagement-portraits/ready-engagement-ring-4662-catalog.webp",
    alt: "Ready-made diamond engagement ring",
    lede: "Select a diamond size, oval stone shape, diamond color, clarity, metal, and exact ring size. Your luxury engagement ring summary updates instantly.",
    cta: "Message Us for Custom Design / Custom Stone Size",
    fields: [ [ "Diamond Size", ovalCarats ], [ "Stone Shape", [ "Oval" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Ring Size", ringSizes ] ]
}, {
    id: "classic-marquise-engagement-ring",
    category: "Engagement Rings",
    name: "Classic Marquise Engagement Ring",
    price: 1600,
    estimate: 1600,
    image: "assets/engagement-portraits/classic-marquise-engagement-ring-catalog.webp",
    alt: "Classic marquise diamond engagement ring in jewelry box",
    lede: "Select a diamond size, marquise stone shape, diamond color, clarity, metal, and exact ring size. Your luxury engagement ring summary updates instantly.",
    cta: "Message Us for Custom Design / Custom Stone Size",
    fields: [ [ "Diamond Size", ovalCarats ], [ "Stone Shape", [ "Marquise" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Ring Size", ringSizes ] ]
}, {
    id: "gold-halo-engagement-ring",
    category: "Engagement Rings",
    name: "Eternal Marquise Halo Ring",
    price: 1900,
    estimate: 1900,
    image: "assets/engagement-portraits/gold-halo-engagement-ring-catalog.webp",
    alt: "Gold diamond halo engagement ring with diamond band",
    lede: "Select a diamond size, stone shape, diamond color, clarity, metal, and exact ring size. Your luxury engagement ring summary updates instantly.",
    cta: "Message Us for Custom Design / Custom Stone Size",
    fields: [ [ "Diamond Size", baseCarats ], [ "Stone Shape", [ "Marquise", "Oval", "Round" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Ring Size", ringSizes ] ]
}, {
    id: "pink-oval-engagement-ring",
    category: "Engagement Rings",
    name: "Monarch Pink™ Diamond Ring",
    price: 1950,
    estimate: 1950,
    image: "assets/engagement-portraits/pink-oval-engagement-ring-catalog.webp",
    alt: "Pink oval center stone engagement ring in black jewelry box",
    lede: "Select a diamond size, oval stone shape, diamond color, clarity, metal, and exact ring size. Your luxury engagement ring summary updates instantly.",
    cta: "Message Us for Custom Design / Custom Stone Size",
    fields: [ [ "Diamond Size", monarchRingCarats ], [ "Stone Shape", [ "Oval" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Ring Size", ringSizes ] ]
}, {
    id: "yellow-oval-diamond-ring",
    category: "Engagement Rings",
    name: "Monarch Canary Oval Ring",
    price: 1950,
    estimate: 1950,
    image: "assets/engagement-portraits/yellow-oval-diamond-ring-catalog.webp",
    alt: "Yellow oval diamond engagement ring with pave diamond band",
    lede: "Select a diamond size, oval stone shape, diamond color, clarity, metal, and exact ring size. Your luxury engagement ring summary updates instantly.",
    cta: "Message Us for Custom Design / Custom Stone Size",
    fields: [ [ "Diamond Size", monarchRingCarats ], [ "Stone Shape", [ "Oval" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Ring Size", ringSizes ] ]
}, {
    id: "radiant-solitaire-engagement-ring",
    category: "Engagement Rings",
    name: "The Classic Radiant Ring",
    price: 2200,
    estimate: 2200,
    image: "assets/engagement-portraits/radiant-solitaire-engagement-ring-catalog.webp",
    alt: "Radiant cut diamond solitaire engagement ring on a gold band",
    lede: "Select a diamond size, radiant stone shape, diamond color, clarity, metal, and exact ring size. Your luxury engagement ring summary updates instantly.",
    cta: "Message Us for Custom Design / Custom Stone Size",
    fields: [ [ "Diamond Size", lunaCarats ], [ "Stone Shape", [ "Radiant" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Ring Size", ringSizes ] ]
}, {
    id: "emerald-accent-engagement-ring",
    category: "Engagement Rings",
    name: "Infinity Eclipse Ring",
    price: 1900,
    estimate: 1900,
    image: "emerald-accent-engagement-ring-catalog.webp",
    alt: "Round diamond engagement ring with green emerald accent stones",
    lede: "Select a diamond size, stone shape, diamond color, clarity, metal, and exact ring size. Your luxury engagement ring summary updates instantly.",
    cta: "Message Us for Custom Design / Custom Stone Size",
    fields: [ [ "Diamond Size", baseCarats ], [ "Stone Shape", [ "Round", "Oval", "Radiant" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Ring Size", ringSizes ] ]
}, {
    id: "imperial-bloom-engagement-ring",
    category: "Engagement Rings",
    name: "Imperial Bloom Engagement Ring",
    price: 1900,
    estimate: 1900,
    image: "assets/engagement-portraits/imperial-bloom-engagement-ring-catalog.webp",
    alt: "Oval diamond engagement ring with floral diamond accents on a gold band",
    lede: "Select a diamond size, oval stone shape, diamond color, clarity, metal, and exact ring size. Your luxury engagement ring summary updates instantly.",
    cta: "Message Us for Custom Design / Custom Stone Size",
    fields: [ [ "Diamond Size", baseCarats ], [ "Stone Shape", [ "Oval" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Ring Size", ringSizes ] ]
}, {
    id: "celeste-halo",
    category: "Women's Earrings",
    secondaryCategories: [ "Men's Earrings" ],
    name: "Princess Diamond Studs",
    price: 650,
    estimate: 650,
    image: "princess-diamond-earrings-catalog.webp",
    alt: "Princess cut diamond earrings held with a white glove",
    lede: "Select total diamond weight, diamond color, clarity, metal, and earring type for a premium earring quote.",
    cta: "Message Us for Custom Earrings",
    metalSurcharges: {
        "18K Yellow Gold": 325,
        "18K White Gold": 325,
        "18K Rose Gold": 325,
        Platinum: 600
    },
    fields: [ [ "Total Diamond Weight", earringCarats ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Type of Earring", [ "Stud" ] ] ]
}, {
    id: "round-diamond-studs",
    category: "Women's Earrings",
    secondaryCategories: [ "Men's Earrings" ],
    name: "Round Diamond Stud Earrings",
    price: 650,
    estimate: 650,
    image: "round-diamond-studs-catalog.webp",
    alt: "Round diamond stud earrings",
    lede: "Select total diamond weight, diamond color, clarity, metal, and stud setting for a custom round diamond earring quote.",
    cta: "Message Us for Custom Round Diamond Studs",
    metalSurcharges: {
        "18K Yellow Gold": 325,
        "18K White Gold": 325,
        "18K Rose Gold": 325,
        Platinum: 600
    },
    fields: [ [ "Total Diamond Weight", earringCarats ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Type of Earring", [ "Stud" ] ] ]
}, {
    id: "round-martini-diamond-studs",
    category: "Women's Earrings",
    secondaryCategories: [ "Men's Earrings" ],
    name: "Round Martini Set Diamond Studs",
    price: 650,
    estimate: 650,
    image: "round-martini-diamond-studs-catalog.webp",
    alt: "Round martini set diamond stud earrings",
    lede: "Select total diamond weight, diamond color, clarity, and metal for a custom round martini set diamond stud quote.",
    cta: "Message Us for Custom Martini Set Diamond Studs",
    metalSurcharges: {
        "18K Yellow Gold": 325,
        "18K White Gold": 325,
        "18K Rose Gold": 325,
        Platinum: 600
    },
    fields: [ [ "Total Diamond Weight", earringCarats ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Type of Earring", [ "Stud" ] ] ]
}, {
    id: "yellow-canary-diamond-studs",
    category: "Women's Earrings",
    name: "Yellow Canary Diamond Studs",
    price: 950,
    estimate: 950,
    priceLabel: "Starting at $950",
    image: "yellow-canary-diamond-studs-catalog.webp",
    alt: "Yellow canary diamond stud earrings",
    lede: "Select total diamond weight, diamond color, clarity, and metal for a custom round colored diamond stud quote.",
    cta: "Message Us for Custom Yellow Canary Diamond Studs",
    metalSurcharges: {
        "18K Yellow Gold": 325,
        "18K White Gold": 325,
        "18K Rose Gold": 325,
        Platinum: 600
    },
    fields: [ [ "Total Diamond Weight", earringCarats ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Type of Earring", [ "Stud" ] ] ]
}, {
    id: "pink-monarch-diamond-studs",
    category: "Women's Earrings",
    name: "Pink Monarch Diamond Studs",
    price: 950,
    estimate: 950,
    priceLabel: "Starting at $950",
    image: "pink-monarch-diamond-studs-catalog.webp",
    alt: "Pink monarch diamond stud earrings",
    lede: "Select total diamond weight, diamond color, clarity, and metal for a custom round colored diamond stud quote.",
    cta: "Message Us for Custom Pink Monarch Diamond Studs",
    metalSurcharges: {
        "18K Yellow Gold": 325,
        "18K White Gold": 325,
        "18K Rose Gold": 325,
        Platinum: 600
    },
    fields: [ [ "Total Diamond Weight", earringCarats ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Type of Earring", [ "Stud" ] ] ]
}, {
    id: "blue-monarch-diamond-studs",
    category: "Women's Earrings",
    name: "Blue Monarch Diamond Studs",
    price: 950,
    estimate: 950,
    priceLabel: "Starting at $950",
    image: "blue-monarch-diamond-studs-catalog.webp",
    alt: "Blue monarch diamond stud earrings",
    lede: "Select total diamond weight, diamond color, clarity, and metal for a custom round colored diamond stud quote.",
    cta: "Message Us for Custom Blue Monarch Diamond Studs",
    metalSurcharges: {
        "18K Yellow Gold": 325,
        "18K White Gold": 325,
        "18K Rose Gold": 325,
        Platinum: 600
    },
    fields: [ [ "Total Diamond Weight", earringCarats ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Type of Earring", [ "Stud" ] ] ]
}, ...premiumStudProducts, {
    id: "marquise-arc",
    category: "Necklaces",
    name: "Red Ruby Diamond Halo Necklace",
    price: 1250,
    estimate: 1250,
    image: "red-diamond-necklace-catalog.webp",
    alt: "Red ruby diamond halo necklace pendant on a jewelry glove",
    lede: "One-size ruby diamond halo necklace with a 7-carat ruby, approximately 1 carat of diamonds around the halo and bail, and a 14K chain included.",
    cta: "Message Us for Custom Necklace Design",
    metalSurcharges: {
        "18K Yellow Gold": 375,
        "18K White Gold": 375,
        "18K Rose Gold": 375,
        Platinum: 600
    },
    fields: [ [ "Metal", [ "14K Yellow Gold", "14K White Gold", "14K Rose Gold", "18K Yellow Gold", "18K White Gold", "18K Rose Gold", "Platinum" ] ], [ "Ruby Size", [ "7-carat ruby" ] ], [ "Diamond Halo", [ "Approx. 1 carat of diamonds in halo and bail" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Necklace Style", [ "Ruby diamond halo pendant necklace" ] ], [ "Chain Included", [ "14K chain included" ] ] ]
}, {
    id: "silver-cross-chain",
    category: "Chains",
    name: "Silver Cross + Chain",
    price: 925,
    estimate: 925,
    image: "silver-cross-chain-catalog.webp",
    alt: "Silver cross pendant and chain with blue stones",
    lede: "Choose chain size, stone type, diamond color, clarity, and chain style for this Silver Cross + Chain request.",
    cta: "Message Us for Custom Chain Design",
    extraCta: "Contact and Make a Special Request",
    fields: [ [ "Chain Size", [ "18 in", "20 in", "22 in", "24 in", "26 in", "30 in" ] ], [ "Metal", [ "Silver" ] ], [ "Stone Type", [ "Emerald", "Ruby", "Sapphire", "Diamond", "Aquamarine", "Tourmaline", "Topaz", "Amethyst", "Peridot" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Chain Style", [ "Rope", "Cuban", "Tennis", "Box", "Figaro", "Mooncut", "Franco" ] ] ]
}, {
    id: "thirty-pointer-diamond-cross",
    category: "Pendants / Charms",
    name: "30-Pointer Diamond Cross",
    price: 1375,
    estimate: 1375,
    image: "thirty-pointer-diamond-cross-catalog.webp",
    alt: "Diamond cross pendant charm",
    lede: "Made to order diamond cross pendant with 11 stones, all 30-pointers, an iced-out bail, approximately 4.87 grams of gold, and approximately 2.3 carats of VVS diamonds.",
    cta: "Message Us for Custom Pendant / Charm Design",
    metalSurcharges: {
        "18K Yellow Gold": 375,
        "18K White Gold": 375,
        "18K Rose Gold": 375,
        Platinum: 625,
        Silver: 0
    },
    fields: [ [ "Diamond Size", [ [ "30 pointers", 1375 ] ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", pendantMetals ], [ "Pendant Style", [ "Iced-Out Bail Cross" ] ], [ "Production", [ "Made to Order" ] ] ]
}, {
    id: "ever-band",
    category: "Bracelets",
    name: "Build Your Own Diamond Tennis Bracelet",
    price: 1499,
    estimate: 1499,
    image: "diamond-bracelet-catalog.webp",
    alt: "Diamond tennis bracelet displayed on a white glove",
    lede: "Build a custom lab-grown diamond tennis bracelet by selecting pointer size, bracelet length, metal type, gold color, diamond type, and tennis bracelet style.",
    cta: "Message Us for Custom Bracelet Design",
    badges: [ "Customizable", "Made to Order", "Financing Available", "Lab Diamonds" ],
    buttons: [ "Add to Cart", "Build Your Bracelet", "Request Custom Quote", "Financing Available" ],
    fields: [ [ "Diamond Size", tennisBraceletPointers ], [ "Bracelet Size", [ "6.5 inches", "7 inches", "7.5 inches", "8 inches", "Custom Size - Message Request" ] ], [ "Metal", braceletMetals ], [ "Diamond Type", [ "Lab Diamonds", "Natural Diamonds by request" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Bracelet Style", [ "Tennis" ] ] ]
}, {
    id: "lab-diamond-tennis-bracelet-8-1ct",
    category: "Bracelets",
    name: "8.1 CT Lab Diamond Tennis Bracelet",
    price: 3400,
    estimate: 3400,
    priceLabel: "Starting at $3,400 in 14K gold",
    image: "diamond-bracelet-catalog.webp",
    alt: "Lab-grown diamond tennis bracelet",
    lede: "Build a 7-inch lab-grown diamond tennis bracelet in 14K gold with approximately 8.1 carats, 18-pointer diamonds, and approximately 11 grams of gold. Gold grams and final pricing may vary depending on selected gold, exact length, and customization.",
    cta: "Build Your Diamond Tennis Bracelet",
    metalSurcharges: {
        "18K Yellow Gold": 550,
        "18K White Gold": 550,
        "18K Rose Gold": 550
    },
    badges: [ "Lab Diamonds", "14K Gold", "Made to Order", "Financing Available" ],
    buttons: [ "Add to Cart", "Build Your Bracelet", "Request Custom Quote", "Financing Available" ],
    fields: [ [ "Diamond Size", [ [ "18 pointers / approx. 8.1 carats", 3400 ], [ "10 pointers / custom quote", 2600 ], [ "15 pointers / custom quote", 3100 ], [ "20 pointers / custom quote", 3900 ], [ "25 pointers / custom quote", 4700 ] ] ], [ "Bracelet Length", [ "7 inches", "6.5 inches", "7.5 inches", "8 inches", "Custom size" ] ], [ "Estimated Gold Weight", [ "Approx. 11 grams", "12 grams", "13 grams", "Custom gram weight" ] ], [ "Metal", braceletGoldMetals ], [ "Diamond Type", [ "Lab-grown diamonds" ] ], [ "Diamond Quality", [ "VVS", "VS" ] ], [ "Specification Note", [ "Gold grams may increase and pricing may vary depending on selected gold, exact length, and customization." ] ] ]
}, {
    id: "celeste-bezel-diamond-station-bracelet",
    category: "Bracelets",
    name: "Celeste Bezel Diamond Station Bracelet",
    price: 965,
    estimate: 965,
    priceLabel: "Starting at $965 in 14K gold",
    image: "bracelet-01-catalog.webp",
    alt: "Gold bezel-set lab diamond station bracelet on a black background",
    lede: "Made-to-order 14K lab-grown diamond station bracelet with five bezel-set diamond stations and an estimated 0.35 to 0.50 CTW, depending on final size and customization. Platinum is available by custom quote.",
    cta: "Request Celeste Bracelet Quote",
    badges: [ "Bracelets", "Lab Diamonds", "14K Gold", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", [ [ "14K Yellow Gold", 965 ], [ "14K White Gold", 965 ], [ "14K Rose Gold", 965 ], [ "18K Yellow Gold", 1300 ], [ "18K White Gold", 1300 ], [ "18K Rose Gold", 1300 ] ] ], [ "Bracelet Length", [ "6.5 inches", "7 inches", "7.5 inches", "8 inches", "Custom Size - Message Request" ] ], [ "Diamond Type", [ "Lab-Grown Diamond" ] ], [ "Estimated Diamond Weight", [ "Approx. 0.35 to 0.50 CTW" ] ], [ "Platinum Option", [ "Available by custom quote" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "lumiere-pearl-paperclip-bracelet",
    category: "Bracelets",
    name: "Lumiere Pearl Paperclip Bracelet",
    price: 1100,
    estimate: 1100,
    priceLabel: "Starting at $1,100 in 14K gold",
    image: "bracelet-04-catalog.webp",
    alt: "Gold paperclip bracelet with pearl stations on a black satin background",
    lede: "Made-to-order pearl paperclip bracelet in 14K gold with luminous pearl stations and adjustable chain detail. Available in 14K or 18K gold only.",
    cta: "Request Pearl Bracelet Quote",
    badges: [ "Bracelets", "Pearls", "14K Gold", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", [ [ "14K Yellow Gold", 1100 ], [ "14K White Gold", 1100 ], [ "14K Rose Gold", 1100 ], [ "18K Yellow Gold", 1500 ], [ "18K White Gold", 1500 ], [ "18K Rose Gold", 1500 ] ] ], [ "Bracelet Length", [ "6.5 inches", "7 inches", "7.5 inches", "8 inches", "Custom Size - Message Request" ] ], [ "Pearl Detail", [ "Pearl stations" ] ], [ "Production", [ "Made to Order" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "fleur-diamond-cluster-station-bracelet",
    category: "Bracelets",
    name: "Fleur Diamond Cluster Station Bracelet",
    price: 1e3,
    estimate: 1e3,
    priceLabel: "Starting at $1,000 in 14K gold",
    image: "bracelet-05-catalog.webp",
    alt: "Gold lab diamond flower cluster station bracelet on black satin",
    lede: "Made-to-order 14K lab-grown diamond cluster station bracelet with floral diamond stations and an estimated 0.55 to 0.75 CTW, depending on bracelet length and final stone layout. Platinum is available by custom quote.",
    cta: "Request Fleur Bracelet Quote",
    badges: [ "Bracelets", "Lab Diamonds", "Cluster Detail", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", [ [ "14K Yellow Gold", 1e3 ], [ "14K White Gold", 1e3 ], [ "14K Rose Gold", 1e3 ], [ "18K Yellow Gold", 1350 ], [ "18K White Gold", 1350 ], [ "18K Rose Gold", 1350 ] ] ], [ "Bracelet Length", [ "6.5 inches", "7 inches", "7.5 inches", "8 inches", "Custom Size - Message Request" ] ], [ "Diamond Type", [ "Lab-Grown Diamond" ] ], [ "Estimated Diamond Weight", [ "Approx. 0.55 to 0.75 CTW" ] ], [ "Platinum Option", [ "Available by custom quote" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "aurora-multi-gemstone-paperclip-bracelet",
    category: "Bracelets",
    name: "Aurora Multi-Gemstone Paperclip Bracelet",
    price: 1200,
    estimate: 1200,
    priceLabel: "Starting at $1,200 in 14K gold",
    image: "bracelet-06-catalog.webp",
    alt: "Gold paperclip bracelet with blue topaz pink tourmaline and green peridot style stones",
    lede: "Made-to-order multi-gemstone paperclip bracelet with blue topaz, peridot, pink tourmaline-style, and teal gemstone stations. Final gemstone mix and specs are confirmed before production.",
    cta: "Request Aurora Gemstone Bracelet Quote",
    badges: [ "Bracelets", "Gemstones", "14K Gold", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", [ [ "14K Yellow Gold", 1200 ], [ "14K White Gold", 1200 ], [ "14K Rose Gold", 1200 ], [ "18K Yellow Gold", 1600 ], [ "18K White Gold", 1600 ], [ "18K Rose Gold", 1600 ] ] ], [ "Bracelet Length", [ "6.5 inches", "7 inches", "7.5 inches", "8 inches", "Custom Size - Message Request" ] ], [ "Gemstone Mix", [ "Blue topaz, peridot, pink tourmaline-style, and teal gemstones" ] ], [ "Production", [ "Made to Order" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "solene-diamond-paperclip-station-bracelet",
    category: "Bracelets",
    name: "Solene Diamond Paperclip Station Bracelet",
    price: 1025,
    estimate: 1025,
    priceLabel: "Starting at $1,025 in 14K gold",
    image: "bracelet-08-catalog.webp",
    alt: "Gold paperclip bracelet with bezel-set lab diamond stations",
    lede: "Made-to-order 14K lab-grown diamond paperclip bracelet with bezel-set diamond stations and an estimated 0.40 to 0.60 CTW, depending on final size and stone layout. Platinum is available by custom quote.",
    cta: "Request Solene Bracelet Quote",
    badges: [ "Bracelets", "Lab Diamonds", "Paperclip Link", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", [ [ "14K Yellow Gold", 1025 ], [ "14K White Gold", 1025 ], [ "14K Rose Gold", 1025 ], [ "18K Yellow Gold", 1475 ], [ "18K White Gold", 1475 ], [ "18K Rose Gold", 1475 ] ] ], [ "Bracelet Length", [ "6.5 inches", "7 inches", "7.5 inches", "8 inches", "Custom Size - Message Request" ] ], [ "Diamond Type", [ "Lab-Grown Diamond" ] ], [ "Estimated Diamond Weight", [ "Approx. 0.40 to 0.60 CTW" ] ], [ "Platinum Option", [ "Available by custom quote" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "triple-row-diamond-tennis-bracelet",
    category: "Chains",
    name: "30-Pointer Diamond Tennis Chain",
    price: 8200,
    estimate: 8200,
    image: "triple-row-diamond-tennis-bracelet-catalog.webp",
    alt: "30 pointer diamond tennis chain on white tissue",
    lede: "A 22-inch 30-pointer diamond tennis chain with approximately 126 stones. At 0.30 carats per stone, the approximate total diamond weight is 37.8 carats.",
    cta: "Message Us for 30-Pointer Tennis Chain Quote",
    tennisChain: {
        pointer: "30pt"
    },
    badges: [ "Customizable", "Made to Order", "Financing Available" ],
    buttons: [ "Add to Cart", "Build Your Chain", "Request Custom Quote", "Financing Available" ],
    fields: [ [ "Diamond Size", [ "30pt" ] ], [ "Chain Length", [ "16 inch", "18 inch", "20 inch", "22 inch", "24 inch" ] ], [ "Metal", metals ], [ "Diamond Type", [ "Lab Diamonds", "Natural Diamonds by request" ] ], [ "Diamond Quality", [ "VVS", "VS" ] ], [ "Clasp Style", [ "Box clasp", "Hidden clasp", "Custom clasp request" ] ], [ "Chain Style", [ "Tennis chain" ] ], [ "Production", [ "Made to Order" ] ] ]
}, {
    id: "ten-pointer-diamond-tennis-chain",
    category: "Chains",
    name: "10-Pointer Diamond Tennis Chain",
    price: 3600,
    estimate: 3600,
    image: "triple-row-diamond-tennis-bracelet-catalog.webp",
    alt: "10 pointer diamond tennis chain",
    lede: "Build a 10-pointer diamond tennis chain with your selected length, metal, diamond type, and clasp style.",
    cta: "Build Your Chain",
    tennisChain: {
        pointer: "10pt"
    },
    badges: [ "Customizable", "Made to Order", "Financing Available" ],
    buttons: [ "Add to Cart", "Build Your Chain", "Request Custom Quote", "Financing Available" ],
    fields: [ [ "Diamond Size", [ "10pt" ] ], [ "Chain Length", [ "16 inch", "18 inch", "20 inch", "22 inch", "24 inch" ] ], [ "Metal", metals ], [ "Diamond Type", [ "Lab Diamonds", "Natural Diamonds by request" ] ], [ "Diamond Quality", [ "VVS", "VS" ] ], [ "Clasp Style", [ "Box clasp", "Hidden clasp", "Custom clasp request" ] ] ]
}, {
    id: "build-your-own-diamond-tennis-chain",
    category: "Chains",
    name: "Build Your Own Diamond Tennis Chain",
    price: 3600,
    estimate: 3600,
    image: "triple-row-diamond-tennis-bracelet-catalog.webp",
    alt: "Build your own diamond tennis chain",
    lede: "Build a custom diamond tennis chain by selecting diamond pointer size, chain length, metal type, gold color, diamond type, and clasp style.",
    cta: "Build Your Chain",
    tennisChain: {
        pointer: "10pt"
    },
    badges: [ "Customizable", "Made to Order", "Financing Available" ],
    buttons: [ "Add to Cart", "Build Your Chain", "Request Custom Quote", "Financing Available" ],
    fields: [ [ "Diamond Size", [ "10pt", "15pt", "20pt", "25pt", "30pt" ] ], [ "Chain Length", [ "16 inch", "18 inch", "20 inch", "22 inch", "24 inch" ] ], [ "Metal", metals ], [ "Diamond Type", [ "Lab Diamonds", "Natural Diamonds by request" ] ], [ "Diamond Quality", [ "VVS", "VS" ] ], [ "Clasp Style", [ "Box clasp", "Hidden clasp", "Custom clasp request" ] ] ]
}, {
    id: "fifteen-pointer-diamond-tennis-chain",
    category: "Chains",
    name: "15-Pointer Diamond Tennis Chain",
    price: 5200,
    estimate: 5200,
    image: "triple-row-diamond-tennis-bracelet-catalog.webp",
    alt: "15 pointer diamond tennis chain",
    lede: "Build a 15-pointer diamond tennis chain with your selected length, metal, diamond type, and clasp style.",
    cta: "Build Your Chain",
    tennisChain: {
        pointer: "15pt"
    },
    badges: [ "Customizable", "Made to Order", "Financing Available" ],
    buttons: [ "Add to Cart", "Build Your Chain", "Request Custom Quote", "Financing Available" ],
    fields: [ [ "Diamond Size", [ "15pt" ] ], [ "Chain Length", [ "16 inch", "18 inch", "20 inch", "22 inch", "24 inch" ] ], [ "Metal", metals ], [ "Diamond Type", [ "Lab Diamonds", "Natural Diamonds by request" ] ], [ "Diamond Quality", [ "VVS", "VS" ] ], [ "Clasp Style", [ "Box clasp", "Hidden clasp", "Custom clasp request" ] ] ]
}, {
    id: "twenty-pointer-diamond-tennis-chain",
    category: "Chains",
    name: "20-Pointer Diamond Tennis Chain",
    price: 6600,
    estimate: 6600,
    image: "triple-row-diamond-tennis-bracelet-catalog.webp",
    alt: "20 pointer diamond tennis chain",
    lede: "Build a 20-pointer diamond tennis chain with your selected length, metal, diamond type, and clasp style.",
    cta: "Build Your Chain",
    tennisChain: {
        pointer: "20pt"
    },
    badges: [ "Customizable", "Made to Order", "Financing Available" ],
    buttons: [ "Add to Cart", "Build Your Chain", "Request Custom Quote", "Financing Available" ],
    fields: [ [ "Diamond Size", [ "20pt" ] ], [ "Chain Length", [ "16 inch", "18 inch", "20 inch", "22 inch", "24 inch" ] ], [ "Metal", metals ], [ "Diamond Type", [ "Lab Diamonds", "Natural Diamonds by request" ] ], [ "Diamond Quality", [ "VVS", "VS" ] ], [ "Clasp Style", [ "Box clasp", "Hidden clasp", "Custom clasp request" ] ] ]
}, {
    id: "twenty-five-pointer-diamond-tennis-chain",
    category: "Chains",
    name: "25-Pointer Diamond Tennis Chain",
    price: 7800,
    estimate: 7800,
    image: "triple-row-diamond-tennis-bracelet-catalog.webp",
    alt: "25 pointer diamond tennis chain",
    lede: "Build a 25-pointer diamond tennis chain with your selected length, metal, diamond type, and clasp style.",
    cta: "Build Your Chain",
    tennisChain: {
        pointer: "25pt"
    },
    badges: [ "Customizable", "Made to Order", "Financing Available" ],
    buttons: [ "Add to Cart", "Build Your Chain", "Request Custom Quote", "Financing Available" ],
    fields: [ [ "Diamond Size", [ "25pt" ] ], [ "Chain Length", [ "16 inch", "18 inch", "20 inch", "22 inch", "24 inch" ] ], [ "Metal", metals ], [ "Diamond Type", [ "Lab Diamonds", "Natural Diamonds by request" ] ], [ "Diamond Quality", [ "VVS", "VS" ] ], [ "Clasp Style", [ "Box clasp", "Hidden clasp", "Custom clasp request" ] ] ]
}, {
    id: "yellow-gold-diamond-cuban-link-ring",
    category: "Men's Rings",
    name: "Yellow Gold Diamond Cuban Link Ring",
    price: 2800,
    estimate: 2800,
    image: "yellow-gold-diamond-cuban-link-ring-catalog.webp",
    alt: "Yellow gold diamond Cuban link ring in black jewelry box",
    lede: "A bold Miami Cuban link ring with diamond-set links, built as a custom statement ring in your selected metal, width, diamond weight, and ring size.",
    cta: "Message Us for Cuban Link Ring Quote",
    metalSurcharges: {
        "18K Yellow Gold": 425,
        "18K White Gold": 425,
        "18K Rose Gold": 425,
        Platinum: 850,
        Silver: -1700
    },
    fields: [ [ "Diamond Weight", [ [ "6mm / approx. 1.50 ctw", 2800 ], [ "8mm / approx. 2.50 ctw", 3950 ], [ "10mm / approx. 4.00 ctw", 5650 ], [ "12mm / approx. 5.50 ctw", 7250 ], [ "14mm / approx. 7.00 ctw", 9250 ] ] ], [ "Metal", [ "14K Yellow Gold", "14K White Gold", "14K Rose Gold", "18K Yellow Gold", "18K White Gold", "18K Rose Gold", "Platinum", "Silver" ] ], [ "Ring Size", ringSizes ], [ "Diamond Cut", [ "Round" ] ], [ "Diamond Quality", [ "VVS", "VS" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Setting", [ "Prong", "Micro pave", "Two row pave" ] ], [ "Gram Weight Estimate", [ "Light ring build", "Medium ring build", "Heavy ring build", "Request exact gram quote" ] ], [ "Production Time", [ "Made to Order - 10 to 15 business days" ] ] ]
}, {
    id: "white-gold-diamond-cuban-link-bracelet",
    category: "Men's Rings",
    name: "White Gold Diamond Cuban Link Ring",
    price: 2800,
    estimate: 2800,
    image: "white-gold-diamond-cuban-link-bracelet-catalog.webp",
    alt: "White gold diamond Cuban link ring on black background",
    lede: "A white gold Miami Cuban link ring with diamond-set link faces, made to order by ring size, metal, diamond weight, and setting style.",
    cta: "Message Us for Diamond Cuban Ring Quote",
    metalSurcharges: {
        "18K Yellow Gold": 425,
        "18K White Gold": 425,
        "18K Rose Gold": 425,
        Platinum: 850,
        Silver: -1700
    },
    fields: [ [ "Diamond Weight", [ [ "6mm / approx. 1.50 ctw", 2800 ], [ "8mm / approx. 2.50 ctw", 3950 ], [ "10mm / approx. 4.00 ctw", 5650 ], [ "12mm / approx. 5.50 ctw", 7250 ], [ "14mm / approx. 7.00 ctw", 9250 ] ] ], [ "Metal", [ "14K White Gold", "14K Yellow Gold", "14K Rose Gold", "18K White Gold", "18K Yellow Gold", "18K Rose Gold", "Platinum", "Silver" ] ], [ "Ring Size", ringSizes ], [ "Diamond Cut", [ "Round" ] ], [ "Diamond Quality", [ "VVS", "VS" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Setting", [ "Prong", "Micro pave", "Two row pave" ] ], [ "Gram Weight Estimate", [ "Light ring build", "Medium ring build", "Heavy ring build", "Request exact gram quote" ] ], [ "Production Time", [ "Made to Order - 10 to 15 business days" ] ] ]
}, {
    id: "gemstone-leaf-wedding-band-set",
    category: "Women's Rings",
    name: "Royal Flora Ruby & Sapphire Diamond Ring",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Request Pricing",
    image: "gemstone-leaf-wedding-band-set-catalog.webp",
    alt: "Gold floral filigree rings with ruby and sapphire accents",
    lede: "A filigree floral design ring with diamond accents and your choice of ruby, sapphire, or emerald gemstones. No carat-size selection is needed for this design.",
    cta: "Message Us for Floral Gemstone Ring Quote",
    fields: [ [ "Metal", pendantMetals ], [ "Ring Size", ringSizes ], [ "Center Gemstone", [ "Ruby", "Sapphire", "Emerald" ] ], [ "Diamond Quality", [ "VVS", "VS" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Ring Style", [ "Filigree floral design" ] ], [ "Production", [ "Made to Order" ] ] ]
}, {
    id: "yellow-gold-diamond-cuban-link-bracelet",
    category: "Men's Rings",
    name: "Yellow Gold Diamond Cuban Link Ring",
    price: 2800,
    estimate: 2800,
    image: "yellow-gold-diamond-cuban-link-bracelet-catalog.webp",
    alt: "Yellow gold diamond Cuban link ring on black background",
    lede: "A yellow gold Miami Cuban link ring with diamond-set link faces, made to order by ring size, metal, diamond weight, and setting style.",
    cta: "Message Us for Diamond Cuban Ring Quote",
    metalSurcharges: {
        "18K Yellow Gold": 425,
        "18K White Gold": 425,
        "18K Rose Gold": 425,
        Platinum: 850
    },
    fields: [ [ "Diamond Weight", [ [ "6mm / approx. 1.50 ctw", 2800 ], [ "8mm / approx. 2.50 ctw", 3950 ], [ "10mm / approx. 4.00 ctw", 5650 ], [ "12mm / approx. 5.50 ctw", 7250 ], [ "14mm / approx. 7.00 ctw", 9250 ] ] ], [ "Metal", [ "14K Yellow Gold", "14K White Gold", "14K Rose Gold", "18K Yellow Gold", "18K White Gold", "18K Rose Gold", "Platinum" ] ], [ "Ring Size", ringSizes ], [ "Diamond Cut", [ "Round" ] ], [ "Diamond Quality", [ "VVS", "VS" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Setting", [ "Prong", "Micro pave", "Two row pave" ] ], [ "Gram Weight Estimate", [ "Light ring build", "Medium ring build", "Heavy ring build", "Request exact gram quote" ] ], [ "Production Time", [ "Made to Order - 10 to 15 business days" ] ] ]
}, {
    id: "custom-09-diamond-number-pendant",
    category: "Custom Jewelry",
    name: "Custom 09 Diamond Number Pendant",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Request Pricing",
    image: "custom-09-diamond-number-pendant-catalog.webp",
    alt: "Custom 09 number pendant CAD render with diamond pave and yellow gold border",
    lede: "A custom 09 number pendant CAD design with full diamond pave, raised borders, and an iced bail. Built as a one-on-one custom pendant request.",
    cta: "Message Us for Custom Number Pendant",
    fields: [ [ "Metal", pendantMetals ], [ "Number / Letters", [ "09", "Custom number", "Custom initials", "Custom name" ] ], [ "Diamond Quality", [ "VVS", "VS" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Finish", [ "Yellow gold border", "White gold border", "Rose gold border", "Two-tone" ] ], [ "Pendant Size", [ "Small", "Medium", "Large", "Custom size" ] ], [ "Production", [ "Custom CAD design" ] ] ]
}, {
    id: "custom-st-diamond-initial-pendant-front",
    category: "Custom Jewelry",
    name: "Custom ST Diamond Initial Pendant",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Request Pricing",
    image: "custom-st-diamond-initial-pendant-front-catalog.webp",
    alt: "Custom ST initial pendant CAD front render with diamond pave",
    lede: "A custom ST initial pendant CAD design with diamond pave lettering, polished gold borders, and a matching diamond bail.",
    cta: "Message Us for Custom Initial Pendant",
    fields: [ [ "Metal", pendantMetals ], [ "Initials", [ "ST", "Custom two-letter initials", "Custom name" ] ], [ "Diamond Quality", [ "VVS", "VS" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Finish", [ "Yellow gold", "White gold", "Rose gold", "Two-tone" ] ], [ "Pendant Size", [ "Small", "Medium", "Large", "Custom size" ] ], [ "Production", [ "Custom CAD design" ] ] ]
}, {
    id: "custom-st-diamond-initial-pendant-angle",
    category: "Custom Jewelry",
    name: "Custom ST Diamond Initial Pendant Angle Render",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Request Pricing",
    image: "custom-st-diamond-initial-pendant-angle-catalog.webp",
    alt: "Angled CAD render of custom ST diamond initial pendant",
    lede: "An angled CAD preview of the ST custom initial pendant showing depth, stone layout, bail placement, and raised gold structure.",
    cta: "Message Us for Custom CAD Pendant",
    fields: [ [ "Metal", pendantMetals ], [ "Initials", [ "ST", "Custom two-letter initials", "Custom name" ] ], [ "Diamond Quality", [ "VVS", "VS" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Finish", [ "Yellow gold", "White gold", "Rose gold", "Two-tone" ] ], [ "Pendant Size", [ "Small", "Medium", "Large", "Custom size" ] ], [ "Production", [ "Custom CAD design" ] ] ]
}, {
    id: "custom-j-diamond-initial-pendant-render",
    category: "Custom Jewelry",
    name: "Custom J Diamond Initial Pendant",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Request Pricing",
    image: "custom-j-diamond-initial-pendant-render-catalog.webp",
    alt: "Custom J initial pendant CAD render with full diamond pave",
    lede: "A custom J initial pendant CAD render with full diamond pave, rounded letter shaping, and a diamond bail.",
    cta: "Message Us for Custom Initial Pendant",
    fields: [ [ "Metal", pendantMetals ], [ "Initial", [ "J", "Custom single initial", "Custom initials", "Custom name" ] ], [ "Diamond Quality", [ "VVS", "VS" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Finish", [ "Yellow gold", "White gold", "Rose gold", "Two-tone" ] ], [ "Pendant Size", [ "Small", "Medium", "Large", "Custom size" ] ], [ "Production", [ "Custom CAD design" ] ] ]
}, {
    id: "gorilla-face-gold-pendant",
    category: "Pendants / Charms",
    name: "Roaring Gorilla Face Gold Pendant",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Request Pricing",
    image: "gorilla-face-gold-pendant-catalog.webp",
    alt: "Gold gorilla face pendant with open mouth detail",
    lede: "A made-to-order heavy gold gorilla face pendant with bold sculpted detail. Approximate weight is 45 to 50 grams, with final weight depending on selected size and customization.",
    cta: "Message Us for Gorilla Pendant Quote",
    badges: [ "Made to Order", "Custom Pendant", "Heavy Gold Pendant" ],
    buttons: [ "Request Pricing", "Request Custom Quote", "Request Exact Weight & Specifications", "Financing Available" ],
    fields: [ [ "Metal", pendantMetals ], [ "Approximate Weight", [ "45-50 grams", "Custom weight request" ] ], [ "Finish", [ "High polish yellow gold", "White gold", "Rose gold", "Add diamond accents" ] ], [ "Stone Option", [ "No stones", "Diamond eyes", "Diamond bail", "Full custom iced version" ] ], [ "Pendant Size", [ "Small", "Medium", "Large", "Custom size" ] ], [ "Chain Option", [ "Pendant only", "Add rope chain", "Add Cuban chain", "Add Franco chain" ] ], [ "Production", [ "Made to Order" ] ] ]
}, {
    id: "two-tone-crucifix-diamond-medallion",
    category: "Pendants / Charms",
    name: "Rose Gold Diamond Crucifix Medallion",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Request Pricing",
    image: "two-tone-crucifix-diamond-medallion-catalog.webp",
    alt: "Rose gold crucifix medallion pendant with diamond background",
    lede: "A rose gold crucifix medallion pendant with natural diamonds. Pricing is available by request because final weight, diamond weight, and specifications vary by build.",
    cta: "Message Us for Crucifix Medallion Quote",
    badges: [ "Natural Diamonds", "Rose Gold", "Custom Quote Required", "Made to Order" ],
    notice: handcraftedNotice,
    buttons: [ "Request Pricing", "Request Exact Weight & Specifications", "Request Custom Quote", "Financing Available" ],
    fields: [ [ "Metal", [ "14K Rose Gold", "18K Rose Gold", "14K Yellow Gold", "14K White Gold", "18K Yellow Gold", "18K White Gold", "Platinum" ] ], [ "Diamond Quality", [ "VS", "VVS" ] ], [ "Diamond Setting", [ "Pave field", "Baguette border", "Iced bail", "Full custom layout" ] ], [ "Pendant Size", [ "Small", "Medium", "Large", "Custom size" ] ], [ "Chain Option", [ "Pendant only", "Add chain" ] ] ]
}, {
    id: "rose-two-tone-flower-diamond-pendants",
    category: "Pendants / Charms",
    name: "Rose Gold Flower Diamond Pendant",
    price: 4200,
    estimate: 4200,
    image: "rose-two-tone-flower-diamond-pendants-catalog.webp",
    alt: "Rose gold flower diamond pendant with natural diamonds",
    lede: "A 14K rose gold flower pendant with approximately 3.55 CTW natural VS quality diamonds. Already made, ready to ship, handcrafted, and not mass produced.",
    cta: "Message Us for Flower Pendant Quote",
    badges: [ "Natural Diamonds", "VS Quality", "14K Gold", "Ready to Ship", "Handcrafted" ],
    notice: handcraftedNotice,
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Request Custom Order", "Financing Available" ],
    fields: [ [ "Metal", [ "14K Rose Gold" ] ], [ "Diamond Type", [ "Natural Diamonds" ] ], [ "Approx. Diamond Weight", [ "3.55 CTW natural diamonds" ] ], [ "Diamond Quality", [ "VS Quality" ] ], [ "Availability", [ "Already made - ready to ship" ] ], [ "Production", [ "Not mass produced" ] ] ]
}, {
    id: "white-gold-flower-diamond-pendant",
    category: "Pendants / Charms",
    name: "White Gold Flower Diamond Pendant",
    price: 4200,
    estimate: 4200,
    image: "rose-two-tone-flower-diamond-pendants-catalog.webp",
    alt: "White gold flower diamond pendant with natural diamonds",
    lede: "A 14K white gold flower pendant with approximately 3.55 CTW natural VS quality diamonds. Already made, ready to ship, handcrafted, and not mass produced.",
    cta: "Message Us for Flower Pendant Quote",
    badges: [ "Natural Diamonds", "VS Quality", "14K Gold", "Ready to Ship", "Handcrafted" ],
    notice: handcraftedNotice,
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Request Custom Order", "Financing Available" ],
    fields: [ [ "Metal", [ "14K White Gold" ] ], [ "Diamond Type", [ "Natural Diamonds" ] ], [ "Approx. Diamond Weight", [ "3.55 CTW natural diamonds" ] ], [ "Diamond Quality", [ "VS Quality" ] ], [ "Availability", [ "Already made - ready to ship" ] ], [ "Production", [ "Not mass produced" ] ] ]
}, {
    id: "baguette-diamond-initial-m-pendant",
    category: "Pendants / Charms",
    name: "Baguette Diamond Initial M Pendant",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Request Pricing",
    image: "baguette-diamond-initial-m-pendant-catalog.webp",
    alt: "Initial M pendant with baguette and round diamond details",
    lede: "A 14K gold initial pendant with natural diamonds, baguette channels, round diamond accents, and a matching iced bail. All letters are available by request, with pricing varying by letter, size, metal, and diamond coverage.",
    cta: "Message Us for Initial M Pendant Quote",
    priceLabel: "$800-$1,400+",
    badges: [ "Natural Diamonds", "14K Gold", "Customizable", "Made to Order" ],
    notice: handcraftedNotice,
    buttons: [ "Request Pricing", "Request Exact Weight & Specifications", "Request Custom Letter", "Financing Available" ],
    fields: [ [ "Metal", pendantMetals ], [ "Initial", [ "M", "All letters available", "Custom single initial", "Custom initials" ] ], [ "Price Range", [ "$800-$1,400+" ] ], [ "Diamond Style", [ "Baguette and round diamonds", "Round diamonds only", "Custom layout" ] ], [ "Diamond Quality", [ "VS", "VVS" ] ], [ "Pendant Size", [ "Small", "Medium", "Large", "Custom size" ] ] ]
}, {
    id: "custom-blue-stone-gold-ring-photo",
    category: "Men's Rings",
    name: "Royal Sapphire Signet Ring",
    price: 1800,
    estimate: 1800,
    image: "custom-blue-stone-gold-ring-photo-catalog.webp",
    alt: "Gold ring with blue rectangular gemstone and engraved interior",
    lede: "A luxury custom gold signet-style ring with a natural blue sapphire center stone, pinky ring option, and starting pricing based on 14K gold.",
    cta: "Message Us for Blue Stone Ring Quote",
    metalSurcharges: engagementRingMetalSurcharges,
    badges: [ "Natural Sapphire", "Custom Ring", "Made to Order" ],
    buttons: [ "Add to Cart", "Request Custom Size", "Request Custom Quote", "Financing Available" ],
    fields: [ [ "Metal", metals ], [ "Ring Size", ringSizes ], [ "Wear Style", [ "Pinky ring", "Standard ring", "Custom fit" ] ], [ "Center Stone", [ "Natural Blue Sapphire", "Custom gemstone", "Customer-supplied stone" ] ], [ "Stone Shape", [ "Emerald cut", "Radiant cut", "Custom rectangular cut" ] ], [ "Engraving", [ "No engraving", "Inside engraving", "Custom inscription" ] ], [ "Finish", [ "High polish", "Satin", "Custom finish" ] ] ]
}, {
    id: "custom-blue-stone-gold-ring-render",
    category: "Custom Jewelry",
    name: "Custom Blue Stone Gold Ring CAD Render",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Request Pricing",
    image: "custom-blue-stone-gold-ring-render-catalog.webp",
    alt: "CAD render of gold ring with blue rectangular gemstone",
    lede: "A CAD-style render for a custom gold ring with a rectangular blue center stone and smooth heavy band profile.",
    cta: "Message Us for Custom Ring CAD",
    fields: [ [ "Metal", metals ], [ "Ring Size", ringSizes ], [ "Center Stone", [ "Blue sapphire", "Blue gemstone", "Custom gemstone", "Customer-supplied stone" ] ], [ "Stone Shape", [ "Emerald cut", "Radiant cut", "Custom rectangular cut" ] ], [ "Engraving", [ "No engraving", "Inside engraving", "Custom inscription" ] ], [ "Production", [ "Custom CAD design" ] ] ]
}, {
    id: "ornate-round-diamond-cross-pendant",
    category: "Pendants / Charms",
    name: "Ornate Round Diamond Cross Pendant",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "ornate-round-diamond-cross-pendant-catalog.webp",
    alt: "Ornate gold cross pendant with round diamond accents",
    lede: "An ornate gold cross pendant with natural diamond accents, scroll detailing, and a polished bail. Pricing varies by size, gold weight, diamond weight, and customization.",
    cta: "Request Custom Cross Pendant",
    badges: [ "Natural Diamonds", "Diamond Pendant", "Custom Quote Required", "Made to Order" ],
    notice: handcraftedNotice,
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", pendantMetals ], [ "Stone Option", [ "Natural round diamonds", "Lab diamonds by request", "Natural diamonds by request" ] ], [ "Pendant Size", [ "Small", "Medium", "Large", "Custom size" ] ], [ "Chain Option", [ "Pendant only", "Add chain" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "celestial-diamond-sapphire-ring",
    category: "Women's Rings",
    name: "Celestial Diamond Sapphire Ring",
    price: 1600,
    estimate: 1600,
    priceLabel: "Starting at $1,600",
    image: "celestial-diamond-sapphire-ring-catalog.webp",
    alt: "Gold ring with blue sapphire and diamond celestial design",
    lede: "A celestial-style sapphire ring with lab-grown diamond accents. Available in 14K white gold or 14K yellow gold, with sapphire, ruby, or emerald center stone options.",
    cta: "Request Custom Ring Quote",
    badges: [ "Natural Sapphire", "Lab Diamonds", "Custom Ring", "Made to Order" ],
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", metals ], [ "Ring Size", ringSizes ], [ "Center Stone", [ "Sapphire", "Ruby", "Emerald" ] ], [ "Accent Stones", [ "Lab-grown diamonds" ] ], [ "Finish", [ "14K white gold", "14K yellow gold", "Custom finish" ] ], [ "Specification Note", [ "Final price varies by center stone, accent diamonds, gold color, gold weight, size, and customization." ] ] ]
}, {
    id: "baguette-diamond-letter-a-pendant",
    category: "Pendants / Charms",
    name: "Baguette Diamond Letter A Pendant",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "baguette-diamond-letter-a-pendant-catalog.webp",
    alt: "Letter A pendant with baguette and round diamond details",
    lede: "A custom Letter A pendant with baguette diamond channels, round diamond accents, and an iced bail. Pricing varies by letter, size, stone weight, gold weight, and customization. Weight varies. Request weight details.",
    cta: "Request Custom Letter Pendant",
    badges: [ "Natural Diamonds", "Customizable", "Made to Order" ],
    notice: handcraftedNotice,
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", pendantMetals ], [ "Letter", [ "A", "All letters available", "Custom initials" ] ], [ "Diamond Style", [ "Baguette and round diamonds", "Round diamonds only", "Custom layout" ] ], [ "Diamond Quality", [ "VS", "VVS" ] ], [ "Pendant Size", [ "Small", "Medium", "Large", "Custom size" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "arabic-diamond-name-pendant",
    category: "Custom Jewelry",
    name: "Arabic Diamond Name Pendant",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "arabic-diamond-name-pendant-catalog.webp",
    alt: "Custom Arabic name pendant with diamond accents",
    lede: "A custom Arabic-style name pendant with diamond accents, made to order from the client's lettering or phrase.",
    cta: "Request Custom Name Pendant",
    badges: [ "Custom Jewelry", "Made to Order", "Diamond Accents" ],
    notice: handcraftedNotice,
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", pendantMetals ], [ "Lettering", [ "Arabic name", "Custom word", "Custom initials" ] ], [ "Stone Option", [ "Diamond accents", "Full diamond layout", "No stones" ] ], [ "Pendant Size", [ "Small", "Medium", "Large", "Custom size" ] ] ]
}, {
    id: "ruby-accent-crucifix-cross-pendant",
    category: "Pendants / Charms",
    name: "Ruby Accent Crucifix Cross Pendant",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "ruby-accent-crucifix-cross-pendant-catalog.webp",
    alt: "Two-tone crucifix cross pendant with ruby accents",
    lede: "A crucifix cross pendant variation with ruby accent stones, detailed cross engraving, and chain-compatible bail styling. Keep this under crucifix, cross, pendants, charms, and custom jewelry requests.",
    cta: "Request Crucifix Pendant Quote",
    badges: [ "Ruby Accents", "Crucifix Pendant", "Custom Quote Required" ],
    notice: handcraftedNotice,
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", pendantMetals ], [ "Gemstone", [ "Ruby", "Sapphire", "Emerald", "Custom gemstone" ] ], [ "Finish", [ "Silver", "Two-tone", "Yellow gold", "White gold", "Rose gold" ] ], [ "Pendant Size", [ "Small", "Medium", "Large", "Custom size" ] ], [ "Chain Option", [ "Pendant only", "Add chain" ] ] ]
}, {
    id: "barber-pole-diamond-pendant-render",
    category: "Custom Jewelry",
    name: "Barber Pole Diamond Pendant",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "barber-pole-diamond-pendant-render-catalog.webp",
    alt: "Custom barber pole pendant render with red blue and white stones",
    lede: "A custom barber pole pendant concept with diamond pave and red and blue gemstone sections, made for a personalized trade pendant.",
    cta: "Request Custom Barber Pendant",
    badges: [ "Custom CAD Design", "Gemstone Pendant", "Made to Order" ],
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", pendantMetals ], [ "Gemstone Colors", [ "Red, white, and blue", "Custom colors" ] ], [ "Text", [ "Barber for life", "Custom text" ] ], [ "Pendant Size", [ "Small", "Medium", "Large", "Custom size" ] ] ]
}, {
    id: "diamond-pizza-slice-pendant-render",
    category: "Custom Jewelry",
    name: "Diamond Pizza Slice Pendant",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "diamond-pizza-slice-pendant-render-catalog.webp",
    alt: "Custom pizza slice pendant render with diamonds and colored stones",
    lede: "A custom pizza slice pendant concept with diamond accents, red gemstone pepperoni details, and green gemstone leaf detail.",
    cta: "Request Custom Pizza Pendant",
    badges: [ "Custom CAD Design", "Gemstone Pendant", "Made to Order" ],
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", pendantMetals ], [ "Stone Option", [ "Diamonds and colored gemstones", "Lab diamonds", "Natural diamonds by request" ] ], [ "Pendant Size", [ "Small", "Medium", "Large", "Custom size" ] ] ]
}, {
    id: "medusa-diamond-signet-ring",
    category: "Men's Rings",
    name: "Medusa Silver Nugget Ring",
    price: 275,
    estimate: 275,
    priceLabel: "Starting at $275",
    image: "medusa-diamond-signet-ring-catalog.webp",
    gallery: [ "silver-medusa-nugget-ring-lifestyle-catalog.webp" ],
    alt: "Silver nugget Medusa ring",
    lede: "A silver nugget-style Medusa ring with a bold polished finish. This ring has no diamonds and starts at $275.",
    cta: "Request Medusa Ring Quote",
    badges: [ "Silver Ring", "Nugget Ring", "Custom Ring", "Starting at $275" ],
    buttons: [ "Add to Cart", "Request Custom Size", "Request Custom Quote", "Financing Available" ],
    fields: [ [ "Metal", [ "Silver" ] ], [ "Ring Size", ringSizes ], [ "Stone Option", [ "No stones" ] ], [ "Finish", [ "Polished silver nugget finish" ] ] ]
}, {
    id: "saint-michael-diamond-angel-pendant",
    category: "Pendants / Charms",
    name: "Saint Michael Diamond Angel Pendant",
    price: 4800,
    estimate: 4800,
    priceLabel: "Starting at $4,800 in 14K gold",
    image: "saint-michael-diamond-angel-pendant-catalog.webp",
    alt: "Gold Saint Michael angel pendant with diamond accents",
    lede: "A Saint Michael angel pendant with natural diamond accents, wing detail, and an iced bail. Starting at $4,800 in 14K gold. Final pricing varies by size, gold weight, diamond weight, and customization.",
    cta: "Request Angel Pendant Quote",
    badges: [ "Natural Diamonds", "Religious Pendant", "Starting at $4,800", "Made to Order" ],
    notice: handcraftedNotice,
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", pendantMetals ], [ "Stone Option", [ "Natural diamond accents", "Full iced version", "No stones" ] ], [ "Pendant Size", [ "Small", "Medium", "Large", "Custom size" ] ], [ "Chain Option", [ "Pendant only", "Add chain" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "large-round-diamond-cross-pendant",
    category: "Pendants / Charms",
    name: "Large Round Diamond Cross Pendant",
    price: 2414,
    estimate: 2414,
    priceLabel: "Starting at $2,414 in 14K white gold",
    image: "large-round-diamond-cross-pendant-catalog.webp",
    alt: "Large round diamond cross pendant on black background",
    lede: "A large round diamond cross pendant priced for lab-grown diamonds, with statement stones and a high-polish prong setting.",
    cta: "Request Diamond Cross Quote",
    metalSurcharges: engagementRingMetalSurcharges,
    badges: [ "Lab Diamonds", "Diamond Pendant", "14K Gold", "Made to Order" ],
    notice: handcraftedNotice,
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", pendantGoldPlatinumMetals ], [ "Diamond Type", [ "Lab-grown diamonds", "Natural diamonds by request" ] ], [ "Diamond Size", [ "Large round stones", "Custom stone size" ] ], [ "Pendant Size", [ "Small", "Medium", "Large", "Custom size" ] ] ]
}, {
    id: "yellow-gold-round-diamond-cross-pendant",
    category: "Pendants / Charms",
    name: "Yellow Gold Round Diamond Cross Pendant",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "yellow-gold-round-diamond-cross-pendant-catalog.webp",
    alt: "Yellow gold round diamond cross pendant on black background",
    lede: "A yellow gold round diamond cross pendant with 15-pointer diamonds, a classic stone layout, and an iced bail.",
    cta: "Request Yellow Gold Cross Quote",
    badges: [ "Diamond Pendant", "Yellow Gold", "Made to Order" ],
    notice: handcraftedNotice,
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", [ "14K Yellow Gold", "18K Yellow Gold", "14K White Gold", "14K Rose Gold", "Platinum" ] ], [ "Diamond Type", [ "Lab diamonds", "Natural diamonds by request" ] ], [ "Diamond Size", [ "15 pointers", "Custom stone size" ] ], [ "Pendant Size", [ "Small", "Medium", "Large", "Custom size" ] ] ]
}, {
    id: "yellow-gold-diamond-ankh-pendant",
    category: "Pendants / Charms",
    name: "Yellow Gold Diamond Anchor Pendant",
    price: 3200,
    estimate: 3200,
    priceLabel: "Starting at $3,200 in 14K gold",
    image: "yellow-gold-diamond-ankh-pendant-catalog.webp",
    alt: "Yellow gold diamond anchor-inspired pendant on black background",
    lede: "A yellow gold diamond anchor-inspired pendant with full pave coverage and an iced bail. Natural stones are available by request, and lab-grown stones can be used. Request pricing for natural or lab-grown diamond options.",
    cta: "Request Anchor Pendant Quote",
    metalSurcharges: anchorPendantMetalSurcharges,
    badges: [ "Natural Diamonds", "Lab Diamonds Available", "Yellow Gold", "Made to Order" ],
    notice: handcraftedNotice,
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", [ "14K Yellow Gold", "18K Yellow Gold", "14K White Gold", "14K Rose Gold", "18K White Gold", "18K Rose Gold", "Platinum" ] ], [ "Diamond Type", [ "Natural diamonds", "Lab-grown diamonds" ] ], [ "Diamond Quality", [ "VS", "VVS" ] ], [ "Pendant Size", [ "Small", "Medium", "Large", "Custom size" ] ], [ "Specification Note", [ "Pricing varies by diamond type, carat weight, gold weight, size, and customization. Weight varies. Request weight details." ] ] ]
}, {
    id: "elephant-head-diamond-pendant",
    category: "Pendants / Charms",
    name: "Iced Diamond Pendants",
    price: 4800,
    estimate: 4800,
    priceLabel: "Starting at $4,800 in 14K gold",
    image: "elephant-head-diamond-pendants-catalog.webp",
    alt: "Rose and white gold iced diamond pendants",
    lede: "14K iced diamond pendants shown in rose and white gold finishes with approximately 1.85 CTW diamonds. Starting at $4,800 in 14K gold with a retail value of $6,500. Request exact weight and specifications before purchase.",
    cta: "Request Iced Pendant Details",
    badges: [ "14K Gold", "Diamond Pendant", "Starting at $4,800", "Retail $6,500" ],
    notice: handcraftedNotice,
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Request Custom Order", "Financing Available" ],
    fields: [ [ "Metal", pendantMetals ], [ "Diamond Type", [ "Natural diamonds", "Lab-grown diamonds by request" ] ], [ "Finish", [ "Rose gold", "White gold", "Yellow gold" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "baguette-diamond-letter-z-pendant",
    category: "Pendants / Charms",
    name: "Baguette Diamond Letter Z Pendant",
    price: 1600,
    estimate: 1600,
    priceLabel: "Starting at $1,600",
    image: "baguette-diamond-letter-z-pendant-catalog.webp",
    alt: "Baguette diamond Letter Z pendant",
    lede: "A custom 14K Letter Z pendant with baguette and round diamond coverage. Pricing varies by letter, size, stone weight, gold weight, and customization.",
    cta: "Request Letter Z Pendant",
    badges: [ "Natural Diamonds", "14K Gold", "Customizable", "Made to Order" ],
    notice: handcraftedNotice,
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Request Custom Letter", "Financing Available" ],
    fields: [ [ "Metal", pendantMetals ], [ "Letter", [ "Z", "All letters available", "Custom initials" ] ], [ "Diamond Style", [ "Baguette and round diamonds", "Round diamonds only", "Custom layout" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "diamond-letter-l-pendant",
    category: "Pendants / Charms",
    name: "Diamond Letter L Pendant",
    price: 1200,
    estimate: 1200,
    priceLabel: "Starting at $1,200",
    image: "diamond-letter-l-pendant-catalog.webp",
    alt: "Diamond Letter L pendant",
    lede: "14K Letter L diamond pendant starting at $1,200. Pricing and final specifications vary by size, gold weight, diamond weight, and customization.",
    cta: "Request Letter L Details",
    badges: [ "Natural Diamonds", "14K Gold", "Customizable", "Ready to Ship" ],
    notice: handcraftedNotice,
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Request Custom Letter", "Financing Available" ],
    fields: [ [ "Metal", pendantMetals ], [ "Letter", [ "L", "All letters available", "Custom initials" ] ], [ "Diamond Quality", [ "VS", "VVS" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "diamond-letter-n-pendant",
    category: "Pendants / Charms",
    name: "Diamond Letter N Pendant",
    price: 1200,
    estimate: 1200,
    priceLabel: "Starting at $1,200",
    image: "diamond-letter-n-pendant-catalog.webp",
    gallery: [ "diamond-letter-n-pendant-gallery-catalog.webp" ],
    alt: "Diamond Letter N pendant",
    lede: "14K Letter N diamond pendant starting at $1,200. Includes an additional gallery view. Pricing varies by size, gold weight, diamond weight, and customization.",
    cta: "Request Letter N Details",
    badges: [ "Natural Diamonds", "14K Gold", "Customizable", "Ready to Ship" ],
    notice: handcraftedNotice,
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Request Custom Letter", "Financing Available" ],
    fields: [ [ "Metal", pendantMetals ], [ "Letter", [ "N", "All letters available", "Custom initials" ] ], [ "Diamond Quality", [ "VS", "VVS" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "diamond-letter-j-pendant",
    category: "Pendants / Charms",
    name: "Diamond Letter J Pendant",
    price: 1200,
    estimate: 1200,
    priceLabel: "Starting at $1,200",
    image: "diamond-letter-j-pendant-catalog.webp",
    alt: "Diamond Letter J pendant",
    lede: "14K Letter J diamond pendant starting at $1,200. Final weight and diamond count may vary slightly.",
    cta: "Request Letter J Details",
    badges: [ "Natural Diamonds", "14K Gold", "Customizable", "Ready to Ship" ],
    notice: handcraftedNotice,
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Request Custom Letter", "Financing Available" ],
    fields: [ [ "Metal", pendantMetals ], [ "Letter", [ "J", "All letters available", "Custom initials" ] ], [ "Diamond Quality", [ "VS", "VVS" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "lion-head-diamond-pendant",
    category: "Pendants / Charms",
    name: "Iced Jesus Pendant",
    price: 7214,
    estimate: 7214,
    priceLabel: "Starting at $7,214 in 14K gold",
    image: "lion-head-diamond-pendant-catalog.webp",
    alt: "Gold iced Jesus pendant",
    lede: "14K iced Jesus pendant with bold sculptural detail and diamond accents. Starting at $7,214 in 14K gold; request exact weight and specifications before purchase.",
    cta: "Request Jesus Pendant Details",
    badges: [ "14K Gold", "Diamond Pendant", "Statement Piece", "Ready to Ship" ],
    notice: handcraftedNotice,
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Request Custom Order", "Financing Available" ],
    fields: [ [ "Metal", pendantMetals ], [ "Diamond Type", [ "Natural diamonds", "Lab-grown diamonds by request" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "two-tone-rolex-datejust-diamond-dial",
    category: "Watches",
    name: "Two-Tone Rolex Datejust Diamond Dial",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "two-tone-rolex-datejust-diamond-dial-catalog.webp",
    gallery: [ "two-tone-rolex-datejust-papers-catalog.webp" ],
    alt: "Two-tone Rolex Datejust with diamond dial",
    lede: "Two-tone Rolex Datejust watch with diamond hour markers. Availability, condition, box/papers, and final pricing must be confirmed before purchase.",
    cta: "Request Rolex Watch Details",
    badges: [ "Watch", "Diamond Dial", "Request Pricing" ],
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Watch Type", [ "Rolex Datejust" ] ], [ "Condition", [ "Request condition details" ] ], [ "Documentation", [ "Request box and papers details" ] ] ]
}, {
    id: "iced-cartier-santos-watch",
    category: "Watches",
    name: "Iced Cartier Santos Style Watch",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "iced-cartier-santos-watch-catalog.webp",
    alt: "Iced Cartier Santos style watch",
    lede: "Iced Cartier Santos style watch photographed on a black display pillow. Request pricing, stone details, and availability before purchase.",
    cta: "Request Watch Quote",
    badges: [ "Watch", "Custom Quote Required", "Diamond Style" ],
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Watch Type", [ "Cartier Santos style" ] ], [ "Stone Option", [ "Diamond-set style", "Custom request" ] ], [ "Availability", [ "Request current availability" ] ] ]
}, {
    id: "iced-g-shock-watch-set",
    category: "Watches",
    name: "Iced G-Shock Watch Set",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "iced-g-shock-watch-set-catalog.webp",
    alt: "Iced G-Shock watches with black and red bands",
    lede: "A custom iced G-Shock watch set shown with black and red band options. Request pricing and current availability.",
    cta: "Request G-Shock Watch Quote",
    badges: [ "Watch", "Custom Quote Required", "Customizable" ],
    buttons: [ "Request Price", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Band Color", [ "Black", "Red", "Custom color" ] ], [ "Stone Option", [ "Iced style", "Custom request" ] ], [ "Availability", [ "Request current availability" ] ] ]
}, {
    id: "yellow-gold-rope-bracelet",
    category: "Bracelets",
    name: "Yellow Gold Rope Bracelet",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "yellow-gold-rope-bracelet-catalog.webp",
    alt: "Yellow gold rope bracelet",
    lede: "Yellow gold rope bracelet with polished links. Pricing varies by length, karat, gram weight, and availability.",
    cta: "Request Bracelet Pricing",
    badges: [ "Yellow Gold", "Bracelet", "Request Pricing" ],
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", [ "10K Yellow Gold", "14K Yellow Gold", "18K Yellow Gold" ] ], [ "Length", [ "Request length details", "Custom length" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "yellow-gold-cuban-link-chain",
    category: "Chains",
    name: "Yellow Gold Cuban Link Chain",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "yellow-gold-cuban-link-chain-catalog.webp",
    gallery: [ "yellow-gold-cuban-chain-display-catalog.webp" ],
    alt: "Yellow gold Cuban link chain",
    lede: "Yellow gold Cuban link chain photographed on display. Pricing varies by karat, length, width, gram weight, and market availability.",
    cta: "Request Cuban Chain Pricing",
    badges: [ "Yellow Gold", "Chain", "Request Pricing" ],
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", [ "10K Yellow Gold", "14K Yellow Gold", "18K Yellow Gold" ] ], [ "Length", [ "18 inch", "20 inch", "22 inch", "24 inch", "Custom length" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "yellow-gold-rope-chain",
    category: "Chains",
    name: "Yellow Gold Rope Chain",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "yellow-gold-rope-chain-triple-catalog.webp",
    gallery: [ "yellow-gold-rope-chain-flat-catalog.webp" ],
    alt: "Yellow gold rope chains on display",
    lede: "Yellow gold rope chain available by request. Pricing varies by karat, length, width, gram weight, and current gold market.",
    cta: "Request Rope Chain Pricing",
    badges: [ "Yellow Gold", "Chain", "Request Pricing" ],
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", [ "10K Yellow Gold", "14K Yellow Gold", "18K Yellow Gold" ] ], [ "Length", [ "18 inch", "20 inch", "22 inch", "24 inch", "Custom length" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "yellow-gold-layered-figaro-chain",
    category: "Chains",
    name: "Yellow Gold Layered Figaro Chain",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "yellow-gold-layered-figaro-chain-catalog.webp",
    alt: "Layered yellow gold Figaro-style chains",
    lede: "Layered yellow gold Figaro-style chains available by request. Pricing varies by karat, length, width, gram weight, and availability.",
    cta: "Request Chain Pricing",
    badges: [ "Yellow Gold", "Chain", "Request Pricing" ],
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", [ "10K Yellow Gold", "14K Yellow Gold", "18K Yellow Gold" ] ], [ "Length", [ "18 inch", "20 inch", "22 inch", "24 inch", "Custom length" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "gold-caduceus-medical-pendant",
    category: "Pendants / Charms",
    name: "Gold Caduceus Medical Pendant",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "gold-caduceus-medical-pendant-catalog.webp",
    alt: "Gold caduceus medical pendant",
    lede: "Gold caduceus medical pendant available by request. Pricing varies by karat, size, gold weight, and customization.",
    cta: "Request Medical Pendant Quote",
    badges: [ "Gold Pendant", "Custom Quote Required", "Made to Order" ],
    notice: handcraftedNotice,
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", pendantMetals ], [ "Pendant Size", [ "Small", "Medium", "Large", "Custom size" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "gold-medusa-head-pendant",
    category: "Custom Jewelry",
    name: "Gold Medusa Head Pendant",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "gold-medusa-head-pendant-catalog.webp",
    gallery: [ "gold-medusa-head-pendant-alt-catalog.webp" ],
    alt: "Gold Medusa head custom pendant",
    lede: "Custom gold Medusa head pendant photographed in two views. Pricing varies by size, gold weight, finish, and customization.",
    cta: "Request Medusa Pendant Quote",
    badges: [ "Custom Jewelry", "Gold Pendant", "Made to Order" ],
    notice: handcraftedNotice,
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", pendantMetals ], [ "Finish", [ "Yellow gold", "Custom finish" ] ], [ "Pendant Size", [ "Small", "Medium", "Large", "Custom size" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "green-jade-buddha-diamond-pendant",
    category: "Pendants / Charms",
    name: "Green Jade Buddha Diamond Pendant",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "green-jade-buddha-diamond-pendant-catalog.webp",
    alt: "Green jade Buddha pendant with diamond halo",
    lede: "Green jade Buddha pendant with diamond halo and iced bail. Request gemstone, diamond, gold weight, and pricing details before purchase.",
    cta: "Request Buddha Pendant Quote",
    badges: [ "Gemstone Pendant", "Diamond Halo", "Custom Quote Required" ],
    notice: handcraftedNotice,
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", pendantMetals ], [ "Gemstone", [ "Green jade", "Custom gemstone" ] ], [ "Diamond Type", [ "Natural diamonds", "Lab-grown diamonds by request" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "custom-dejaun-diamond-name-pendant",
    category: "Custom Jewelry",
    name: "Déjà Vu Diamond Name Pendant",
    price: "Request Pricing",
    estimate: null,
    priceLabel: "Price available upon request",
    image: "custom-dejaun-diamond-name-pendant-catalog.webp",
    alt: "Custom Déjà Vu diamond name pendant render",
    lede: "Custom Déjà Vu name pendant render with diamond coverage and script lettering. Made to order from the client's name or word.",
    cta: "Request Custom Name Pendant",
    badges: [ "Custom CAD Design", "Custom Jewelry", "Made to Order" ],
    notice: handcraftedNotice,
    buttons: [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Metal", pendantMetals ], [ "Lettering", [ "Déjà Vu", "Custom name", "Custom word" ] ], [ "Diamond Style", [ "Full diamond layout", "Partial diamond layout", "No stones" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
}, {
    id: "rose-gold-pear-pave-engagement-ring",
    category: "Engagement Rings",
    name: "Rose Gold Pear Pave Engagement Ring",
    price: 1900,
    estimate: 1900,
    priceLabel: "Starting at $1,900 for 1 carat",
    image: "assets/engagement-portraits/rose-gold-pear-pave-engagement-ring-catalog.webp",
    gallery: [],
    alt: "Rose gold pear diamond pave engagement ring",
    lede: "Pear-shaped diamond engagement ring in rose gold with pave diamond band. Final pricing depends on center diamond selection and metal.",
    cta: "Request Pear Engagement Ring Quote",
    badges: [ "Engagement Ring", "Rose Gold", "Pave Band" ],
    fields: [ [ "Diamond Size", baseCarats ], [ "Stone Shape", [ "Pear" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Ring Size", ringSizes ] ]
}, {
    id: "yellow-gold-oval-pave-engagement-ring",
    category: "Engagement Rings",
    name: "Yellow Gold Pave Engagement Ring",
    price: 1900,
    estimate: 1900,
    priceLabel: "Starting at $1,900 for 1 carat",
    image: "yellow-gold-oval-pave-engagement-ring-front-catalog.webp",
    gallery: [],
    alt: "Yellow gold oval diamond pave engagement ring",
    lede: "Oval diamond engagement ring in yellow gold with pave diamond band. Final pricing depends on center diamond selection and metal.",
    cta: "Request Oval Engagement Ring Quote",
    badges: [ "Engagement Ring", "Yellow Gold", "Pave Band" ],
    fields: [ [ "Diamond Size", baseCarats ], [ "Stone Shape", [ "Oval" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Ring Size", ringSizes ] ]
}, {
    id: "white-gold-marquise-pave-engagement-ring",
    category: "Engagement Rings",
    name: "White Gold Marquise Pave Engagement Ring",
    price: 1900,
    estimate: 1900,
    priceLabel: "Starting at $1,900 for 1 carat",
    image: "assets/engagement-portraits/white-gold-marquise-pave-engagement-ring-catalog.webp",
    alt: "White gold marquise diamond pave engagement ring",
    lede: "Marquise diamond engagement ring in white gold with pave diamond band. Final pricing depends on center diamond selection and metal.",
    cta: "Request Marquise Engagement Ring Quote",
    badges: [ "Engagement Ring", "White Gold", "Pave Band" ],
    fields: [ [ "Diamond Size", baseCarats ], [ "Stone Shape", [ "Marquise" ] ], [ "Diamond Color", [ "D", "E", "F" ] ], [ "Clarity", [ "VVS", "VS" ] ], [ "Metal", metals ], [ "Ring Size", ringSizes ] ]
}, {
    id: "round-cluster-diamond-stud-earrings",
    category: "Women's Earrings",
    secondaryCategories: [ "Men's Earrings" ],
    name: "Round Cluster Diamond Stud Earrings",
    price: 875,
    estimate: 875,
    priceLabel: "Starting at $875 for 1 carat",
    image: "round-cluster-diamond-stud-earrings-close-catalog.webp",
    gallery: [ "round-cluster-diamond-stud-earrings-render-catalog.webp" ],
    alt: "Round cluster diamond stud earrings render",
    lede: "Round cluster diamond stud earrings with screw-back posts, starting at $875 for 1 carat. Final pricing varies by diamond type, gold, total carat weight, and customization.",
    cta: "Request Stud Earring Quote",
    badges: [ "Earrings", "Diamond Studs", "Starting at $875" ],
    buttons: [ "Add to Cart", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ],
    fields: [ [ "Total Diamond Weight", [ [ "1 carat", 875 ], [ "1.5 carat", 1125 ], [ "2 carat", 1400 ], [ "Custom total carat weight", 875 ] ] ], [ "Metal", metals ], [ "Diamond Type", [ "Lab diamonds", "Natural diamonds by request" ] ], [ "Back Type", [ "Screw back", "Push back by request" ] ], [ "Specification Note", [ "Weight varies. Request weight details." ] ] ]
} ], diamondOriginByProduct = {
    "queen-aurelia-oval-marquise-ring": "LGD",
    "luna-solitaire": "LGD",
    "ready-engagement-ring-4662": "LGD",
    "classic-marquise-engagement-ring": "LGD",
    "gold-halo-engagement-ring": "LGD",
    "pink-oval-engagement-ring": "LGD",
    "yellow-oval-diamond-ring": "LGD",
    "radiant-solitaire-engagement-ring": "LGD",
    "emerald-accent-engagement-ring": "LGD",
    "imperial-bloom-engagement-ring": "LGD",
    "celeste-halo": "LGD",
    "round-diamond-studs": "LGD",
    "round-martini-diamond-studs": "LGD",
    "yellow-canary-diamond-studs": "LGD",
    "pink-monarch-diamond-studs": "LGD",
    "blue-monarch-diamond-studs": "LGD",
    "asscher-diamond-stud-earrings": "LGD",
    "cushion-diamond-stud-earrings": "LGD",
    "emerald-diamond-stud-earrings": "LGD",
    "oval-diamond-stud-earrings": "LGD",
    "pear-diamond-stud-earrings": "LGD",
    "round-brilliant-diamond-stud-earrings": "LGD",
    "marquise-arc": "LGD",
    "ever-band": "LGD",
    "lab-diamond-tennis-bracelet-8-1ct": "LGD",
    "celeste-bezel-diamond-station-bracelet": "LGD",
    "fleur-diamond-cluster-station-bracelet": "LGD",
    "solene-diamond-paperclip-station-bracelet": "LGD",
    "thirty-pointer-diamond-cross": "LGD",
    "triple-row-diamond-tennis-bracelet": "LGD",
    "yellow-gold-diamond-cuban-link-ring": "LGD",
    "white-gold-diamond-cuban-link-bracelet": "LGD",
    "gemstone-leaf-wedding-band-set": "LGD",
    "yellow-gold-diamond-cuban-link-bracelet": "LGD",
    "mens-royal-filigree-princess-channel-wedding-band": "LGD",
    "mens-white-gold-asscher-channel-wedding-band": "LGD",
    "mens-pear-cut-filigree-diamond-wedding-band": "LGD",
    "mens-asscher-cut-filigree-diamond-wedding-band": "LGD",
    "mens-round-diamond-filigree-wedding-band": "LGD"
};

function storedImportProducts() {
    try {
        return JSON.parse(localStorage.getItem("donApprovedInstagramProducts") || "[]").map(e => ({
            ...e,
            category: normalizeImportCategory(e.category)
        }));
    } catch {
        return [];
    }
}

function manualTennisQuoteOnly(e) {
    return /\btennis\b/i.test(e?.name || "") && /\b(bracelet|chain|necklace)\b/i.test(e?.name || "") ? {
        ...e,
        price: null,
        estimate: null,
        priceLabel: "Request Pricing",
        requiresQuote: !0,
        metalSurcharges: {},
        fields: (e.fields || []).map(([e, t]) => [ e, t.map(e => Array.isArray(e) ? e[0] : e) ])
    } : e;
}

function allProducts() {
    return [ ...products, ...window.__CUSTOMER_PRODUCTS__ || [], ...storedImportProducts(), ...approvedPreviewProducts ].map(manualTennisQuoteOnly).filter(e => storefrontVisible(e) && !/marquise.*surround|surround.*marquise/i.test(e.name || "")).map(e => ({
        ...e,
        lede: e.lede || e.description || "Fine jewelry, selected and made personal with your private jeweler.",
        cta: e.cta || "Discuss Your Design"
    })).sort((e, t) => displayRank(e) - displayRank(t));
}

function productImageSrc(e) {
    if (e.imageUrl) return mediaSrc(e.imageUrl);
    const t = e.image || "don-logo-catalog.webp";
    return /^https?:\/\//i.test(String(t)) ? t : "Custom Jewelry & Collections" === e.category ? asset(String(t).replace(/^\//, "")) : /\.(?:png|jpe?g)$/i.test(String(t)) ? asset(String(t).replace(/^\//, "").replace(/\.(?:png|jpe?g)$/i, "-catalog.webp")) : String(t).startsWith("/") ? t : asset(t);
}

function productGallery(e) {
    const t = (e.gallery || []).filter(t => t && t !== e.image);
    return t.length ? ` <div class="product-gallery" aria-label="${productName(e)} gallery"> ${t.map(t => `<img src="${asset(t)}" alt="${productName(e)} additional view" ${imageSafety}>`).join("")} </div> ` : "";
}

function cartImageSrc(e) {
    return e.image ? mediaSrc(e.image) : asset("don-logo-catalog.webp");
}

function productName(e) {
    const t = diamondOriginByProduct[e.id];
    return t ? `${e.name} (${t})` : e.name;
}

function htmlSafe(e) {
    return String(e || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function safeExternalUrl(e) {
    const t = String(e || "").trim();
    return /^https?:\/\//i.test(t) ? t : "";
}

async function fetchWithTimeout(e, t = {}, a = 1e4) {
    const n = new AbortController, i = window.setTimeout(() => n.abort(), a);
    try {
        return await fetch(e, {
            ...t,
            headers: {
                Accept: "application/json",
                ...t.headers || {}
            },
            signal: n.signal
        });
    } finally {
        window.clearTimeout(i);
    }
}

function selectedLiveDiamondFor(e) {
    try {
        return JSON.parse(localStorage.getItem(`donLiveDiamond:${e}`) || "null");
    } catch {
        return null;
    }
}

function liveDiamondLabel(e) {
    return e ? !e.shape && e.details ? e.details : `${e.shape || "Diamond"} ${e.carat ? `${e.carat}ct` : ""} ${e.color ? `${e.color} color` : ""} ${e.clarity || ""}`.replace(/\s+/g, " ").trim() : "No live diamond selected yet";
}

async function loadApprovedProducts() {
    approvedPreviewProducts = JSON.parse(localStorage.getItem("donApprovedProducts") || "[]");
}

function diamondOriginNote(e) {
    return '<p class="diamond-origin-note">' + (diamondOriginByProduct[e.id] ? 'Items marked <strong>(LGD)</strong> use lab-grown diamonds. Items marked <strong>(N)</strong> use natural diamonds. ' : '') + 'Made to order. Production and delivery timing depend on the selected design and are confirmed with your order; this is not ready-to-ship inventory.</p>';
}

function engagementCertificationNote(e) {
    return "Engagement Rings" !== e.category ? "" : '<p class="diamond-origin-note">All engagement rings include IGI or GIA certified diamond paperwork and an appraisal for the ring itself.</p>';
}

function productBadges(e) {
    return (e.badges || []).length ? `<div class="product-badges">${e.badges.map(e => `<span>${e}</span>`).join("")}</div>` : "";
}

function productNotice(e) {
    return e.notice ? `<p class="product-notice">${e.notice}</p>` : "";
}

function productActionButtons(e) {
    const t = e.buttons || ("Request Pricing" === e.price || null === e.estimate ? [ "Request Price", "Request Exact Weight & Specifications", "Custom Order Inquiry", "Financing Available" ] : []);
    return t.length ? `<div class="builder-actions product-extra-actions"> ${t.filter(e => !/cart/i.test(e)).map((t, a) => {
        const n = (t => /financing/i.test(t) ? "#/financing-policy" : /cart/i.test(t) ? "" : /exact weight|specifications/i.test(t) ? requestHref(e, "exact-weight-specifications") : /custom order/i.test(t) ? "#/custom-orders" : /start your order/i.test(t) ? requestHref(e, "start-order") : /request price|custom quote|pricing|custom size|custom letter|build your chain|build your bracelet/i.test(t) ? requestHref(e, "custom-quote") : requestHref(e, "product-request"))(t);
        return `<a class="button ${0 === a ? "button-gold" : 1 === a ? "button-dark" : "button-light"}" href="${n}">${t}</a>`;
    }).join("")} </div>` : "";
}

function productFields(e) {
    return (e.fields || []).some(([e]) => "Diamond Type" === e) ? e.fields : diamondOriginByProduct[e.id] ? [ [ "Diamond Type", diamondTypeOptions ], ...e.fields ] : e.fields;
}

function startingText(e) {
    if (e.priceLabel) return "Request Pricing" === e.priceLabel ? "Price available upon request" : e.priceLabel;
    if ("Request Pricing" === e.price || null === e.estimate) return "Price available upon request";
    const t = (e.fields || []).find(([, e]) => e.every(Array.isArray));
    if (!t) return `Starting at ${money.format(e.price)}`;
    const [a, n] = t, [i, o] = n[0], r = o + (e.estimate - o), s = a.toLowerCase().includes("diamond") ? i : `${a.toLowerCase()} ${i}`;
    return `Starting at ${money.format(r)} for ${s}`;
}

const categories = [ [ "start-custom-ring-design", "Start Your Custom Ring Design", "engagement-ring-feature-catalog.webp" ], [ "engagement-rings", "Engagement Rings", "emerald-accent-engagement-ring-catalog.webp" ], [ "custom-jewelry", "Custom Jewelry & Collections", "archangel-slaying-lucifer-concept-catalog.webp" ], [ "select-diamond", "Live Diamond Selection", "live-diamond-selection-catalog.webp" ], [ "cvd-lab-grown-diamond-jewelry", "CVD Lab-Grown Diamond Jewelry", "https://dna3.dnalinks.in/TJ4594NCW/1.jpg" ], [ "wedding-bands", "Wedding Bands", "mens-asscher-cut-filigree-diamond-wedding-band-catalog.webp" ], [ "diamond-tennis-chains", "Diamond Tennis Chains", "triple-row-diamond-tennis-bracelet-catalog.webp" ], [ "diamond-tennis-bracelets", "Diamond Tennis Bracelets", "diamond-bracelet-catalog.webp" ], [ "mens-rings", "Men's Rings", "medusa-diamond-signet-ring-catalog.webp" ], [ "womens-rings", "Women's Rings", "ring-product-black-02-catalog.webp" ], [ "mens-earrings", "Men's Earrings", "https://dna3.dnalinks.in/TJ6671ESC/1.jpg" ], [ "womens-earrings", "Women's Earrings", "blue-monarch-diamond-studs-catalog.webp" ], [ "pendants-charms", "Pendants / Charms", "large-round-diamond-cross-pendant-catalog.webp" ], [ "chains", "Gold Chains", "yellow-gold-rope-chain-triple-catalog.webp" ], [ "necklaces", "Necklaces", "red-diamond-necklace-catalog.webp" ], [ "bracelets", "Bracelets", "diamond-bracelet-catalog.webp" ], [ "anklets", "Anklets", "bracelet-05-catalog.webp" ], [ "watches", "Watches", "iced-cartier-santos-watch-catalog.webp" ], [ "custom-orders", "Custom Orders", "don-logo-catalog.webp" ] ].filter(([slug]) => !/tennis/i.test(slug)), globalFaqs = [ [ "Do you make custom engagement rings?", "Yes. The Don Jewelers & Jewelry designs custom engagement rings with lab grown diamonds, natural diamonds, 14K gold, 18K gold, platinum, CAD design, and private diamond sourcing." ], [ "Do you serve NYC and the Diamond District?", "Yes. The business serves clients looking for an NYC jeweler, Manhattan jeweler, Diamond District jeweler, private jeweler, and appointment-only jewelry consultation." ], [ "Do you work with clients in Pennsylvania?", "Yes. The Don Jewelers & Jewelry serves Lehigh Valley PA, Easton PA, Bethlehem PA, Allentown PA, and clients throughout Pennsylvania." ], [ "Can I finance jewelry?", "Jewelry financing may be available through third-party providers depending on approval, purchase amount, order type, and provider terms." ], [ "Do you source lab grown and natural diamonds?", "Yes. Clients can request lab grown diamonds, natural diamonds, IGI or GIA certified stones, VVS, VS, specific shapes, color ranges, and budget targets." ], [ "Do you offer CAD jewelry design?", "Yes. CAD jewelry design is available for custom rings, pendants, chains, bracelets, name pendants, grillz, and other one-of-one jewelry projects." ] ], servicePages = [ [ "custom-engagement-rings", "Custom Engagement Rings", "Custom engagement rings in NYC, Manhattan, the Diamond District, and Lehigh Valley PA with lab grown or natural diamonds, CAD design, and private jeweler guidance.", "queen-aurelia-oval-marquise-ring-catalog.webp", [ "engagement rings NYC", "custom engagement rings", "diamond engagement rings", "bridal jewelry" ], [ "custom-jewelry", "lab-diamond-rings", "natural-diamond-rings" ] ], [ "lab-diamond-rings", "Lab Diamond Rings", "Lab diamond rings with IGI certified stones, VVS and VS options, 14K or 18K gold, platinum settings, and custom CAD ring design.", "queen-aurelia-oval-marquise-ring-catalog.webp", [ "lab diamond rings", "lab grown diamonds", "diamond engagement rings" ], [ "custom-engagement-rings", "lab-diamonds-vs-natural-diamonds", "diamond-education" ] ], [ "natural-diamond-rings", "Natural Diamond Rings", "Natural diamond rings sourced for clients who want GIA or IGI paperwork, investment-quality details, and private jeweler consultation.", "classic-marquise-engagement-ring-catalog.webp", [ "natural diamonds", "diamond dealer", "private jeweler" ], [ "custom-engagement-rings", "diamond-education", "lab-diamonds-vs-natural-diamonds" ] ], [ "diamond-tennis-chains", "Diamond Tennis Chains", "Diamond tennis chains in 14K and 18K yellow gold, white gold, and rose gold with lab grown or natural diamond options.", "triple-row-diamond-tennis-bracelet-catalog.webp", [ "diamond tennis chain", "tennis chains NYC", "diamond chains" ], [ "diamond-tennis-bracelets", "custom-jewelry", "jewelry-financing" ] ], [ "diamond-tennis-bracelets", "Diamond Tennis Bracelets", "Diamond tennis bracelets with custom carat weight, pointer size, gold color, clasp style, and financing support.", "triple-row-diamond-tennis-bracelet-catalog.webp", [ "diamond tennis bracelet", "diamond jewelry", "luxury jewelry" ], [ "diamond-tennis-chains", "jewelry-care", "jewelry-financing" ] ], [ "diamond-pendants", "Diamond Pendants", "Custom diamond pendants, initials, name pendants, religious pendants, anniversary jewelry, birthday jewelry, and custom diamond pendant design.", "saint-michael-diamond-angel-pendant-catalog.webp", [ "diamond pendant", "custom diamond pendant", "jewelry gifts" ], [ "diamond-crosses", "custom-cad-design", "custom-jewelry" ] ], [ "diamond-crosses", "Diamond Crosses", "Diamond cross pendants and crucifix pendants in yellow gold, white gold, rose gold, 14K gold, 18K gold, lab diamonds, and natural diamonds.", "large-round-diamond-cross-pendant-catalog.webp", [ "diamond cross", "cross pendants", "diamond pendant" ], [ "diamond-pendants", "custom-jewelry", "jewelry-financing" ] ], [ "custom-jewelry", "Custom Jewelry", "Custom jewelry by a private jeweler for rings, pendants, chains, bracelets, earrings, watches, grillz, CAD jewelry design, and diamond consultation.", "custom-dejaun-diamond-name-pendant-catalog.webp", [ "custom jewelry", "custom jeweler", "custom jewelry NYC", "custom grillz" ], [ "custom-cad-design", "private-jeweler", "appointment-only-jeweler" ] ], [ "jewelry-financing", "Jewelry Financing", "Jewelry financing support for engagement rings, diamond tennis chains, tennis bracelets, pendants, watches, and custom jewelry orders.", "don-logo-catalog.webp", [ "jewelry financing", "engagement rings", "luxury jewelry" ], [ "custom-engagement-rings", "diamond-tennis-chains", "diamond-pendants" ] ], [ "diamond-education", "Diamond Education", "Learn diamond grading, the 4Cs, VVS vs VS clarity, lab grown diamonds, natural diamonds, diamond shapes, and buying strategy.", "round-diamond-studs-catalog.webp", [ "diamond education", "how diamonds are graded", "VVS diamonds" ], [ "lab-diamonds-vs-natural-diamonds", "lab-diamond-rings", "natural-diamond-rings" ] ], [ "lab-diamonds-vs-natural-diamonds", "Lab Diamonds vs Natural Diamonds", "Compare lab diamonds vs natural diamonds by origin, price, certification, appearance, resale considerations, and custom jewelry use.", "yellow-gold-oval-pave-engagement-ring-catalog.webp", [ "lab diamonds vs natural diamonds", "lab grown diamonds", "natural diamonds" ], [ "diamond-education", "lab-diamond-rings", "natural-diamond-rings" ] ], [ "jewelry-care", "Jewelry Care", "Jewelry care guidance for engagement rings, diamond chains, tennis bracelets, gold jewelry, watches, pendants, and custom pieces.", "yellow-gold-rope-chain-flat-catalog.webp", [ "how to clean jewelry", "jewelry repair", "fine jewelry" ], [ "diamond-tennis-bracelets", "diamond-pendants", "custom-jewelry" ] ], [ "custom-cad-design", "Custom CAD Design", "Custom CAD design for rings, pendants, initials, nameplates, grillz, chains, bracelets, and one-of-one diamond jewelry.", "custom-st-diamond-initial-pendant-front-catalog.webp", [ "CAD jewelry design", "custom jewelry", "custom jeweler" ], [ "custom-jewelry", "custom-engagement-rings", "diamond-pendants" ] ], [ "nyc-diamond-district-jeweler", "NYC Diamond District Jeweler", "A private jewelry experience for clients who want Diamond District access with a calmer, more personal way to design, source, and buy fine jewelry.", "queen-aurelia-oval-marquise-ring-catalog.webp", [ "NYC jeweler", "Manhattan jeweler", "Diamond District jeweler", "custom jewelry NYC" ], [ "private-jeweler", "appointment-only-jeweler", "custom-engagement-rings" ] ], [ "private-jeweler", "Private Jeweler", "Work one-on-one with a private jeweler for custom pieces, diamond sourcing, engagement rings, tennis chains, pendants, watches, and meaningful gifts.", "medusa-diamond-signet-ring-catalog.webp", [ "private jeweler", "luxury jewelry", "diamond consultation" ], [ "appointment-only-jeweler", "custom-jewelry", "nyc-diamond-district-jeweler" ] ], [ "appointment-only-jeweler", "Appointment Only Jeweler", "Book a relaxed private appointment where your questions, budget, style, timeline, and inspiration can be reviewed without pressure or a rushed showroom setting.", "two-tone-rolex-datejust-diamond-dial-catalog.webp", [ "appointment only jeweler", "private jeweler", "jewelry consultation" ], [ "private-jeweler", "custom-cad-design", "jewelry-financing" ] ], [ "engagement-rings-allentown-pa", "Engagement Rings Allentown PA", "Custom engagement rings for Allentown PA clients with lab grown diamonds, natural diamonds, CAD previews, private consultation, and nationwide shipping.", "engagement-ring-feature-catalog.webp", [ "engagement rings Allentown PA", "custom engagement rings Allentown", "diamond rings Allentown" ], [ "custom-engagement-rings", "lab-diamond-rings", "jewelry-financing" ], "Allentown PA clients" ], [ "engagement-rings-lehigh-valley", "Engagement Rings Lehigh Valley", "Engagement rings for Lehigh Valley clients comparing custom settings, lab diamonds, natural diamonds, wedding bands, financing, and private jeweler guidance.", "queen-aurelia-oval-marquise-ring-catalog.webp", [ "engagement rings Lehigh Valley", "Lehigh Valley jeweler", "custom engagement rings PA" ], [ "engagement-rings-allentown-pa", "custom-engagement-rings", "natural-diamond-rings" ], "Lehigh Valley clients" ], [ "custom-jewelry-nyc", "Custom Jewelry NYC", "Custom jewelry in NYC for engagement rings, pendants, tennis chains, Cuban links, watches, CAD design, diamond sourcing, and private jeweler appointments.", "custom-dejaun-diamond-name-pendant-catalog.webp", [ "custom jewelry NYC", "custom jeweler NYC", "diamond jeweler NYC" ], [ "nyc-diamond-district-jeweler", "private-jeweler", "custom-cad-design" ], "NYC and Manhattan clients" ], [ "custom-jeweler-new-jersey", "Custom Jeweler New Jersey", "Custom jeweler serving New Jersey clients with engagement rings, diamond pendants, tennis bracelets, lab diamonds, natural diamonds, and shipped private orders.", "yellow-gold-diamond-cuban-link-bracelet-catalog.webp", [ "custom jeweler New Jersey", "engagement rings New Jersey", "diamond jeweler NJ" ], [ "custom-engagement-rings", "custom-jewelry", "diamond-tennis-bracelets" ], "New Jersey clients" ], [ "diamond-jeweler-connecticut", "Diamond Jeweler Connecticut", "Diamond jeweler serving Connecticut clients with custom engagement rings, diamond sourcing, tennis bracelets, pendants, CAD design, and insured shipping.", "triple-row-diamond-tennis-bracelet-catalog.webp", [ "diamond jeweler Connecticut", "engagement rings Connecticut", "custom jeweler CT" ], [ "custom-engagement-rings", "diamond-pendants", "lab-diamond-rings" ], "Connecticut clients" ], [ "tri-state-custom-jeweler", "Tri-State Custom Jeweler", "Tri-State custom jeweler serving New York, New Jersey, Connecticut, Pennsylvania, and nationwide clients with custom diamond jewelry and private consultation.", "diamond-banner-catalog.webp", [ "Tri-State custom jeweler", "engagement rings Tri-State area", "diamond jeweler near me" ], [ "custom-jewelry-nyc", "custom-jeweler-new-jersey", "diamond-jeweler-connecticut" ], "Tri-State area clients" ], [ "diamond-jeweler-pennsylvania", "Diamond Jeweler Pennsylvania", "Diamond jeweler serving Pennsylvania clients with engagement rings, lab diamonds, natural diamonds, custom pendants, tennis bracelets, and private jewelry quotes.", "classic-marquise-engagement-ring-catalog.webp", [ "diamond jeweler Pennsylvania", "custom jeweler PA", "engagement rings Pennsylvania" ], [ "engagement-rings-allentown-pa", "engagement-rings-lehigh-valley", "custom-jewelry" ], "Pennsylvania clients" ], [ "free-engagement-ring-consultation", "Free Engagement Ring Consultation", "Free engagement ring consultation for clients comparing lab diamonds, natural diamonds, custom settings, budget, financing, CAD design, and private jeweler guidance.", "queen-aurelia-oval-marquise-ring-catalog.webp", [ "free engagement ring consultation", "engagement ring consultation", "custom engagement ring quote" ], [ "custom-engagement-rings", "lab-diamond-rings", "engagement-rings-allentown-pa" ], "serious engagement ring buyers" ], [ "lab-diamond-engagement-rings-allentown", "Lab Diamond Engagement Rings Allentown", "Lab diamond engagement rings for Allentown clients who want size, sparkle, certification, custom CAD settings, and private jeweler quote guidance.", "yellow-gold-oval-pave-engagement-ring-catalog.webp", [ "lab diamond engagement rings Allentown", "lab diamond rings Allentown PA", "engagement rings Allentown" ], [ "free-engagement-ring-consultation", "engagement-rings-allentown-pa", "lab-diamond-rings" ], "Allentown lab diamond clients" ], [ "private-jeweler-allentown", "Private Jeweler Allentown", "Private jeweler serving Allentown clients with engagement rings, diamond sourcing, custom pendants, tennis bracelets, CAD design, and appointment-based consultation.", "medusa-diamond-signet-ring-catalog.webp", [ "private jeweler Allentown", "custom jeweler Allentown", "diamond jeweler Allentown" ], [ "engagement-rings-allentown-pa", "diamond-jeweler-pennsylvania", "custom-jewelry" ], "Allentown private jewelry clients" ], [ "custom-engagement-rings-nyc", "Custom Engagement Rings NYC", "Custom engagement rings in NYC with lab grown diamonds, natural diamonds, CAD design, private diamond sourcing, and appointment-only jeweler guidance.", "engagement-ring-feature-catalog.webp", [ "custom engagement rings NYC", "engagement rings NYC", "NYC engagement ring jeweler" ], [ "custom-jewelry-nyc", "nyc-diamond-district-jeweler", "free-engagement-ring-consultation" ], "NYC engagement ring clients" ], [ "lab-diamond-engagement-rings-nyc", "Lab Diamond Engagement Rings NYC", "Lab diamond engagement rings for NYC and Diamond District clients comparing certified CVD diamonds, custom settings, ring size, metal, CAD design, and private jeweler sourcing.", "yellow-gold-oval-pave-engagement-ring-catalog.webp", [ "lab diamond engagement rings NYC", "lab grown diamond rings NYC", "CVD engagement rings NYC" ], [ "custom-engagement-rings-nyc", "lab-diamond-rings", "select-diamond" ], "NYC lab diamond engagement ring clients" ], [ "custom-diamond-pendants-nyc", "Custom Diamond Pendants NYC", "Custom diamond pendants in NYC including name pendants, initials, crosses, religious pendants, CAD pendant design, and lab or natural diamond options.", "custom-dejaun-diamond-name-pendant-catalog.webp", [ "custom diamond pendants NYC", "diamond pendant NYC", "custom name pendant NYC" ], [ "diamond-pendants", "custom-jewelry-nyc", "custom-cad-design" ], "NYC custom pendant clients" ], [ "tennis-bracelets-allentown-pa", "Tennis Bracelets Allentown PA", "Diamond tennis bracelets for Allentown PA and Lehigh Valley clients with custom carat weight, lab-grown diamond options, gold color, bracelet length, and private quote support.", "triple-row-diamond-tennis-bracelet-catalog.webp", [ "tennis bracelets Allentown PA", "diamond tennis bracelet Allentown", "lab diamond bracelet Lehigh Valley" ], [ "diamond-tennis-bracelets", "diamond-jeweler-pennsylvania", "engagement-rings-allentown-pa" ], "Allentown tennis bracelet clients" ], [ "cvd-lab-grown-diamond-jewelry", "CVD Lab-Grown Diamond Jewelry", "Shop and request CVD lab-grown diamond jewelry including engagement rings, tennis bracelets, earrings, pendants, and rings from the live supplier catalog.", "live-diamond-selection-catalog.webp", [ "CVD lab grown diamond jewelry", "lab-grown diamond jewelry", "CVD diamond rings" ], [ "select-diamond", "lab-diamond-rings", "lab-diamonds-vs-natural-diamonds" ], "lab-grown diamond jewelry shoppers" ], [ "diamond-rings-near-me", "Diamond Rings Near Me", "Diamond rings near me search page for clients looking for engagement rings, lab diamonds, natural diamonds, custom settings, and private jeweler quotes.", "classic-marquise-engagement-ring-catalog.webp", [ "diamond rings near me", "engagement rings near me", "custom rings near me" ], [ "free-engagement-ring-consultation", "custom-engagement-rings", "lab-diamond-rings" ], "local diamond ring shoppers" ], [ "engagement-rings-new-jersey", "Engagement Rings New Jersey", "Engagement rings for New Jersey clients with custom settings, lab diamonds, natural diamonds, private consultation, financing options, and insured delivery.", "queen-aurelia-oval-marquise-ring-catalog.webp", [ "engagement rings New Jersey", "custom engagement rings NJ", "diamond rings New Jersey" ], [ "custom-jeweler-new-jersey", "free-engagement-ring-consultation", "lab-diamond-rings" ], "New Jersey engagement ring clients" ], [ "engagement-rings-connecticut", "Engagement Rings Connecticut", "Engagement rings for Connecticut clients comparing lab diamonds, natural diamonds, CAD settings, private jeweler consultation, and nationwide shipping.", "white-gold-marquise-pave-engagement-ring-catalog.webp", [ "engagement rings Connecticut", "custom engagement rings CT", "diamond rings Connecticut" ], [ "diamond-jeweler-connecticut", "free-engagement-ring-consultation", "natural-diamond-rings" ], "Connecticut engagement ring clients" ], [ "custom-jeweler-florida", "Custom Jeweler for Florida Clients", "Custom engagement rings, CVD lab-grown diamonds, diamond jewelry, CAD design, virtual private consultation, and insured shipping for Florida clients. The Don Jewelers serves Florida remotely and does not represent this page as a Florida storefront.", "queen-aurelia-oval-marquise-ring-catalog.webp", [ "custom jeweler Florida", "custom engagement rings Florida", "lab grown diamonds Florida" ], [ "custom-engagement-rings", "cvd-lab-grown-diamond-jewelry", "jewelry-financing" ], "Florida clients by virtual consultation and insured shipping" ], [ "engagement-ring-consultation-easton-bethlehem", "Engagement Ring Consultation Easton & Bethlehem", "Private engagement ring consultation for Easton and Bethlehem PA clients comparing diamonds, custom settings, CAD design, ring size, budget, and proposal timing.", "queen-aurelia-oval-marquise-ring-catalog.webp", [ "engagement rings Easton PA", "engagement rings Bethlehem PA", "private jeweler Easton Bethlehem" ], [ "engagement-rings-lehigh-valley", "free-engagement-ring-consultation", "custom-engagement-rings" ], "Easton and Bethlehem engagement ring clients" ], [ "custom-jewelry-project-gallery", "Custom Jewelry Project Gallery", "Explore original custom engagement rings, pendants, bracelets, initials, wedding sets, and one-of-one jewelry inspiration from The Don Jewelers.", "custom-dejaun-diamond-name-pendant-catalog.webp", [ "custom jewelry projects", "custom jewelry gallery", "custom jeweler portfolio" ], [ "custom-jewelry", "custom-cad-design", "custom-orders" ], "custom jewelry clients" ], [ "the-don-jewelers", "The Don Jewelers", "Official page for The Don Jewelers, a private custom jeweler for engagement rings, diamond jewelry, tennis chains, pendants, CAD design, and jewelry consultation.", "don-logo-catalog.webp", [ "The Don Jewelers", "Don Jewelers", "The Don Jewelers jewelry" ], [ "the-don-jewelers-and-jewelry", "custom-engagement-rings", "free-engagement-ring-consultation" ], "clients searching The Don Jewelers" ], [ "the-don-jewelers-and-jewelry", "The Don Jewelers & Jewelry", "Official business page for The Don Jewelers & Jewelry with verified contact details, Google Business Profile, private jeweler service areas, and custom jewelry consultation.", "yellow-gold-diamond-cuban-link-bracelet-catalog.webp", [ "The Don Jewelers and Jewelry", "The Don Jewelers & Jewelry", "Don Jewelers and Jewelry" ], [ "the-don-jewelers", "tri-state-custom-jeweler", "custom-jewelry" ], "clients searching the official business name" ], [ "don-jewelers-nyc", "Don Jewelers NYC", "Don Jewelers NYC search page for clients looking for The Don Jewelers & Jewelry, custom engagement rings, diamond sourcing, and private jewelry consultation.", "diamond-banner-catalog.webp", [ "Don Jewelers NYC", "The Don Jewelers NYC", "NYC Don Jewelers" ], [ "custom-jewelry-nyc", "nyc-diamond-district-jeweler", "custom-engagement-rings-nyc" ], "NYC brand search clients" ], [ "the-don-jewelers-engagement-rings", "The Don Jewelers Engagement Rings", "Engagement ring page for The Don Jewelers with lab diamonds, natural diamonds, custom settings, CAD design, private consultation, and proposal jewelry guidance.", "engagement-ring-feature-catalog.webp", [ "The Don Jewelers engagement rings", "Don Jewelers engagement ring", "The Don Jewelers rings" ], [ "custom-engagement-rings", "free-engagement-ring-consultation", "diamond-rings-near-me" ], "engagement ring clients searching the brand" ], [ "custom-engagement-ring-process", "Custom Engagement Ring Process", "A step-by-step guide to choosing a center diamond, setting, metal, basket, prongs, band, ring size, CAD review, and private custom quote.", "queen-aurelia-oval-marquise-ring-catalog.webp", [ "custom engagement ring process", "how to design a custom engagement ring", "CAD engagement ring" ], [ "start-custom-ring-design", "free-engagement-ring-consultation", "engagement-ring-cost-guide" ], "custom engagement ring buyers" ], [ "engagement-ring-cost-guide", "Engagement Ring Cost Guide", "Compare diamond type, carat, shape, certification, metal, setting, side stones, labor, CAD, wedding band pairing, and custom quote factors.", "yellow-gold-oval-pave-engagement-ring-catalog.webp", [ "engagement ring cost", "custom engagement ring price", "lab diamond ring cost" ], [ "custom-engagement-ring-process", "lab-diamond-buying-guide", "jewelry-financing" ], "budget-focused engagement ring buyers" ], [ "lab-diamond-buying-guide", "Lab Diamond Buying Guide", "Guide to CVD lab diamond buying for engagement rings and jewelry, including certificate, carat, shape, color, clarity, cut, video, and setting fit.", "live-diamond-selection-catalog.webp", [ "lab diamond buying guide", "CVD lab diamond engagement ring", "lab grown diamond ring guide" ], [ "select-diamond", "lab-diamond-rings", "lab-diamonds-vs-natural-diamonds" ], "lab diamond buyers" ], [ "private-jeweler-vs-retail-store", "Private Jeweler vs Retail Store", "Compare private jeweler consultation with retail jewelry shopping for custom engagement rings, diamond sourcing, CAD design, and quote-first buying.", "medusa-diamond-signet-ring-catalog.webp", [ "private jeweler vs retail store", "private jeweler engagement ring", "custom jeweler consultation" ], [ "private-jeweler", "appointment-only-jeweler", "custom-engagement-rings" ], "buyers comparing jewelers" ], [ "service-areas", "Private Jeweler Service Areas", "Explore organized private jeweler service areas across New York, Pennsylvania, New Jersey, Connecticut, Ohio, Florida, the Tri-State region, and nationwide virtual consultation with insured shipping.", "diamond-banner-catalog.webp", [ "private jeweler service areas", "custom jeweler near me", "nationwide custom jewelry" ], [ "tri-state-custom-jeweler", "diamond-jeweler-pennsylvania", "custom-jeweler-new-jersey" ], "regional and nationwide jewelry clients" ], [ "custom-jeweler-syracuse-ny", "Custom Jeweler Syracuse NY", "Private custom jewelry service for Syracuse and Central New York clients seeking engagement rings, certified diamonds, CAD design, pendants, earrings, and insured delivery.", "queen-aurelia-oval-marquise-ring-catalog.webp", [ "custom jeweler Syracuse NY", "engagement rings Syracuse", "diamond jeweler Central New York" ], [ "custom-jeweler-new-york-state", "custom-engagement-rings", "select-diamond" ], "Syracuse and Central New York clients" ], [ "custom-jeweler-floral-park-ny", "Custom Jeweler Floral Park NY", "Custom engagement rings and fine jewelry for Floral Park, Queens, Nassau County, and western Long Island clients with private consultation, CAD review, and diamond sourcing.", "engagement-ring-feature-catalog.webp", [ "custom jeweler Floral Park NY", "engagement rings Floral Park", "diamond jeweler Nassau County" ], [ "custom-jeweler-long-island-ny", "custom-engagement-rings-nyc", "free-engagement-ring-consultation" ], "Floral Park and western Long Island clients" ], [ "custom-jeweler-long-island-ny", "Custom Jeweler Long Island NY", "Private jeweler service for Long Island clients comparing custom engagement rings, lab-grown or natural diamonds, wedding bands, pendants, earrings, and insured delivery.", "classic-marquise-engagement-ring-catalog.webp", [ "custom jeweler Long Island", "engagement rings Long Island", "diamond jeweler Nassau Suffolk" ], [ "custom-jeweler-floral-park-ny", "custom-jeweler-new-york-state", "lab-diamond-rings" ], "Nassau and Suffolk County clients" ], [ "custom-jeweler-new-york-state", "Custom Jeweler New York State", "Private custom jewelry and diamond sourcing for clients across New York State, including NYC, Long Island, Syracuse, Central New York, and nationwide remote consultation.", "diamond-banner-catalog.webp", [ "custom jeweler New York State", "New York diamond jeweler", "custom engagement rings New York" ], [ "custom-jeweler-syracuse-ny", "custom-jeweler-long-island-ny", "nyc-diamond-district-jeweler" ], "New York State clients" ], [ "custom-jeweler-philadelphia-pa", "Custom Jeweler Philadelphia PA", "Custom engagement rings, certified diamonds, pendants, tennis bracelets, earrings, and CAD design for Philadelphia-area clients through private consultation and insured delivery.", "yellow-gold-oval-pave-engagement-ring-catalog.webp", [ "custom jeweler Philadelphia PA", "engagement rings Philadelphia", "diamond jeweler Philadelphia" ], [ "diamond-jeweler-pennsylvania", "custom-engagement-rings", "jewelry-financing" ], "Philadelphia and southeastern Pennsylvania clients" ], [ "custom-jeweler-pennsylvania", "Custom Jeweler Across Pennsylvania", "Statewide private jeweler service for Pennsylvania clients from Allentown and the Lehigh Valley to Philadelphia, Harrisburg, Scranton, Pittsburgh, and surrounding communities.", "diamond-banner-catalog.webp", [ "custom jeweler Pennsylvania", "engagement rings PA", "diamond jeweler Pennsylvania" ], [ "engagement-rings-allentown-pa", "custom-jeweler-philadelphia-pa", "diamond-jeweler-pennsylvania" ], "clients across Pennsylvania" ], [ "custom-jewelry-pennsylvania", "Custom Jewelry Pennsylvania", "Design custom jewelry in Pennsylvania with private consultation, CAD planning, GIA or IGI certified diamonds, insured nationwide shipping, and clear quote support.", "medusa-diamond-signet-ring-catalog.webp", [ "custom jewelry Pennsylvania", "custom jeweler PA", "certified diamonds Pennsylvania" ], [ "custom-jeweler-pennsylvania", "diamond-jewelry-pennsylvania", "custom-orders" ], "Pennsylvania custom jewelry clients" ], [ "jewelry-store-easton-pa", "Jewelry Store Easton PA", "A private jewelry-store alternative for Easton PA clients seeking engagement rings, custom jewelry, certified diamonds, appointments, and insured delivery.", "engagement-ring-feature-catalog.webp", [ "jewelry store Easton PA", "Easton jeweler", "diamond jewelry Easton" ], [ "engagement-rings-easton-pa", "engagement-ring-consultation-easton-bethlehem", "custom-jewelry-pennsylvania" ], "Easton PA jewelry clients" ], [ "engagement-rings-easton-pa", "Engagement Rings Easton PA", "Shop or design engagement rings for Easton PA with lab-grown or natural diamonds, CAD settings, ring-sizing guidance, financing options, and private consultation.", "queen-aurelia-oval-marquise-ring-catalog.webp", [ "engagement rings Easton PA", "custom engagement rings Easton", "diamond rings Easton" ], [ "jewelry-store-easton-pa", "start-custom-ring-design", "select-diamond" ], "Easton PA engagement ring clients" ], [ "diamond-jewelry-pennsylvania", "Diamond Jewelry Pennsylvania", "Diamond jewelry for Pennsylvania clients including engagement rings, pendants, earrings, tennis bracelets, certified stones, custom design, and insured shipping.", "diamond-banner-catalog.webp", [ "diamond jewelry Pennsylvania", "diamond jeweler PA", "custom diamond jewelry" ], [ "custom-jewelry-pennsylvania", "diamond-jeweler-pennsylvania", "products" ], "Pennsylvania diamond jewelry clients" ], [ "diamond-district-custom-jewelry-nyc", "Diamond District Custom Jewelry NYC", "Create Diamond District custom jewelry in NYC with one-to-one design guidance, CAD approval, certified diamond sourcing, secure checkout, and nationwide service.", "custom-dejaun-diamond-name-pendant-catalog.webp", [ "Diamond District custom jewelry", "custom jewelry NYC", "private jeweler Manhattan" ], [ "nyc-diamond-district-jeweler", "custom-jewelry-nyc", "custom-orders" ], "NYC custom jewelry clients" ], [ "custom-jeweler-northern-new-jersey", "Custom Jeweler Northern New Jersey", "Private custom jewelry service for Northern New Jersey clients seeking engagement rings, certified diamonds, pendants, earrings, CAD design, and appointment guidance.", "custom-dejaun-diamond-name-pendant-catalog.webp", [ "custom jeweler Northern New Jersey", "engagement rings North Jersey", "diamond jeweler NJ" ], [ "custom-jeweler-new-jersey", "engagement-rings-new-jersey", "tri-state-custom-jeweler" ], "Northern New Jersey clients" ], [ "custom-jeweler-ohio", "Custom Jeweler Ohio", "Remote private jeweler service for Ohio clients seeking custom engagement rings, CVD lab-grown diamonds, natural diamonds, pendants, earrings, CAD design, and insured shipping.", "queen-aurelia-oval-marquise-ring-catalog.webp", [ "custom jeweler Ohio", "engagement rings Ohio", "diamond jeweler Ohio" ], [ "custom-engagement-rings", "cvd-lab-grown-diamond-jewelry", "jewelry-financing" ], "Ohio clients by virtual consultation and insured shipping" ] ].filter(([slug]) => !/tennis/i.test(slug)), blogTopics = [ "How Much Does a Diamond Tennis Chain Cost?", "Lab Diamonds vs Natural Diamonds", "How to Buy an Engagement Ring", "Best Diamond Shapes", "How Diamonds Are Graded", "How to Clean Jewelry", "What Makes VVS Diamonds Better", "How to Finance Jewelry", "Custom Jewelry Process", "Best Engagement Ring Styles", "How to Choose a Diamond Tennis Bracelet", "14K Gold vs 18K Gold for Custom Jewelry", "White Gold vs Yellow Gold vs Rose Gold", "How to Buy a Diamond Pendant", "What to Know Before Buying a Diamond Cross", "How CAD Jewelry Design Works", "Natural Diamond Buying Guide", "Lab Diamond Ring Buying Guide", "How to Choose Wedding Bands", "Private Jeweler vs Retail Jewelry Store", "NYC Diamond District Jeweler Buying Tips", "Engagement Rings in NYC: What to Know", "Tennis Chains NYC Buying Guide", "Best Jewelry Gifts for Anniversaries", "Best Jewelry Gifts for Birthdays", "How to Design a Custom Diamond Pendant", "Rolex, Cartier, Audemars Piguet and Patek Philippe Watch Buying Notes", "How to Choose Gold Chains", "Cuban Chains Buying Guide", "Diamond Clarity Explained", "Diamond Color Explained", "Diamond Cut Explained", "Diamond Carat Weight Explained", "VVS vs VS Diamonds", "IGI vs GIA Diamond Certificates", "How to Source a Diamond", "Jewelry Repair: What Can Be Fixed?", "How Often Should Jewelry Be Inspected?", "How to Protect Diamond Jewelry", "How to Store Fine Jewelry", "Custom Grillz Buying Guide", "Easton PA Custom Jeweler Guide", "Lehigh Valley Jeweler Guide", "Bethlehem PA Engagement Ring Guide", "Allentown PA Jewelry Buying Guide", "Manhattan Private Jeweler Guide", "How to Plan a Custom Engagement Ring Budget", "Diamond Pendant Size Guide", "Tennis Bracelet Carat Size Guide", "Questions to Ask a Jeweler Before Buying" ].filter(title => !/tennis/i.test(title)), blogImagePool = [ "yellow-gold-cuban-chain-display-catalog.webp", "queen-aurelia-oval-marquise-ring-catalog.webp", "triple-row-diamond-tennis-bracelet-catalog.webp", "large-round-diamond-cross-pendant-catalog.webp", "custom-dejaun-diamond-name-pendant-catalog.webp", "two-tone-rolex-datejust-diamond-dial-catalog.webp", "round-diamond-studs-catalog.webp", "yellow-gold-rope-chain-triple-catalog.webp", "medusa-diamond-signet-ring-catalog.webp", "saint-michael-diamond-angel-pendant-catalog.webp", "yellow-gold-oval-pave-engagement-ring-catalog.webp", "custom-st-diamond-initial-pendant-front-catalog.webp" ], slugify = e => String(e || "").toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), educationPath = e => `education/${e}`, faqPath = e => `faq/${e}`, educationResources = [ {
    slug: "diamond-education",
    title: "Diamond Education",
    eyebrow: "Start Here",
    description: "A private jeweler's overview of diamond quality, certification, lab grown diamonds, natural diamonds, and the details that matter before you buy.",
    image: "live-diamond-selection-catalog.webp",
    keyword: "diamond education",
    productKeyword: "diamond",
    related: [ "what-is-a-diamond", "lab-diamonds-vs-natural-diamonds", "diamond-cut", "certified-diamonds" ],
    quote: "The point of diamond education is not to turn every client into a gemologist. It is to make the buying decision feel clear, calm, and protected.",
    sections: [ [ "Learn the language before the purchase", "Diamonds are often described with grades, reports, abbreviations, and pricing language that can feel intimidating at first. Once you understand cut, color, clarity, carat, certification, and origin, the conversation becomes much more comfortable." ], [ "Look beyond the certificate", "A certificate is important, but it does not replace taste, proportion, setting style, and the way the diamond looks in real life. The best buying process combines paperwork with visual review." ], [ "Use education to narrow the choices", "The goal is not to compare every stone on the market. The goal is to narrow the field to diamonds and jewelry options that fit your budget, style, timeline, and comfort level." ] ],
    faqs: [ [ "Where should I start with diamond education?", "Start with the 4Cs, then learn the difference between lab grown and natural diamonds, certification, and how the stone will be used in the final piece." ], [ "Can a private jeweler explain diamonds before I buy?", "Yes. The Don Jewelers can walk through diamond options, certificates, videos, and custom design details before you commit." ], [ "Do you help beginners?", "Yes. The process is built to be clear for first-time buyers and detailed enough for clients comparing higher-end stones." ] ]
}, {
    slug: "what-is-a-diamond",
    title: "What Is a Diamond?",
    eyebrow: "Diamond Education",
    description: "A clear, jeweler-written guide to what diamonds are, how they form, why cut matters, and how to compare stones with confidence.",
    image: "live-diamond-selection-catalog.webp",
    keyword: "diamond education",
    productKeyword: "diamond",
    related: [ "diamond-cut", "diamond-color", "diamond-clarity", "diamond-carat" ],
    quote: "A diamond is not just a size on paper. The life of the stone is in the cut, the light return, and how it looks in the piece you actually want to wear.",
    sections: [ [ "A diamond, in plain English", "A diamond is crystallized carbon arranged under extreme pressure and heat. That sounds technical, but what matters to a buyer is simpler: a diamond is valued by how beautifully it handles light, how rare its characteristics are, and how well it fits the jewelry being made." ], [ "Natural diamonds and lab grown diamonds", "Natural diamonds form underground over long geological periods. Lab grown diamonds are grown in controlled environments and have the same optical and chemical identity as diamond. The choice is not about one being beautiful and the other not; it is about budget, origin preference, size goals, and the story you want behind the piece." ], [ "Why two diamonds with the same carat can look different", "Carat weight only tells you weight. Cut, measurements, depth, table, polish, symmetry, color, and clarity all influence what your eye sees. A smaller diamond with excellent proportions can look brighter than a heavier diamond that carries weight in the wrong places." ] ],
    faqs: [ [ "Is a lab grown diamond a real diamond?", "Yes. A lab grown diamond is a real diamond with the same basic optical and chemical properties as a mined diamond, but it has a different origin story." ], [ "What should beginners look at first?", "Start with shape, cut quality, budget, and the finished jewelry design. Certification matters, but the stone also has to look right in person or on video." ], [ "Can The Don Jewelers help source a diamond?", "Yes. The Don Jewelers can help compare certified stones, explain tradeoffs, and source diamonds for engagement rings, pendants, earrings, tennis chains, and custom jewelry." ] ]
}, {
    slug: "lab-diamonds-vs-natural-diamonds",
    title: "Lab Diamonds vs Natural Diamonds",
    eyebrow: "Diamond Buying Guide",
    description: "Understand the real differences between lab grown diamonds and natural diamonds before choosing a stone for an engagement ring or custom jewelry.",
    image: "yellow-gold-oval-pave-engagement-ring-catalog.webp",
    keyword: "lab diamonds",
    productKeyword: "diamond",
    related: [ "what-is-a-diamond", "certified-diamonds", "diamond-carat", "engagement-rings" ],
    quote: "The best choice is the one that matches your priorities. Some clients want maximum size for the budget. Others want natural rarity. Both can be done beautifully.",
    sections: [ [ "What is actually different?", "Lab grown and natural diamonds can look identical to the naked eye when quality is comparable. The difference is origin: one is grown in a laboratory, the other formed naturally underground. That origin affects price, availability, and personal preference." ], [ "Where lab diamonds shine", "Lab diamonds often let clients move up in size, color, or clarity without stretching the budget as far. They are especially popular for engagement rings, tennis bracelets, earrings, and statement pieces where visual presence matters." ], [ "Where natural diamonds still matter", "Natural diamonds appeal to clients who value rarity, tradition, and the natural origin of the stone. For some buyers, especially for bridal jewelry, that story is part of the emotional value." ] ],
    comparison: [ [ "Category", "Lab Grown Diamond", "Natural Diamond" ], [ "Origin", "Grown in a controlled environment", "Formed naturally underground" ], [ "Visual look", "Can be visually identical at comparable quality", "Can be visually identical at comparable quality" ], [ "Budget", "Usually more size for the money", "Usually higher cost at the same specs" ], [ "Best for", "Size, value, modern custom jewelry", "Rarity, tradition, natural origin" ] ],
    faqs: [ [ "Can people tell the difference by looking?", "Usually no. Proper testing equipment and certification identify origin, but comparable stones can look the same to the eye." ], [ "Are lab diamonds good for engagement rings?", "Yes. Many clients choose lab diamonds for engagement rings because they can prioritize size, color, and clarity within budget." ], [ "Do you source both?", "Yes. The Don Jewelers can source both lab grown and natural diamonds based on your goals." ] ]
}, {
    slug: "diamond-cut",
    title: "Diamond Cut",
    eyebrow: "The 4Cs",
    description: "Diamond cut explained by a private jeweler: proportions, sparkle, brilliance, and why cut quality often matters more than the number on the tag.",
    image: "live-diamond-selection-catalog.webp",
    keyword: "diamond cut",
    productKeyword: "diamond",
    related: [ "diamond-color", "diamond-clarity", "diamond-carat", "certified-diamonds" ],
    quote: "Cut is where a diamond earns its personality. Color and clarity matter, but cut is what makes the stone wake up.",
    sections: [ [ "Cut is not the same as shape", "Shape is round, oval, emerald, pear, marquise, cushion, radiant, or princess. Cut is how well that shape has been proportioned and finished. A round diamond and an oval diamond are shapes; their brightness depends on cutting decisions." ], [ "Why sparkle changes from stone to stone", "A diamond has to return light back to your eye. If the stone is too deep, too shallow, or poorly proportioned, light leaks out instead of reflecting back. That is why two diamonds with similar paperwork can feel very different." ], [ "How to judge cut in real life", "Look at the diamond in motion. Watch the brightness, contrast, and pattern. A stone should not only look good under jewelry-store lighting; it should still have life in softer, everyday light." ] ],
    faqs: [ [ "Is cut the most important C?", "For many buyers, yes. Cut has a major effect on beauty because it controls light performance." ], [ "Does every shape receive the same cut grade?", "No. Round diamonds have the most standardized cut grading. Fancy shapes need a more hands-on review of measurements and appearance." ], [ "Can you help compare diamond cuts?", "Yes. The Don Jewelers can review stones, measurements, videos, and certificates before you commit." ] ]
}, {
    slug: "diamond-color",
    title: "Diamond Color",
    eyebrow: "The 4Cs",
    description: "A practical guide to diamond color, metal choice, and when paying for a higher color grade is worth it.",
    image: "yellow-canary-diamond-studs-catalog.webp",
    keyword: "diamond color",
    productKeyword: "diamond",
    related: [ "diamond-cut", "diamond-clarity", "diamond-carat", "lab-diamonds-vs-natural-diamonds" ],
    quote: "Color is about balance. The metal, shape, setting, and budget all affect how much color grade you really need.",
    sections: [ [ "What color grades mean", "White diamonds are graded on a scale that usually runs from D, the most colorless, down through warmer grades. Most clients do not need to memorize the whole scale; they need to know what looks clean in the setting they want." ], [ "Metal color changes perception", "Yellow gold and rose gold can be forgiving because the setting already carries warmth. White gold and platinum make body color easier to notice, especially in larger stones." ], [ "Fancy color diamonds", "Yellow, pink, blue, and other fancy color diamonds are judged differently. With fancy colors, the color itself becomes the feature, not something to hide." ] ],
    faqs: [ [ "Is D color always best?", "D color is the highest colorless grade, but it is not always the smartest spend. Many designs look excellent below D when the stone is well chosen." ], [ "Does yellow gold hide diamond warmth?", "It can soften the look of warmer diamonds, especially in certain settings." ], [ "Can you source fancy color diamonds?", "Yes. Fancy color options can be discussed by budget, shape, intensity, and timing." ] ]
}, {
    slug: "diamond-clarity",
    title: "Diamond Clarity",
    eyebrow: "The 4Cs",
    description: "Clarity explained without the confusion: VVS, VS, eye-clean diamonds, and what actually matters once the stone is set.",
    image: "round-diamond-studs-catalog.webp",
    keyword: "diamond clarity",
    productKeyword: "diamond",
    related: [ "diamond-cut", "diamond-color", "diamond-carat", "certified-diamonds" ],
    quote: "Clarity should protect beauty, not drain the budget for something the eye cannot appreciate.",
    sections: [ [ "What clarity measures", "Clarity describes internal inclusions and surface characteristics. Higher clarity means fewer or less visible characteristics under magnification, but the key question is whether anything distracts from the stone's beauty." ], [ "VVS, VS, and eye-clean stones", "VVS diamonds are very clean under magnification. VS diamonds can also look completely clean to the eye and often offer strong value. For many pieces, an eye-clean diamond is the sweet spot." ], [ "When clarity matters more", "Clarity becomes more important in step cuts like emerald and asscher shapes because their broad facets show the inside of the stone more clearly. Brilliant cuts can hide inclusions better." ] ],
    faqs: [ [ "Is VVS always worth it?", "VVS is beautiful, but it is not always necessary. The right choice depends on shape, size, budget, and how visible the inclusions are." ], [ "What does eye-clean mean?", "Eye-clean means no distracting inclusions are visible to the naked eye in normal viewing." ], [ "Can you help avoid bad inclusions?", "Yes. The Don Jewelers can review stone plots, videos, and photos before sourcing." ] ]
}, {
    slug: "diamond-carat",
    title: "Diamond Carat",
    eyebrow: "The 4Cs",
    description: "Carat weight explained with practical buying advice for engagement rings, pendants, earrings, tennis chains, and bracelets.",
    image: "queen-aurelia-oval-marquise-ring-catalog.webp",
    keyword: "diamond carat",
    productKeyword: "diamond",
    related: [ "diamond-cut", "diamond-color", "diamond-clarity", "engagement-rings" ],
    quote: "Carat is weight, not magic. The smartest stone is the one that gives you the look you want without sacrificing life.",
    sections: [ [ "Carat is weight", "Carat tells you how much a diamond weighs. It does not automatically tell you how large the diamond will look from the top, because shape and proportions affect spread." ], [ "Why measurements matter", "Two one-carat diamonds can face up differently. A well-proportioned stone can look balanced and bright, while another may hide weight in depth." ], [ "Total carat weight", "For tennis chains, bracelets, earrings, and multi-stone pieces, total carat weight describes all diamonds combined. Pointer size and layout affect the finished look just as much as the total number." ] ],
    faqs: [ [ "Does higher carat always look bigger?", "Not always. Shape and measurements affect how large a diamond appears." ], [ "What is total carat weight?", "Total carat weight is the combined weight of all diamonds in a piece." ], [ "Can you build around a target carat size?", "Yes. The Don Jewelers can source or design around a target size and budget." ] ]
}, {
    slug: "certified-diamonds",
    title: "Certified Diamonds",
    eyebrow: "Diamond Paperwork",
    description: "What diamond certificates mean, how IGI and GIA reports help, and why paperwork should support the buying decision rather than replace your eye.",
    image: "live-diamond-selection-catalog.webp",
    keyword: "certified diamonds",
    productKeyword: "diamond",
    related: [ "diamond-cut", "diamond-clarity", "lab-diamonds-vs-natural-diamonds", "diamond-carat" ],
    quote: "A certificate is the map. The diamond is still the destination.",
    sections: [ [ "What a certificate tells you", "A diamond report records measurements, carat weight, color, clarity, proportions, polish, symmetry, fluorescence, and origin details when applicable. It gives you a common language for comparison." ], [ "IGI and GIA", "GIA is deeply respected for natural diamonds, while IGI is widely used for lab grown diamonds. Both can be useful, but the stone still has to be reviewed visually." ], [ "Why paperwork is not the whole story", "Certificates do not fully capture beauty, personality, or how a diamond looks in a setting. Videos, photos, measurements, and a jeweler's review help complete the picture." ] ],
    faqs: [ [ "Should I buy only certified diamonds?", "For important diamonds, certification is strongly recommended because it protects clarity around specs and origin." ], [ "Is IGI good for lab diamonds?", "IGI is widely used for lab grown diamonds and can be useful for comparing stones." ], [ "Can you review a certificate?", "Yes. You can send a certificate or stock number for review before a custom order." ] ]
}, {
    slug: "nyc-jewelers",
    title: "NYC Jewelers",
    eyebrow: "New York Jewelry Guide",
    description: "How to choose an NYC jeweler, what to ask before buying, and why private guidance can make the Diamond District feel easier.",
    image: "queen-aurelia-oval-marquise-ring-catalog.webp",
    keyword: "NYC jeweler",
    productKeyword: "custom",
    related: [ "diamond-district", "custom-jewelry", "engagement-rings", "jewelry-financing" ],
    quote: "The right jeweler should make you feel informed, not rushed.",
    sections: [ [ "What makes a good NYC jeweler", "A good jeweler listens first. Before discussing price, they should understand the piece, budget, timeline, stone preference, and how the jewelry will be worn." ], [ "Private jeweler vs showroom shopping", "Showrooms can be useful, but they can also feel fast and crowded. A private jeweler gives you room to compare options without pressure." ], [ "Working beyond New York", "The Don Jewelers primarily serves the tri-state area and works with clients nationwide through Zoom, FaceTime, video chat, insured shipping, and clear communication." ] ],
    faqs: [ [ "Do you work with NYC clients?", "Yes. NYC, Manhattan, Diamond District, New Jersey, Pennsylvania, and nationwide clients can work with The Don Jewelers." ], [ "Can appointments happen remotely?", "Yes. Zoom, FaceTime, and video chat are available for clients outside the area." ], [ "Can you help with custom jewelry?", "Yes. Custom jewelry, CAD design, diamond sourcing, and private consultations are available." ] ]
}, {
    slug: "diamond-district",
    title: "NYC Diamond District",
    eyebrow: "New York Jewelry Guide",
    description: "A buyer-friendly guide to the NYC Diamond District, private sourcing, appointment-based jewelry buying, and how to avoid feeling rushed.",
    image: "medusa-diamond-signet-ring-catalog.webp",
    keyword: "Diamond District jeweler",
    productKeyword: "diamond",
    related: [ "nyc-jewelers", "certified-diamonds", "engagement-rings", "custom-jewelry" ],
    quote: "The Diamond District has access. The key is having someone help you slow it down and make sense of the options.",
    sections: [ [ "Why the Diamond District matters", "The Diamond District is known for access to diamonds, setters, designers, manufacturers, and jewelry professionals. That access can be powerful when guided properly." ], [ "What buyers should avoid", "Avoid rushing into a stone because it sounds like a deal. Compare certificates, videos, measurements, return terms, production details, and the finished design plan." ], [ "How private sourcing helps", "Private sourcing narrows the field. Instead of sorting through everything, you review diamonds and designs that fit your budget and taste." ] ],
    faqs: [ [ "Do I need to visit the Diamond District in person?", "Not always. Many decisions can be handled through video, photos, certificates, and private consultation." ], [ "Can you source diamonds from NYC?", "Yes. Diamond sourcing can be arranged around shape, carat, color, clarity, certification, and budget." ], [ "Do you serve nationwide clients?", "Yes. Clients across the United States can work remotely with insured shipping." ] ]
}, {
    slug: "engagement-rings",
    title: "Engagement Rings",
    eyebrow: "Bridal Jewelry",
    description: "A practical engagement ring guide covering diamond shape, setting style, metal choice, budget, and custom design.",
    image: "pink-oval-engagement-ring-catalog.webp",
    keyword: "engagement rings",
    productKeyword: "engagement",
    related: [ "diamond-cut", "lab-diamonds-vs-natural-diamonds", "diamond-carat", "jewelry-financing" ],
    quote: "An engagement ring should feel like the person wearing it, not like a copy of what everyone else bought.",
    sections: [ [ "Start with style", "Before comparing certificates, look at the style: solitaire, halo, three-stone, hidden halo, pavé, vintage, bezel, or custom. The setting shapes the personality of the ring." ], [ "Choose the diamond thoughtfully", "Shape, cut, color, clarity, carat, and certification all matter. The best engagement ring balances the center stone with the setting and the hand that will wear it." ], [ "Think about the wedding band early", "A beautiful engagement ring should also make sense next to a wedding band. Some settings sit flush easily, while others need a custom curved or contoured band." ] ],
    faqs: [ [ "Can you build a custom engagement ring?", "Yes. The Don Jewelers can help with CAD design, diamond sourcing, metal choice, and production." ], [ "Do you offer lab and natural diamonds?", "Yes. Both lab grown and natural diamonds are available depending on preference and budget." ], [ "Can I start with inspiration photos?", "Yes. Photos are one of the best ways to begin a custom ring conversation." ] ]
}, {
    slug: "tennis-chains",
    title: "Diamond Tennis Chains",
    eyebrow: "Diamond Chains",
    description: "Learn how diamond tennis chains are priced, what pointer size means, and how to choose length, metal, clasp, and diamond type.",
    image: "triple-row-diamond-tennis-bracelet-catalog.webp",
    keyword: "diamond tennis chain",
    productKeyword: "tennis chain",
    related: [ "tennis-bracelets", "diamond-carat", "certified-diamonds", "jewelry-financing" ],
    quote: "A good tennis chain should sit right, move right, and feel secure. The details matter because the piece is meant to be worn.",
    sections: [ [ "Pointer size and total carat weight", "Pointer size describes the approximate size of each diamond. Total carat weight adds up every stone in the chain. Both affect price and visual presence." ], [ "Metal and length", "White gold, yellow gold, rose gold, 14K, and 18K all create a different look and feel. Length changes how the chain sits and how much diamond weight is needed." ], [ "Clasp and build quality", "A tennis chain needs a secure clasp and strong construction. Beauty matters, but security matters just as much on a high-value piece." ] ],
    faqs: [ [ "Can I build a custom tennis chain?", "Yes. You can choose pointer size, length, metal, diamond type, and clasp style." ], [ "Are lab diamonds available?", "Yes. Lab grown and natural diamond options can be discussed." ], [ "What affects tennis chain price?", "Diamond size, total carat weight, metal, length, clasp style, and labor all affect price." ] ]
}, {
    slug: "tennis-bracelets",
    title: "Diamond Tennis Bracelets",
    eyebrow: "Diamond Bracelets",
    description: "A jeweler's guide to diamond tennis bracelets, including carat weight, flexibility, clasp security, metal choice, and everyday wear.",
    image: "diamond-bracelet-catalog.webp",
    keyword: "diamond tennis bracelet",
    productKeyword: "tennis bracelet",
    related: [ "tennis-chains", "diamond-carat", "jewelry-care", "jewelry-financing" ],
    quote: "The best tennis bracelets feel effortless on the wrist, but they are built with a lot of quiet engineering.",
    sections: [ [ "Fit and comfort", "A tennis bracelet should move comfortably without sliding too far down the hand. Fit affects both comfort and security." ], [ "Carat weight and layout", "Total carat weight matters, but stone size and spacing control the finished look. A bracelet can be delicate, bold, or somewhere in between." ], [ "Clasp security", "A secure clasp is essential. For daily wear, ask about safety features and have the bracelet inspected periodically." ] ],
    faqs: [ [ "Can tennis bracelets be made custom?", "Yes. Metal, diamond type, carat weight, length, and clasp style can be selected." ], [ "Can I wear a tennis bracelet daily?", "Many clients do, but it should be worn responsibly and inspected." ], [ "Do you offer financing?", "Financing may be available through third-party providers depending on approval." ] ]
}, {
    slug: "pendants",
    title: "Diamond Pendants",
    eyebrow: "Custom Pendants",
    description: "A guide to diamond pendants, initials, name pieces, religious pendants, and custom designs that feel personal and wearable.",
    image: "saint-michael-diamond-angel-pendant-catalog.webp",
    keyword: "diamond pendant",
    productKeyword: "pendant",
    related: [ "custom-jewelry", "gold-jewelry", "certified-diamonds", "jewelry-financing" ],
    quote: "A pendant sits close to the heart. That is why the best ones usually mean something.",
    sections: [ [ "Start with meaning", "Initials, names, crosses, icons, numbers, and symbols all carry a story. The best pendant starts with what the piece is supposed to say." ], [ "Choose scale carefully", "Size affects cost, comfort, visibility, and how the pendant works with a chain. A bold piece needs enough structure; a daily piece needs balance." ], [ "CAD design helps", "For custom pendants, CAD previews help confirm proportions, stone layout, bail size, and the overall feel before production." ] ],
    faqs: [ [ "Can you design a custom pendant?", "Yes. Custom pendant design, CAD, diamond layout, and metal options are available." ], [ "Can I use initials or names?", "Yes. Initial pendants, name pendants, and symbolic designs can be created." ], [ "Can you help choose a chain?", "Yes. Chain style, length, and strength should match the pendant." ] ]
}, {
    slug: "gold-jewelry",
    title: "Gold Jewelry",
    eyebrow: "Fine Jewelry Materials",
    description: "Understand 14K, 18K, yellow gold, white gold, rose gold, and how to choose the right metal for custom jewelry.",
    image: "yellow-gold-cuban-link-chain-catalog.webp",
    keyword: "gold jewelry",
    productKeyword: "gold",
    related: [ "pendants", "custom-jewelry", "jewelry-care", "tennis-chains" ],
    quote: "Gold choice is not just color. It affects durability, feel, maintenance, and the mood of the entire piece.",
    sections: [ [ "14K vs 18K", "14K gold is durable and practical for many everyday pieces. 18K gold has a richer gold content and a deeper luxury feel, but it can be softer depending on the design." ], [ "Yellow, white, and rose gold", "Yellow gold feels classic and warm. White gold gives a crisp diamond-forward look. Rose gold adds softness and warmth with a distinct personality." ], [ "Match metal to lifestyle", "Rings and bracelets take more impact than pendants. If a piece will be worn daily, durability should be part of the conversation." ] ],
    faqs: [ [ "Is 14K or 18K better?", "Neither is automatically better. 14K is practical and durable; 18K has a richer gold feel." ], [ "Can custom jewelry be made in different gold colors?", "Yes. Yellow gold, white gold, rose gold, and platinum options can be discussed." ], [ "Does gold price change?", "Yes. Gold pricing can change with market conditions and piece weight." ] ]
}, {
    slug: "jewelry-financing",
    title: "Jewelry Financing",
    eyebrow: "Buying Options",
    description: "A $500 credit is available on qualifying custom jewelry purchases of $2,500 or more when financed, subject to applicable terms and provider eligibility.",
    image: "don-logo-catalog.webp",
    keyword: "jewelry financing",
    productKeyword: "jewelry",
    related: [ "engagement-rings", "tennis-chains", "tennis-bracelets", "custom-jewelry" ],
    quote: "Financing should make the purchase clearer, not more confusing.",
    sections: [ [ "$500 financed custom-jewelry credit", "Receive a $500 credit on qualifying custom jewelry purchases of $2,500 or more when financed, subject to applicable terms. Confirm eligibility and the final quote before ordering. Financing depends on actual provider availability and customer eligibility." ], [ "How Buy Now, Pay Later works", "Add an eligible item to cart and continue to secure Stripe Checkout. If an eligible provider is available, select it, review the payment schedule and disclosures, then apply. Approval is handled by the provider, not The Don Jewelers." ], [ "Affirm", "Affirm may offer pay-over-time plans for eligible purchases. Available terms, interest or APR, required down payment, and total cost are shown by Affirm before acceptance." ], [ "Klarna", "Klarna may offer installment or pay-later choices for eligible purchases. The schedule, any fees or interest, and first payment timing appear before acceptance." ], [ "Afterpay", "Afterpay may divide an eligible purchase into scheduled installments. The schedule, initial payment, spending limit, and late-fee rules are provided before acceptance." ], [ "Eligibility and approval", "Provider availability can vary by order amount, location, currency, device, customer history, and Stripe eligibility. Financing logos explain possible options; they do not promise approval." ], [ "Payments, returns, and custom orders", "Payments are managed through the selected provider. Refunds and cancellations follow the store return policy and provider timing. Custom work may require a deposit and have different cancellation limits." ], [ "Questions before applying", "Call (484) 761-2008 or book a private consultation. The Don Jewelers can explain the purchase process but does not make credit decisions or change provider terms." ] ],
    faqs: [ [ "Is financing guaranteed?", "No. Financing depends on third-party provider approval." ], [ "Can financing be used for custom jewelry?", "It may be available depending on the provider, purchase amount, and order details." ], [ "Can I ask questions before applying?", "Yes. The Don Jewelers can explain available purchase paths before you move forward." ] ]
}, {
    slug: "custom-jewelry",
    title: "Custom Jewelry",
    eyebrow: "Custom Design",
    description: "How custom jewelry works from idea to CAD design, diamond sourcing, production, approval, and finished piece.",
    image: "custom-dejaun-diamond-name-pendant-catalog.webp",
    keyword: "custom jewelry",
    productKeyword: "custom",
    related: [ "pendants", "engagement-rings", "gold-jewelry", "jewelry-financing" ],
    quote: "Custom jewelry is personal. The process should feel organized enough to trust and creative enough to enjoy.",
    sections: [ [ "Bring the idea", "A custom project can start with a sketch, a photo, a name, a symbol, a stone, or a loose concept. The first step is understanding what the piece should mean and how it should be worn." ], [ "CAD and approvals", "CAD design helps translate the idea into structure. This is where proportions, stone placement, bail size, ring size, and design details can be reviewed before production." ], [ "Production and finishing", "After approval, the piece moves through production, setting, polishing, and quality review. Custom timelines vary by complexity and sourcing." ] ],
    faqs: [ [ "Can you make one-of-one jewelry?", "Yes. The Don Jewelers works on custom rings, pendants, chains, bracelets, earrings, and other personal pieces." ], [ "Do I need a finished design before contacting you?", "No. Inspiration photos and a rough direction are enough to start." ], [ "Can CAD be used before production?", "Yes. CAD is available when the design requires technical approval." ] ]
} ];

function buildBlogArticle(e, t) {
    const a = slugify(e), n = primaryKeywords[t % primaryKeywords.length], i = educationResources.find(t => a.includes(t.slug) || t.title.toLowerCase() === e.toLowerCase()), o = i?.image || blogImagePool[t % blogImagePool.length], r = e.replace(/\?$/, "");
    return {
        slug: a,
        title: e,
        description: i?.description || `${r} explained by The Don Jewelers with practical buying advice, diamond guidance, and custom jewelry context.`,
        keyword: i?.keyword || n,
        image: o,
        productKeyword: i?.productKeyword || n,
        related: i?.related || educationResources.slice(t % 6, t % 6 + 4).map(e => e.slug),
        quote: i?.quote || "Good jewelry advice should make the decision feel calmer. Once the details are clear, the right piece becomes much easier to recognize.",
        sections: i?.sections || [ [ `What ${r.toLowerCase()} really means`, `The best way to approach ${r.toLowerCase()} is to connect the technical details to the finished piece. A number, grade, or label only matters when it improves the way the jewelry looks, feels, wears, or holds meaning for the person receiving it.` ], [ "What affects price and quality", "Pricing usually depends on material, diamond quality, carat weight, labor, certification, design complexity, and timing. Two pieces can sound similar on paper but feel very different once stone quality, gold weight, setting work, and finishing are compared." ], [ "How a private jeweler helps", "A private jeweler can narrow the options, explain tradeoffs, and keep the process personal. That matters when you are buying an engagement ring, tennis chain, tennis bracelet, pendant, watch, or one-of-one custom piece." ] ],
        faqs: i?.faqs || [ [ `Can The Don Jewelers help with ${r.toLowerCase()}?`, `Yes. The Don Jewelers can explain options, compare quality, and help plan a purchase or custom project around ${r.toLowerCase()}.` ], [ "Can I request a custom quote?", "Yes. Send photos, budget, metal preference, diamond preference, and timing so the project can be reviewed clearly." ], [ "Can this be handled remotely?", "Yes. Clients can work through phone, text, Zoom, FaceTime, or video chat, with insured shipping available nationwide." ] ]
    };
}

const blogArticles = blogTopics.map((e, t) => buildBlogArticle(e, t)), serverSeoArticles = [ [ "custom-engagement-ring-timeline", "How Long Does a Custom Engagement Ring Take?", "A practical timeline from consultation and CAD approval through production, inspection, and delivery.", "queen-aurelia-oval-marquise-ring-catalog.webp" ], [ "oval-vs-radiant-engagement-ring", "Oval vs Radiant Diamond Engagement Rings", "Compare sparkle, proportions, finger coverage, and setting compatibility.", "yellow-gold-oval-pave-engagement-ring-catalog.webp" ], [ "hidden-halo-vs-halo-engagement-ring", "Hidden Halo vs Halo Engagement Rings", "Understand how each halo style changes the face-up view, profile, and wedding-band fit.", "gold-halo-engagement-ring-catalog.webp" ], [ "read-igi-lab-diamond-report", "How to Read an IGI Lab Diamond Report", "Review measurements, cut, color, clarity, polish, symmetry, fluorescence, and inscription.", "live-diamond-selection-catalog.webp" ], [ "custom-engagement-ring-cost-factors", "What Changes the Cost of a Custom Engagement Ring?", "Learn how diamond, metal, setting, labor, and customization choices affect a quote.", "engagement-ring-feature-catalog.webp" ], [ "private-jeweler-lehigh-valley-appointment", "Planning a Private Jewelry Appointment in the Lehigh Valley", "Prepare for an engagement-ring, diamond-sourcing, or custom-jewelry consultation.", "don-logo-catalog.webp" ] ].map(([e, t, a, n]) => ({
    slug: e,
    title: t,
    description: a,
    image: n
}));

let cart = JSON.parse(localStorage.getItem("donCart") || "[]"), selections = {}, approvedPreviewProducts = [];

const splashStartedAt = Date.now();

let liveDiamondInventory = [], liveJewelryInventory = [], liveMatchingPairInventory = [];

function numericPrice(e) {
    const t = Number(e);
    return Number.isFinite(t) ? t : 0;
}

function cartTotal(e = cart) {
    return e.reduce((e, t) => e + numericPrice(t.price) * Math.max(1, Number(t.quantity || 1)), 0);
}

function payableCartItems() {
    return cart.filter(e => numericPrice(e.price) > 0 && !e.pricingNote);
}

function stripePayButton(e) {
    return `<button class="button button-gold" type="button" data-buy-cart="true">Pay Securely${e > 0 ? ` - ${money.format(e)}` : ""}</button>`;
}

function stripeCheckoutButton(e) {
    return `<button class="button button-gold" type="button" data-buy-cart="true">Checkout Securely${e > 0 ? ` - ${money.format(e)}` : ""}</button>`;
}

function productCheckoutButton(e, t, a = "Buy Now / Checkout with Stripe") {
    return e?.tennisChain || e?.metadata?.tennisChain ? '<a class="button button-gold" data-hard-navigation="true" href="/wholesale/catalog.html">Wholesale &amp; Special Offers</a>' : e && Number(t) && !1 !== e.available && !e.hidden ? `<button class="button button-gold" type="button" data-buy-product="${htmlSafe(e.id)}">${a}${t ? ` - ${money.format(t)}` : ""}</button>` : '<button class="button button-light" type="button" disabled>Checkout unavailable - request pricing</button>';
}

function routePath(e = "") {
    const t = String(e || "").replace(/^#?\//, "").replace(/^\/+/, "");
    return t ? `/${t}` : "/";
}

function categoryUrl(e) {
    return routePath(`category/${e}`);
}

function productSlug(e) {
    const t = "object" == typeof e && e ? e : allProducts().find(t => t.id === e) || {
        id: e,
        name: e
    };
    if (t.slug || t.metadata?.slug) return t.slug || t.metadata.slug;
    const a = slugify(t.externalId || t.stockNumber || t.id || ""), n = slugify(productName(t) || t.name || "jewelry"), i = slugify(String(productName(t) || t.name || "jewelry").normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
    return n ? a && a !== n ? a === i ? a : `${n}-${a}` : n : a;
}

function productUrl(e) {
    const t = "object" == typeof e ? e : allProducts().find(t => t.id === e);
    return t && donyaFloralCollectionProducts.some(e => e.id === t.id) ? routePath(`products/${t.id}`) : routePath(`products/${productSlug(t || e)}`);
}

function legacyProductUrl(e) {
    return routePath(`product/${e}`);
}

function catalogProductUrl(e) {
    if (e.source === "diamond-wholesale") return "/wholesale/items/" + encodeURIComponent(e.id);
    return routePath(`products/${productSlug(e)}`);
}

function liveDiamondUrl(e) {
    const t = e.reportNumber || e.certificate || e.stockNumber || e.id;
    return routePath(`diamonds/${encodeURIComponent(t)}`);
}

function canonicalUrl(e = currentRoutePath()) {
    return `${siteUrl}${routePath(e)}`;
}

function currentRoutePath() {
    return location.hash && location.hash.startsWith("#/") ? routePath(location.hash.slice(2)) : routePath(location.pathname);
}

function internalLink(e) {
    return routePath(e);
}

let analyticsEnabled = !1, analyticsDebug = !1, lastTrackedPage = "";

function analyticsLocation() {
    return `${location.origin}${location.pathname}${location.hash ? `#/${currentRoutePath()}` : ""}`;
}

function safeAnalyticsParams(input={}) {
    const out={};
    const textKeys=new Set(['currency','transaction_id','coupon','checkout_type','form_id','lead_type','item_id','item_category','item_list_id','item_list_name','method','link_type','provider']);
    const numberKeys=new Set(['value','tax','shipping','quantity','price']);
    const safeText=value=> /@|(?:\+?\d[\d ()-]{7,}\d)/.test(String(value||'')) ? '' : String(value||'').slice(0,100).replace(/[<>]/g,'');
    for(const [key,value] of Object.entries(input)) {
        if(numberKeys.has(key)&&Number.isFinite(Number(value)))out[key]=Number(value);
        if(textKeys.has(key)&&!/@|(?:\+?\d[\d ()-]{7,}\d)/.test(String(value)) )out[key]=safeText(value);
    }
    if(Array.isArray(input.items))out.items=input.items.slice(0,100).map(item=>({item_id:safeText(item.item_id),item_category:safeText(item.item_category),price:Number(item.price)||0,quantity:Math.max(1,Number(item.quantity)||1)}));
    return out;
}

function trackEvent(e, t = {}) {
    if (!analyticsEnabled || "1" === navigator.doNotTrack || !0 === navigator.globalPrivacyControl) return !1;
    const a = String(e || "").replace(/[^a-zA-Z0-9_]/g, "_").slice(0, 40);
    if (!a) return !1;
    const n = {
        business_name: businessName,
        page_path: currentRoutePath(),
        page_location: analyticsLocation(),
        ...safeAnalyticsParams(t)
    };
    return analyticsEnabled && "function" == typeof window.gtag ? window.gtag("event", a, n) : (window.dataLayer = window.dataLayer || [], 
    window.dataLayer.push({
        event: a,
        ...n
    })), !0;
}

function trackPageView() {
    if (!analyticsEnabled || "1" === navigator.doNotTrack || !0 === navigator.globalPrivacyControl) return;
    const e = currentRoutePath(), t = `${e}|${document.title}`;
    if (t !== lastTrackedPage) {
        if (window.__DON_INITIAL_PAGEVIEW_SENT__ === e) return window.__DON_INITIAL_PAGEVIEW_SENT__ = "", 
        void (lastTrackedPage = t);
        lastTrackedPage = t, analyticsEnabled && "function" == typeof window.gtag ? window.gtag("event", "page_view", {
            page_title: document.title,
            page_location: analyticsLocation(),
            page_path: e
        }) : (window.dataLayer = window.dataLayer || [], window.dataLayer.push({
            event: "page_view",
            page_title: document.title,
            page_location: analyticsLocation(),
            page_path: e
        }));
    }
}

function installGa4(e, t = {}) {
    const a = String(e || "").trim();
    if (!t.enabled || !/^G-[A-Z0-9]+$/i.test(a)) return;
    const n = Boolean(t.consentRequired);
    let i = !n;
    try {
        i = i || "granted" === localStorage.getItem("donAnalyticsConsent");
    } catch {}
    if (window.DonAttribution?.capture({
        enabled: Boolean(t.enabled),
        consentRequired: n,
        consentGranted: i
    }), i && "1" !== navigator.doNotTrack && !0 !== navigator.globalPrivacyControl) {
        if (analyticsEnabled = !0, analyticsDebug = Boolean(t.debug), window.dataLayer = window.dataLayer || [], 
        window.gtag = window.gtag || function() {
            window.dataLayer.push(arguments);
        }, window.gtag("js", new Date), window.gtag("config", a, {
            send_page_view: !1,
            debug_mode: analyticsDebug,
            ...window.DonAttribution?.campaign?.() || {}
        }), !document.querySelector(`script[data-ga4="${a}"]`)) {
            const e = document.createElement("script");
            e.async = !0, e.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(a)}`, 
            e.dataset.ga4 = a, document.head.appendChild(e);
        }
        lastTrackedPage = "", trackPageView(), verifyAndTrackPurchase();
    }
}

async function loadAnalyticsConfig() {
    try {
        const e = await fetch("/api/site-config", {
            cache: "force-cache"
        }), t = await e.json(), a = String(t?.searchConsole?.siteVerification || "").trim();
        a && upsertMeta('meta[name="google-site-verification"]', "name", "google-site-verification", a), 
        installGa4(t?.analytics?.gaMeasurementId || "G-68DJH1C3QF", t?.analytics || {});
    } catch {
        window.dataLayer = window.dataLayer || [], analyticsEnabled = !1, window.DonAttribution?.capture({
            enabled: !1
        });
    }
}

function upsertLink(e, t, a = {}) {
    let n = document.querySelector(`link[rel="${e}"]`);
    n || (n = document.createElement("link"), n.rel = e, document.head.appendChild(n)), 
    n.href = t, Object.entries(a).forEach(([e, t]) => n.setAttribute(e, t));
}

function upsertMeta(e, t, a, n) {
    let i = document.querySelector(e);
    i || (i = document.createElement("meta"), i.setAttribute(t, a), document.head.appendChild(i)), 
    i.content = n;
}

function removeSeoJsonLd() {
    document.querySelectorAll('script[data-seo-jsonld="true"], script[data-server-jsonld="true"]').forEach(e => e.remove());
}

function injectJsonLd(e = []) {
    removeSeoJsonLd(), e.filter(Boolean).forEach(e => {
        const t = document.createElement("script");
        t.type = "application/ld+json", t.dataset.seoJsonld = "true", t.textContent = JSON.stringify(e), 
        document.head.appendChild(t);
    });
}

function requestPriceButton(e, t = "button button-light") {
    return `<a class="${t}" href="${requestHref(e, "pricing")}">Request Price</a>`;
}

function requestHref(e, t = "product") {
    const a = new URLSearchParams;
    return a.set("product", productName(e)), a.set("category", e.category || "Product Inquiry"), 
    a.set("intent", t), `#/request/product?${a.toString()}`;
}

function hideSplashScreen() {
    const e = document.getElementById("site-splash");
    if (!e) return;
    const t = Math.max(0, 80 - (Date.now() - splashStartedAt));
    window.setTimeout(() => {
        e.classList.add("is-hiding"), window.setTimeout(() => e.remove(), 240);
    }, t);
}

function browsingControls(extra = "") {
    const path = location.pathname;
    const collection = /^\/(products\/?$|category\/[a-z0-9-]+\/?$|wholesale\/catalog\.html$)/.test(path);
    return jewelryFilters.controls(collection ? path : "/products", collection ? new URLSearchParams(location.search) : new URLSearchParams(), extra);
}
function navLinks() {
    const e = (e, t) => "<details><summary>" + ("men" === e ? "Men’s Jewelry" : "Women’s Jewelry") + '</summary><a href="/products?audience=' + e + '">All ' + ("men" === e ? "men’s" : "women’s") + " jewelry</a>" + t.map(([t, a]) => '<a href="/products?type=' + t + "&audience=" + e + '">' + a + "</a>").join("") + "</details>";
    return '<a class="nav-highlight" href="/select-diamond">Live Diamonds</a><a href="/category/engagement-rings">Engagement Rings</a><a href="/products?type=mens-bands">Men’s Wedding Bands</a>' + e("women", [ [ "bracelets", "Bracelets" ], [ "pendants", "Pendants" ], [ "rings", "Rings" ], [ "earrings", "Earrings" ], [ "necklaces", "Chains & Necklaces" ], [ "womens-bands", "Wedding Bands" ], [ "anklets", "Anklets" ] ]) + e("men", [ [ "bracelets", "Bracelets" ], [ "pendants", "Pendants" ], [ "rings", "Rings" ], [ "earrings", "Earrings" ], [ "necklaces", "Chains & Necklaces" ], [ "watches", "Watches" ] ]) + '<a href="/products?origin=lab-grown">All Lab-Grown Jewelry</a><a href="/products?origin=natural">All Natural Jewelry</a><a href="/products?type=custom">Custom Designs</a><a href="/products">All Fine Jewelry</a><a data-hard-navigation="true" href="/wholesale/catalog.html">Wholesale &amp; Special Offers</a><span class="sidebar-section-label">Your Private Jeweler</span><a href="/start-custom-ring-design">Design an Engagement Ring</a><a href="/request/appointment">Book an Appointment</a><a href="/jewelry-financing">Financing</a><a href="/cart">Shopping Bag</a>';
}

function commerceItems(e = []) {
    return e.map(e => ({
        item_id: String(e.item_id || e.id || ""),
        item_name: String(e.item_name || e.name || "Jewelry"),
        item_category: String(e.item_category || e.category || "Jewelry"),
        price: Number(e.price || 0),
        quantity: Math.max(1, Number(e.quantity || 1))
    }));
}

function desktopNavLinks() {
    return ` <a href="${internalLink("products")}">Fine Jewelry</a> <a href="${categoryUrl("engagement-rings")}">Engagement Rings</a> <a href="${internalLink("select-diamond")}">Live Diamonds</a> <a class="nav-highlight" href="${internalLink("start-custom-ring-design")}">Custom Design</a> `;
}

function globalSearchForm(e = "header") {
    return ` <form class="global-search global-search-${e}" role="search" aria-label="Search jewelry, diamonds, and pages"> <input name="q" type="search" autocomplete="off" placeholder="Search all jewelry & diamonds" aria-label="Search every product, diamond, category, and page"> <button type="submit">Search</button> </form> `;
}

function financingAnnouncement() {
    return ` <aside class="financing-announcement" aria-label="Jewelry financing options"> <span class="financing-pulse" aria-hidden="true"></span> <strong><span class="credit-value">$500</span><span class="credit-caption">Qualifying financed custom jewelry</span></strong> <span class="finance-desktop-copy">$500 credit on qualifying custom jewelry purchases of $2,500+ when financed. Applicable terms and provider eligibility apply.</span> <span class="finance-mobile-copy">Qualifying financed custom orders $2,500+ · Terms apply</span> <span class="bnpl-logos" aria-label="Eligible financing providers"><span class="bnpl-logo affirm-logo">affirm</span><span class="bnpl-logo klarna-logo">Klarna.</span><span class="bnpl-logo afterpay-logo">Afterpay</span></span> <a href="${internalLink("jewelry-financing")}">Explore financing</a> </aside> `;
}

function sidebarFinancingCard() {
    return `<div class="sidebar-financing-card"><strong><span class="credit-value">$500</span><span class="credit-caption">Qualifying financed custom jewelry</span></strong><span>$500 credit on qualifying custom jewelry purchases of $2,500+ when financed, subject to applicable terms and provider eligibility.</span><div class="bnpl-logos" aria-label="Eligible financing providers"><span class="bnpl-logo affirm-logo">affirm</span><span class="bnpl-logo klarna-logo">Klarna.</span><span class="bnpl-logo afterpay-logo">Afterpay</span></div><a href="${internalLink("jewelry-financing")}">Offer & financing details</a></div>`;
}

function shell(e) {
    document.getElementById("app").innerHTML = ` <header class="site-header don-header"><div class="don-header-brand"><button class="brand-menu-button don-menu" type="button" id="sidebar-open" aria-label="Open site menu" aria-controls="site-sidebar" aria-expanded="false"><svg viewBox="0 0 24 16" fill="none" aria-hidden="true"><path d="M0 4h24M0 12h17"/></svg></button><a class="don-wordmark" href="/" aria-label="The Don Jewelers home"><span>THE DON<small>JEWELERS & JEWELRY</small></span></a></div><nav class="nav-links" aria-label="Primary navigation"><a href="/category/engagement-rings">Engagement</a><a href="/products">Fine Jewelry</a><a href="/products?audience=women">Women</a><a href="/products?audience=men">Men</a><a data-hard-navigation="true" href="/wholesale/catalog.html">Wholesale &amp; Special Offers</a><a href="/select-diamond">Live Diamonds</a><a href="/request/custom">Custom Studio</a></nav><div class="don-header-tools"><a class="cinematic-appointment" href="/request/appointment">Private appointment</a><a href="/cart" aria-label="Shopping bag"><svg class="don-bag" viewBox="0 0 24 28" fill="none" aria-hidden="true"><path d="M3 8h18l1 18H2L3 8Z M8 9V6a4 4 0 0 1 8 0v3"/></svg><span class="bag-label">Bag</span></a></div></header> ${financingAnnouncement()} <div class="sidebar-backdrop" id="sidebar-backdrop" hidden></div> <aside class="site-sidebar" id="site-sidebar" aria-label="Site menu" aria-hidden="true"> <div class="sidebar-head"> <span class="sidebar-brand"><img class="sidebar-logo" src="/don-logo-catalog.webp" alt="" width="58" height="48"><span><strong>The Don Jewelers & Jewelry</strong><small>Luxury custom jewelry</small></span></span> <button class="sidebar-close" type="button" id="sidebar-close" aria-label="Close site menu">Close</button> </div> ${globalSearchForm("sidebar")} ${sidebarFinancingCard()} <nav class="sidebar-links" aria-label="Sidebar navigation">${navLinks()}</nav> </aside> ${e} ${stickyAppointmentCta()} ${currentRoutePath() === "/" ? quickInquirySection() : ""} ${footer()} `, 
    wireSidebar(), wireGlobalSearch(), hydrateDeferredImages(), window.DonWireQuickInquiry?.();
}

function hydrateDeferredImages() {
    const e = [ ...document.querySelectorAll("img[data-deferred-src]") ], t = () => {
        const a = e.shift();
        a && (a.src = a.dataset.deferredSrc, a.removeAttribute("data-deferred-src"), window.setTimeout(t, 180));
    };
    "requestIdleCallback" in window ? window.requestIdleCallback(t, {
        timeout: 1e3
    }) : window.setTimeout(t, 300);
}

function stickyAppointmentCta() {
    return ` <a class="sticky-appointment-cta" href="${appointmentUrl}" aria-label="Book a private jewelry appointment"> <span>Book Appointment</span> <small>Private jeweler consultation</small> </a> `;
}

function footer() {
    return ` <footer class="site-footer"> <div> <strong>The Don Jewelers & Jewelry</strong> <p>Private jeweler for custom jewelry, engagement rings, diamond jewelry, and nationwide shipping.</p> </div> <div class="footer-contact"> <strong>Contact for quotes</strong> <a href="${phoneHref}">${phoneDisplay}</a> <a href="mailto:${contactEmail}">${contactEmail}</a> <span>Monday–Friday, 8 AM–6 PM Eastern, by private appointment only. Serving ${serviceArea}. Call, text, or email before returns, custom approvals, or order questions.</span> </div> <div class="footer-navigation"> <div class="footer-link-group"><strong>Shop & Design</strong> <a href="#/products">Shop Jewelry</a><a href="#/select-diamond">Select a Diamond</a><a href="#/start-custom-ring-design">Build an Engagement Ring</a><a href="${categoryUrl("custom-jewelry")}">Custom Jewelry &amp; Collections</a><a href="${appointmentUrl}">Book Appointment</a> </div> <div class="footer-link-group"><strong>Guidance</strong> <a href="#/ring-size-guide">Ring Size Guide</a><a href="#/diamond-shape-guide">Diamond Shape Guide</a><a href="#/lab-diamonds-vs-natural-diamonds">Lab vs Natural Diamonds</a><a href="#/blog">Jewelry Journal</a><a href="#/request/contact">Contact</a> </div> <div class="footer-link-group"><strong>Trust & Policies</strong> ${[ [ "Refund & Return Policy", "refund-return-policy" ], [ "Payment Policy", "payment-policy" ], [ "Shipping Policy", "shipping-policy" ], [ "Custom Order Policy", "custom-order-policy" ], [ "Warranty Policy", "warranty-policy" ], [ "Terms & Conditions", "terms" ], [ "Privacy Policy", "privacy-policy" ], [ "Financing Policy", "financing-policy" ] ].map(([e, t]) => `<a href="#/${t}">${e}</a>`).join("")} </div> <div class="footer-link-group"><strong>Follow & Review</strong> <a href="https://www.instagram.com/los_thejeweler/" target="_blank" rel="me noopener noreferrer" aria-label="Follow The Don Jewelers and Jewelry on Instagram at los_thejeweler">Instagram · @los_thejeweler</a><a href="https://www.facebook.com/profile.php?id=100089172553878" target="_blank" rel="me noopener noreferrer" aria-label="Visit The Don Jewelers and Jewelry on Facebook">Facebook · The Don Jewelers &amp; Jewelry</a><a href="${googleBusinessProfileUrl}" target="_blank" rel="noopener noreferrer">Google Business Profile</a><a href="${googleReviewUrl}" target="_blank" rel="noopener noreferrer">Google Reviews</a> </div> <span class="site-version">Private appointments · Secure checkout · Nationwide shipping</span> </div> </footer> `;
}

function trustBlockSection() {
    return ' <section class="trust-block-section" aria-label="Customer protection and buying trust"> <article> <strong>Warranty Review</strong> <p>Manufacturing-defect warranty review is available, with paid repair support when wear, impact, sizing, or outside work is involved.</p> <a href="#/warranty-policy">Warranty Policy</a> </article> <article> <strong>Insured Shipping</strong> <p>Orders ship only after details and payment are confirmed. Timing, carrier, and delivery needs are reviewed before fulfillment.</p> <a href="#/shipping-policy">Shipping Policy</a> </article> <article> <strong>Return Clarity</strong> <p>Ready-made and custom pieces have different rules. Review approval, sizing, and final-sale details before moving forward.</p> <a href="#/refund-return-policy">Return Policy</a> </article> <article> <strong>Secure Payment</strong> <p>Payments run through secure third-party processors with fraud checks, billing verification, and cleared-payment review.</p> <a href="#/payment-policy">Payment Policy</a> </article> <article> <strong>Private Jeweler Process</strong> <p>Consultation, diamond sourcing, CAD review, approval, production, final balance, and insured delivery are handled step by step.</p> <a href="#/custom-order-policy">Custom Order Policy</a> </article> </section> ';
}

function officialGoogleProfileSection() {
    return ` <section class="trust-block-section official-google-profile" aria-label="Official Google Business Profile"> <article> <strong>Official Google Business Profile</strong> <p>Use one verified profile for directions, business details, reviews, and Google search trust signals.</p> <a href="${googleBusinessProfileUrl}" target="_blank" rel="noopener noreferrer">Find us on Google</a> </article> <article> <strong>Reviews</strong> <p>Customer reviews and profile references are routed to the official The Don Jewelers & Jewelry Google profile.</p> <a href="${googleReviewUrl}" target="_blank" rel="noopener noreferrer">Open Google Reviews</a> </article> </section> `;
}

function wireSidebar() {
    const e = document.getElementById("site-sidebar"), t = document.getElementById("sidebar-backdrop"), a = () => {
        e.classList.remove("is-open"), e.setAttribute("aria-hidden", "true"), t.hidden = !0, 
        document.getElementById("sidebar-open").setAttribute("aria-expanded", "false");
    };
    document.getElementById("sidebar-open").addEventListener("click", () => {
        e.classList.add("is-open"), e.setAttribute("aria-hidden", "false"), t.hidden = !1, 
        document.getElementById("sidebar-open").setAttribute("aria-expanded", "true");
    }), document.getElementById("sidebar-close").addEventListener("click", a), t.addEventListener("click", a), 
    e.querySelectorAll("a").forEach(e => e.addEventListener("click", a));
}

function wireGlobalSearch() {
    document.querySelectorAll(".global-search").forEach(e => {
        e.addEventListener("submit", t => {
            t.preventDefault();
            const a = String(new FormData(e).get("q") || "").trim();
            if (!a) return;
            trackEvent("search", {
                search_term: a
            });
            const n = new URLSearchParams(location.search), i = catalogSearchCriteria(a), o = new URLSearchParams({
                q: a
            }), r = i.audience || n.get("audience"), s = i.type || (i.audience ? "" : n.get("type"));
            r && o.set("audience", r), s && "custom" !== s && o.set("type", s), history.pushState({}, "", "/search?" + o), 
            navigate();
        });
    });
}

function productAudienceLabel(e) {
    const t = new URLSearchParams(location.search);
    return catalogCategoryLabel(e, "custom" === t.get("type") ? "" : catalogSearchCriteria(t.get("q") || "", t.get("audience") || "").audience);
}

function productCard(e) {
    const t = Number.isFinite(Number(e.price)) && "Request Pricing" !== e.price && null !== e.estimate, a = productUrl(e);
    return ` <article class="product-card"> <a href="${a}" class="product-image-link" aria-label="Customize ${productName(e)}"> <img src="${productImageSrc(e)}" alt="${e.alt || productName(e)}" ${imageSafety}> </a> <div class="product-card-body"> <p class="eyebrow">${htmlSafe(productAudienceLabel(e))}</p> <h3>${productName(e)}</h3> <p class="muted">${startingText(e)}</p> ${productBadges(e)} <div class="card-actions"> <a class="button button-dark" href="${a}">View Details</a> ${t ? productCheckoutButton(e, numericPrice(e.price), "Buy Now") : requestPriceButton(e)} </div> </div> </article> `;
}

function pageHero(e, t, a = "", n = "") {
    return ` <section class="page-hero compact"> <img class="page-hero-logo" src="${asset("don-logo-catalog.webp")}" alt="The Don Jewelers and Jewelry logo"> <p class="eyebrow">${e}</p> <h1>${t}</h1> ${a ? `<p class="product-description">${a}</p>` : ""} ${n} </section> `;
}

function organizationSchema() {
    return {
        "@context": "https://schema.org",
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        name: businessName,
        alternateName: brandAliases,
        url: siteUrl,
        logo: `${siteUrl}/don-logo-catalog.webp`,
        image: featuredSeoImages.map(e => `${siteUrl}/${e}`),
        email: contactEmail,
        telephone: phoneDisplay,
        sameAs: officialSocialLinks,
        contactPoint: [ {
            "@type": "ContactPoint",
            telephone: phoneDisplay,
            email: contactEmail,
            contactType: "customer service",
            areaServed: "US",
            availableLanguage: [ "en" ]
        } ]
    };
}

function localBusinessSchema() {
    return {
        "@context": "https://schema.org",
        "@type": [ "LocalBusiness", "JewelryStore" ],
        "@id": `${siteUrl}/#jewelry-store`,
        name: businessName,
        alternateName: brandAliases,
        url: siteUrl,
        image: featuredSeoImages.map(e => `${siteUrl}/${e}`),
        logo: `${siteUrl}/don-logo-catalog.webp`,
        email: contactEmail,
        telephone: phoneDisplay,
        sameAs: officialSocialLinks,
        hasMap: googleBusinessProfileUrl,
        address: { "@type": "PostalAddress", addressLocality: "Easton", addressRegion: "PA", addressCountry: "US" },
        openingHoursSpecification: [ {
            "@type": "OpeningHoursSpecification",
            dayOfWeek: [ "Monday", "Tuesday", "Wednesday", "Thursday", "Friday" ],
            opens: "08:00",
            closes: "18:00"
        } ],
        priceRange: "$$$",
        description: "Luxury private jeweler specializing in custom engagement rings, diamond jewelry, tennis chains, tennis bracelets, pendants, watches, CAD jewelry design, diamond sourcing, and jewelry consultation for NYC, the Tri-State area, Allentown, Pennsylvania, and clients nationwide by shipping and private consultation.",
        areaServed: locationTargets.map(e => ({
            "@type": "Place",
            name: e
        })),
        contactPoint: [ {
            "@type": "ContactPoint",
            telephone: phoneDisplay,
            email: contactEmail,
            contactType: "customer service",
            areaServed: "US",
            availableLanguage: [ "en" ]
        } ],
        address: {
            "@type": "PostalAddress",
            addressLocality: "New York",
            addressRegion: "NY",
            addressCountry: "US"
        },
        makesOffer: primaryKeywords.slice(0, 35).map(e => ({
            "@type": "Offer",
            itemOffered: {
                "@type": "Service",
                name: e
            }
        }))
    };
}

function breadcrumbSchema(e = []) {
    return {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: [ [ "Home", "/" ], ...e ].map(([e, t], a) => ({
            "@type": "ListItem",
            position: a + 1,
            name: e,
            item: canonicalUrl(t)
        }))
    };
}

function faqSchema(e = []) {
    return e.length ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: e.map(([e, t]) => ({
            "@type": "Question",
            name: e,
            acceptedAnswer: {
                "@type": "Answer",
                text: t
            }
        }))
    } : null;
}

function articleSchema(e, t, a = "Article") {
    if (!e) return null;
    const n = e.image ? `${siteUrl}/${e.image}` : `${siteUrl}/${defaultSeoImage}`;
    return {
        "@context": "https://schema.org",
        "@type": a,
        headline: e.title,
        description: e.description,
        image: n,
        mainEntityOfPage: canonicalUrl(t),
        author: {
            "@type": "Organization",
            name: businessName
        },
        publisher: {
            "@type": "Organization",
            name: businessName,
            logo: {
                "@type": "ImageObject",
                url: `${siteUrl}/don-logo-catalog.webp`
            }
        }
    };
}

function merchantReturnPolicySchema() {
    return {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "US",
        returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 7,
        returnMethod: "https://schema.org/ReturnByMail",
        returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
        refundType: "https://schema.org/FullRefund",
        description: "Custom jewelry and made-to-order items are final sale unless defective, damaged, or the wrong item is received. Eligible claims must be made within 7 days. Customers pay return shipping unless the item is defective, damaged, or incorrect."
    };
}

function shippingDetailsSchema() {
    return {
        "@type": "OfferShippingDetails",
        shippingDestination: {
            "@type": "DefinedRegion",
            addressCountry: "US"
        },
        shippingRate: {
            "@type": "MonetaryAmount",
            value: 0,
            currency: "USD"
        },
        deliveryTime: {
            "@type": "ShippingDeliveryTime",
            handlingTime: {
                "@type": "QuantitativeValue",
                minValue: 1,
                maxValue: 3,
                unitCode: "d"
            },
            transitTime: {
                "@type": "QuantitativeValue",
                minValue: 3,
                maxValue: 7,
                unitCode: "d"
            },
            businessDays: {
                "@type": "OpeningHoursSpecification",
                dayOfWeek: [ "https://schema.org/Monday", "https://schema.org/Tuesday", "https://schema.org/Wednesday", "https://schema.org/Thursday", "https://schema.org/Friday" ]
            }
        }
    };
}

function merchantOfferDefaultsSchema() {
    return {
        shippingDetails: shippingDetailsSchema(),
        hasMerchantReturnPolicy: merchantReturnPolicySchema()
    };
}

function productSchema(e) {
    if (!e) return null;
    const t = Number(e.price);
    return {
        "@context": "https://schema.org",
        "@type": "Product",
        name: productName(e),
        image: [ e.imageUrl || `${siteUrl}/${e.image || fallbackImage}` ],
        description: e.lede || startingText(e),
        brand: {
            "@type": "Brand",
            name: businessName
        },
        category: e.category,
        sku: e.id,
        ...Number.isFinite(t) && t > 0 ? {
            offers: {
                "@type": "Offer",
                url: canonicalUrl(productUrl(e.id)),
                priceCurrency: "USD",
                price: t,
                availability: "https://schema.org/InStock",
                itemCondition: "https://schema.org/NewCondition",
                ...merchantOfferDefaultsSchema()
            }
        } : {}
    };
}

function webPageSchema(e, t, a = currentRoutePath(), n = `${siteUrl}/${primarySeoImage}`) {
    return {
        "@context": "https://schema.org",
        "@type": "WebPage",
        "@id": `${canonicalUrl(a)}#webpage`,
        url: canonicalUrl(a),
        name: e,
        description: t,
        primaryImageOfPage: {"@type":"ImageObject",url:n},
        image: n,
        isPartOf: {
            "@id": `${siteUrl}/#website`
        },
        about: primaryKeywords.slice(0, 18).join(", ")
    };
}

function serviceSchema({id: e, title: t, description: a, image: n, keywords: i}) {
    return {
        "@context": "https://schema.org",
        "@type": "Service",
        "@id": `${siteUrl}/${e}#service`,
        name: t,
        description: a,
        image: `${siteUrl}/${n}`,
        provider: {
            "@id": `${siteUrl}/#jewelry-store`
        },
        areaServed: locationTargets.map(e => ({
            "@type": "Place",
            name: e
        })),
        serviceType: i.join(", "),
        offers: {
            "@type": "Offer",
            availability: "https://schema.org/InStock",
            priceCurrency: "USD",
            url: `${siteUrl}/${e}`
        }
    };
}

function websiteSchema() {
    return {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        url: siteUrl,
        name: businessName,
        alternateName: brandAliases,
        publisher: {
            "@id": `${siteUrl}/#organization`
        },
        potentialAction: {
            "@type": "SearchAction",
            target: `${siteUrl}/search?q={search_term_string}`,
            "query-input": "required name=search_term_string"
        }
    };
}

const initialSeoPath = location.pathname.replace(/\/$/, "");
const initialSeoTitle = document.querySelector('script[data-server-jsonld]') &&
    /^\/[^/]+$/.test(initialSeoPath) &&
    /(?:nyc|allentown|lehigh-valley|new-jersey|connecticut|tri-state|pennsylvania|easton|-ny$|new-york|ohio|-pa$|^\/custom-jewelry$)/.test(initialSeoPath)
    ? document.title : "";
function setSeo(e, t, a = {}) {
    document.title = initialSeoTitle && currentRoutePath() === initialSeoPath ? initialSeoTitle : e;
    let n = document.querySelector('meta[name="description"]');
    n || (n = document.createElement("meta"), n.name = "description", document.head.appendChild(n)), 
    n.content = t;
    const i = a.path || currentRoutePath(), o = canonicalUrl(i), r = a.image ? String(a.image).startsWith("http") ? a.image : `${siteUrl}/${a.image}` : `${siteUrl}/${primarySeoImage}`;
    upsertLink("canonical", o), upsertMeta('meta[property="og:title"]', "property", "og:title", e), 
    upsertMeta('meta[property="og:description"]', "property", "og:description", t), 
    upsertMeta('meta[property="og:url"]', "property", "og:url", o), upsertMeta('meta[property="og:type"]', "property", "og:type", a.type || "website"), 
    upsertMeta('meta[property="og:image"]', "property", "og:image", r), upsertMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image"), 
    upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", e), upsertMeta('meta[name="twitter:description"]', "name", "twitter:description", t), 
    upsertMeta('meta[name="twitter:image"]', "name", "twitter:image", r), upsertMeta('meta[name="robots"]', "name", "robots", a.noindex ? "noindex,follow" : "index,follow,max-image-preview:large"), 
    injectJsonLd([ organizationSchema(), websiteSchema(), localBusinessSchema(), webPageSchema(e, t, i, r), breadcrumbSchema(a.breadcrumbs || []), faqSchema(a.faqs || []), ...a.schema || [] ]);
}

function policyLinksHtml() {
    return ' <div class="policy-link-grid"> <a href="#/refund-return-policy">Refund & Return Policy</a> <a href="#/payment-policy">Payment Policy</a> <a href="#/shipping-policy">Shipping Policy</a> <a href="#/custom-order-policy">Custom Order Policy</a> <a href="#/warranty-policy">Warranty Policy</a> <a href="#/terms">Terms & Conditions</a> <a href="#/privacy-policy">Privacy Policy</a> <a href="#/financing-policy">Financing Policy</a> </div> ';
}

function aboutUs() {
    return ' <section class="about-us"> <p class="eyebrow">About Us</p> <h2>Made for a better jewelry search</h2> <p> At The Don Jewelers & Jewelry, we are striving to give every client the best experience possible while searching for a piece that feels personal, memorable, and true to them. We work hard to make sure you feel supported from first look to final selection, whether your new jewelry marks a special moment, completes a style, or becomes part of your identity. </p> </section> ';
}

function faqSection(e = globalFaqs) {
    return ` <section class="seo-section faq-section"> <div class="section-heading"> <p class="eyebrow">FAQ</p> <h2>Frequently asked questions</h2> </div> <div class="faq-grid"> ${e.map(([e, t]) => ` <article class="faq-item"> <h3><a href="${internalLink(faqPath(slugify(e)))}">${e}</a></h3> <p>${t}</p> </article> `).join("")} </div> </section> `;
}

function relatedProductGrid(e = "") {
    const t = String(e).toLowerCase().split(/\s+/).filter(Boolean), a = allProducts().filter(e => {
        const a = `${e.name} ${e.category} ${e.lede} ${e.alt}`.toLowerCase();
        return t.some(e => a.includes(e));
    }).slice(0, 4);
    return ` <section class="seo-section"> <div class="section-heading"> <p class="eyebrow">Related Products</p> <h2>Shop related jewelry</h2> </div> <div class="product-grid compact-grid">${(a.length ? a : allProducts().slice(0, 4)).map(productCard).join("")}</div> </section> `;
}

function categoryRelatedGrid(e = [], t = "Related Jewelry") {
    const a = e.filter(Boolean).slice(0, 4);
    return a.length ? ` <section class="seo-section"> <div class="section-heading"> <p class="eyebrow">Related Products</p> <h2>${t}</h2> </div> <div class="product-grid compact-grid">${a.map(productCard).join("")}</div> </section> ` : "";
}

function relatedCategoryLinks(e = [], t = {}) {
    const a = (e.length ? e : [ "custom-engagement-rings", "diamond-tennis-chains", "diamond-pendants", "custom-jewelry" ]).map(e => servicePages.find(([t]) => t === e)).filter(Boolean);
    return ` <section class="seo-section related-links-section"> <div class="section-heading"> <p class="eyebrow">${t.eyebrow || "Related Categories"}</p> <h2>${t.heading || "Continue your jewelry research"}</h2> ${t.body ? `<p>${t.body}</p>` : ""} </div> <div class="policy-link-grid"> ${a.map(([e, t, a]) => `<a href="${internalLink(e)}"><strong>${t}</strong><span>${a}</span></a>`).join("")} </div> </section> `;
}

function relatedArticleCards(e = [], t = "") {
    const a = e.map(e => {
        const t = educationResources.find(t => t.slug === e);
        if (t) return {
            ...t,
            href: educationPath(t.slug)
        };
        const a = blogArticles.find(t => t.slug === e);
        return a ? {
            ...a,
            href: `blog/${a.slug}`
        } : null;
    }).filter(e => e && e.slug !== t).slice(0, 4);
    return ` <section class="seo-section related-article-section"> <div class="section-heading"> <p class="eyebrow">Related Articles</p> <h2>You May Also Like</h2> </div> <div class="article-card-grid"> ${(a.length ? a : educationResources.filter(e => e.slug !== t).slice(0, 4).map(e => ({
        ...e,
        href: educationPath(e.slug)
    }))).map(e => ` <a class="article-resource-card" href="${internalLink(e.href)}"> <img src="${asset(e.image || defaultSeoImage)}" alt="${e.title} jewelry education" ${imageSafety}> <span>${e.eyebrow || e.keyword || "Jewelry Guide"}</span> <strong>${e.title}</strong> <em>${e.description}</em> </a> `).join("")} </div> </section> `;
}

function comparisonTable(e = []) {
    if (!e.length) return "";
    const [t, ...a] = e;
    return ` <div class="resource-table-wrap"> <table class="resource-table"> <thead><tr>${t.map(e => `<th>${e}</th>`).join("")}</tr></thead> <tbody>${a.map(e => `<tr>${e.map(e => `<td>${e}</td>`).join("")}</tr>`).join("")}</tbody> </table> </div> `;
}

function articleBody(e) {
    return ` <article class="resource-article"> <img class="resource-feature-image" src="${asset(e.image || defaultSeoImage)}" alt="${e.title} by The Don Jewelers & Jewelry" ${imageSafety}> <blockquote>${e.quote}</blockquote> <p class="resource-lede">${e.description}</p> <div class="resource-callout"> <strong>Did you know?</strong> <span>Fine jewelry decisions become easier when you compare the finished look, the material quality, the paperwork, and how the piece will actually be worn.</span> </div> ${e.sections.map(([e, t]) => ` <section> <h2>${e}</h2> <p>${t}</p> </section> `).join("")} ${comparisonTable(e.comparison || [])} <section class="tip-grid" aria-label="Jewelry buying tips"> <article> <h3>Buying tip</h3> <p>Ask to compare more than one option. A good decision usually comes from seeing the tradeoffs clearly, not from being pushed toward the first piece.</p> </article> <article> <h3>Expert recommendation</h3> <p>Send inspiration photos, budget, timing, metal preference, and any diamond requirements before the consultation. Better context leads to better sourcing.</p> </article> </section> <div class="article-cta-band"> <div> <p class="eyebrow">Ready for private guidance?</p> <h2>Talk through the piece before you buy.</h2> <p>Whether you are comparing diamonds or planning custom jewelry, The Don Jewelers can help you move from idea to finished piece with a clear plan.</p> </div> <div class="hero-actions"> <a class="button button-gold" href="${internalLink("select-diamond")}">Shop Diamonds</a> <a class="button button-dark" href="${categoryUrl("custom-jewelry")}">Browse Jewelry</a> <a class="button button-light" href="${internalLink("custom-orders")}">Start Custom Project</a> </div> </div> </article> `;
}

function resourceArticlePage(e, t = {}) {
    const a = t.path || educationPath(e.slug), n = e.faqs || globalFaqs;
    setSeo(`${e.title} | ${businessName}`, e.description, {
        path: a,
        image: e.image,
        type: "article",
        faqs: n,
        breadcrumbs: t.breadcrumbs || [ [ "Education", "blog" ], [ e.title, a ] ],
        schema: [ articleSchema(e, a, t.schemaType || "Article") ]
    }), shell(` <main> ${pageHero(e.eyebrow || "Jewelry Education", e.title, e.description, `<div class="hero-actions"><a class="button button-gold" href="${internalLink("select-diamond")}">Shop Diamonds</a><a class="button button-light" href="${internalLink("custom-orders")}">Schedule an Appointment</a></div>`)} ${articleBody(e)} ${relatedProductGrid(e.productKeyword || e.keyword || e.title)} ${relatedArticleCards(e.related || [], e.slug)} ${faqSection(n)} </main> `);
}

function educationResourcePage(e, t = "") {
    const a = educationResources.find(t => t.slug === e) || educationResources[0], n = t || educationPath(a.slug);
    resourceArticlePage(a, {
        path: n,
        breadcrumbs: [ [ "Education", "blog" ], [ a.title, n ] ],
        schemaType: "Article"
    });
}

function allFaqResources() {
    const e = [ ...globalFaqs ];
    return educationResources.forEach(t => (t.faqs || []).forEach(t => e.push(t))), 
    blogArticles.forEach(t => (t.faqs || []).forEach(t => e.push(t))), e;
}

function faqDetailPage(e) {
    const t = allFaqResources().find(([t]) => slugify(t) === e), a = t?.[0] || e.split("-").map(e => e.charAt(0).toUpperCase() + e.slice(1)).join(" "), n = t?.[1] || "Yes. The Don Jewelers & Jewelry can help review the details, explain the options, and guide the next step through a private consultation.";
    resourceArticlePage({
        slug: e,
        title: a,
        eyebrow: "Jewelry FAQ",
        description: n,
        image: defaultSeoImage,
        keyword: "jewelry FAQ",
        productKeyword: "jewelry",
        quote: "A good answer should make the next step feel simple.",
        related: [ "what-is-a-diamond", "custom-jewelry", "jewelry-financing", "nyc-jewelers" ],
        sections: [ [ "The short answer", n ], [ "What to do next", "If the question affects budget, timing, diamond quality, metal choice, sizing, shipping, or a custom design approval, it is worth discussing before you buy. Clear communication protects both the client and the finished piece." ], [ "How The Don Jewelers handles it", "The process is private and practical: review the goal, compare the realistic options, explain the tradeoffs, and then decide whether a finished piece, sourced diamond, or custom design is the right move." ] ],
        faqs: [ [ a, n ], [ "Can I ask follow-up questions?", "Yes. You can contact The Don Jewelers before purchasing or starting a custom order." ], [ "Can this be handled remotely?", "Yes. Phone, text, Zoom, FaceTime, and insured nationwide shipping are available where appropriate." ] ]
    }, {
        path: faqPath(e),
        breadcrumbs: [ [ "FAQ", "blog" ], [ a, faqPath(e) ] ],
        schemaType: "Article"
    });
}

function nycJewelerStorySection() {
    return ' <section class="seo-section service-story"> <div class="section-heading"> <p class="eyebrow">Private Jewelry Guidance</p> <h2>A calmer way to buy in the Diamond District</h2> <p>Buying fine jewelry should feel thoughtful, not rushed. Bring an idea, a photo, a budget, a diamond question, or even just the feeling you want the piece to carry. From there, each option is organized clearly so you can make a confident decision.</p> </div> <div class="story-grid"> <article> <h3>Start with the idea</h3> <p>We begin with the person, the occasion, the timeline, and the way the jewelry will be worn. Then we refine the important details: diamond size, metal color, setting style, CAD design, or a fully custom concept.</p> </article> <article> <h3>Review real options</h3> <p>You can compare lab grown diamonds, natural diamonds, 14K gold, 18K gold, platinum, and design directions side by side. The goal is to understand the tradeoffs before you spend.</p> </article> <article> <h3>Work locally or nationwide</h3> <p>Clients in New York, New Jersey, Pennsylvania, and the tri-state area can work locally. Nationwide clients can use Zoom, FaceTime, or video chat, with insured shipping available across the United States.</p> </article> </div> </section> ';
}

function buyingGuide(e) {
    const [t, a, n, i, o] = e;
    return ` <section class="seo-section guide-section"> <div class="section-heading"> <p class="eyebrow">Buying Guide</p> <h2>${a} buying guide</h2> </div> <div class="guide-grid"> <article> <h3>Start with purpose and budget</h3> <p>Decide whether the piece is for daily wear, bridal jewelry, a milestone gift, or a statement custom jewelry project. The best budget considers diamond size, gold weight, labor, certification, and whether the piece uses lab grown diamonds or natural diamonds.</p> </article> <article> <h3>Choose diamond and metal details</h3> <p>Compare VVS, VS, color, cut, carat weight, 14K gold, 18K gold, white gold, yellow gold, rose gold, and platinum. For ${a.toLowerCase()}, small changes in stone layout and gold weight can change the final quote.</p> </article> <article> <h3>Use private consultation</h3> <p>A private jeweler can source diamonds, build CAD previews, explain tradeoffs, and make the piece match your style instead of forcing a mass-market design.</p> </article> </div> <p class="seo-copy">${n} Relevant searches include ${o.join(", ")} plus ${locationTargets.join(", ")}.</p> </section> `;
}

function customProjectGallerySection() {
    return ` <section class="seo-section" aria-label="Original custom jewelry projects"> <div class="section-heading"> <p class="eyebrow">Owned Work & Design Inspiration</p> <h2>Custom pieces built around personal specifications</h2> </div> <div class="project-gallery-grid"> ${[ [ "queen-aurelia-oval-marquise-ring-catalog.webp", "Oval and marquise custom engagement ring" ], [ "custom-dejaun-diamond-name-pendant-catalog.webp", "Custom diamond name pendant" ], [ "custom-st-diamond-initial-pendant-front-catalog.webp", "Custom diamond initial pendant" ], [ "yellow-gold-diamond-cuban-link-bracelet-catalog.webp", "Yellow gold diamond Cuban link bracelet" ], [ "gemstone-leaf-wedding-band-set-catalog.webp", "Gemstone leaf wedding band set" ], [ "medusa-diamond-signet-ring-catalog.webp", "Custom diamond signet ring" ] ].map(([e, t]) => `<figure><img src="${asset(e)}" alt="${t} by The Don Jewelers & Jewelry" ${imageSafety}><figcaption>${t}</figcaption></figure>`).join("")} </div> <div class="builder-actions"> <a class="button button-gold" href="${internalLink("custom-orders")}">Request a Custom Project</a> <a class="button button-dark" href="${internalLink("request/appointment")}">Book Appointment</a> </div> </section> `;
}

function servicePage(e) {
    if(window.DonLocalGuides&&window.DonLocalGuides.get('/'+e)){const L=window.DonLocalGuides,g=L.get('/'+e);setSeo(g.title,g.description,{path:g.path,image:L.images[0].src.replace(/^\//,''),schema:[L.schema(g,siteUrl)[0]]});shell(L.render(g.path));return;}
    if(e==='engagement-rings-easton-pa'&&window.DonEastonGuide){const g=window.DonEastonGuide;setSeo(g.data.title,g.data.description,{path:g.data.path,image:g.data.images[0].src.replace(/^\//,''),schema:[{'@context':'https://schema.org','@type':'Service',name:'Custom engagement ring design in Easton, PA',areaServed:{'@type':'City',name:'Easton, Pennsylvania'},provider:{'@id':siteUrl+'/#jewelry-store'}}]});shell(g.render());return;} 
    const t = servicePages.find(([t]) => t === e);
    if (!t) return home();
    const [a, n, i, o, r, s, d = "NYC, Manhattan, and Lehigh Valley clients"] = t, l = [ [ `Can The Don Jewelers & Jewelry help with ${n.toLowerCase()}?`, `Yes. The Don Jewelers & Jewelry helps clients with ${n.toLowerCase()}, private jeweler consultation, diamond sourcing, custom CAD design, and quote guidance.` ], [ "Do you offer lab grown and natural diamond options?", "Yes. Lab grown diamonds and natural diamonds can be sourced by shape, carat weight, color, clarity, certification, and budget." ], [ `Do you serve ${d}?`, `Yes. The service area includes ${locationTargets.join(", ")}.` ], [ "Can I request financing?", "Jewelry financing may be available through third-party providers, subject to approval and provider terms." ] ], c = "nyc-diamond-district-jeweler" === a ? [ [ "Can The Don Jewelers & Jewelry help with New York's NYC Diamond District jewelry?", "Yes. The Don Jewelers & Jewelry helps clients who want access to NYC Diamond District jewelry, custom engagement rings, diamond sourcing, CAD design, and private jeweler guidance in a more personal setting." ], [ "Do you offer lab grown and natural diamond options?", "Yes. Lab grown diamonds and natural diamonds can be sourced by shape, carat weight, color, clarity, certification, and budget." ], [ "Do you serve New York, Pennsylvania, and nationwide clients?", "Yes. The Don Jewelers & Jewelry primarily serves the tri-state area, including New York, New Jersey, and Pennsylvania, and also works with clients across the United States. Clients outside the area can use Zoom, FaceTime, or video chat, with insured nationwide shipping available." ], [ "Can I request financing?", "Jewelry financing may be available through third-party providers, subject to approval and provider terms." ] ] : l, m = "nyc-diamond-district-jeweler" === a ? {
        eyebrow: "Plan Your Jewelry Experience",
        heading: "Choose the next step that fits you",
        body: "Each path is meant to help you feel oriented before you buy, whether you are planning an engagement ring, comparing custom design, or booking a private appointment."
    } : {};
    setSeo(serviceSeoTitle(a, n), i, {
        path: a,
        image: o,
        faqs: c,
        breadcrumbs: [ [ n, a ] ],
        schema: [ serviceSchema({
            id: a,
            title: n,
            description: i,
            image: o,
            keywords: r
        }) ]
    }), shell(` <main> ${pageHero("Luxury Private Jeweler", n, i, `<div class="hero-actions"><a class="button button-gold" href="${internalLink("custom-orders")}">Request a Quote</a><a class="button button-light" href="${internalLink("select-diamond")}">Browse Diamonds</a></div>`)} ${"free-engagement-ring-consultation" === a ? consultationOfferSection() : ""} ${serviceGuideSection(a)} <section class="seo-section split-seo"> <img src="${asset(o)}" alt="${n} by The Don Jewelers & Jewelry for ${d}" ${imageSafety}> <div> <p class="eyebrow">Private Jewelry Service</p> <h2>${n} for ${d}</h2> <p>${i}</p> <ul class="service-bullets"> <li>Private consultation before design or sourcing starts.</li> <li>Lab grown and natural diamond options when the piece calls for them.</li> <li>14K, 18K, white gold, yellow gold, rose gold, and platinum options by quote.</li> </ul> </div> </section> ${"jewelry-financing" === a ? financingGuideSection() : ""} ${"custom-jewelry-project-gallery" === a ? customProjectGallerySection() : ""} ${"nyc-diamond-district-jeweler" === a ? nycJewelerStorySection() : ""} ${"nyc-diamond-district-jeweler" === a ? "" : relatedProductGrid(r.join(" "))} ${relatedCategoryLinks(s, m)} ${faqSection(c)} </main> `);
}

function financingGuideSection() {
    const e = educationResources.find(e => "jewelry-financing" === e.slug);
    return ` <section class="seo-section financing-guide-section" aria-labelledby="financing-guide-title"> <div class="financing-provider-panel"> <span class="promo-code-chip">$500 CREDIT · QUALIFYING FINANCED ORDERS</span> <div class="bnpl-logos" aria-label="Eligible Buy Now, Pay Later providers"><span class="bnpl-logo affirm-logo">affirm</span><span class="bnpl-logo klarna-logo">Klarna.</span><span class="bnpl-logo afterpay-logo">Afterpay</span></div> <p>Subject to provider eligibility and approval. Terms are displayed before acceptance in secure Stripe Checkout.</p> </div> <div class="section-heading"> <p class="eyebrow">Financing Guide</p> <h2 id="financing-guide-title">Understand every step before you apply</h2> <p>Compare the possible providers, read the approval disclosures, and know how payments, returns, discounts, and custom orders work.</p> </div> <div class="trust-block-section"> ${(e?.sections || []).map(([e, t]) => `<article><strong>${htmlSafe(e)}</strong><p>${htmlSafe(t)}</p></article>`).join("")} </div> <div class="builder-actions"><a class="button button-gold" href="${internalLink("products")}">Shop Eligible Jewelry</a><a class="button button-dark" href="${internalLink("request/appointment")}">Ask About Financing</a><a class="button button-light" href="${phoneHref}">Call ${phoneDisplay}</a></div> </section> `;
}

function firstCustomOrderCreditSection() {
    return ` <section class="seo-section first-custom-credit" aria-labelledby="first-custom-credit-title"> <div><p class="eyebrow">Financed Custom Jewelry Offer</p><h2 id="first-custom-credit-title">Receive a $500 credit on qualifying financed custom jewelry</h2><p>Available on qualifying custom jewelry purchases of $2,500 or more when financed, subject to applicable terms. Confirm the offer and final quote with The Don Jewelers before ordering. Financing is subject to actual provider availability and customer eligibility.</p></div> <dl class="credit-terms"><div><dt>Credit</dt><dd>$500</dd></div><div><dt>Minimum order</dt><dd>$2,500</dd></div><div><dt>Who qualifies</dt><dd>Qualifying financed custom purchases</dd></div><div><dt>Combining offers</dt><dd>Applicable offer terms must be confirmed before ordering.</dd></div></dl> <div class="builder-actions"><a class="button button-gold" href="${internalLink("custom-orders?offer=first-custom-500")}">Claim in Custom Design Request</a><a class="button button-light" href="${phoneHref}">Call ${phoneDisplay}</a></div> </section>`;
}

function consultationOfferSection() {
    return ` <section class="seo-section"> <p class="eyebrow">Free Buyer Help</p> <h2>Get clear on diamond size, budget, setting style, and next steps before you spend.</h2> <div class="guide-grid"> <article> <h3>Compare lab vs natural diamonds</h3> <p>Review size, certification, color, clarity, cut, and price tradeoffs before choosing a center stone.</p> </article> <article> <h3>Plan a realistic ring budget</h3> <p>Talk through metal, carat size, diamond quality, financing, and timeline so the quote matches the goal.</p> </article> <article> <h3>Start a custom CAD direction</h3> <p>Bring inspiration photos and get guidance on what can be built, changed, upgraded, or simplified.</p> </article> </div> <div class="hero-actions"> <a class="button button-gold" href="${internalLink("request/contact?intent=free-engagement-ring-consultation")}">Request Free Consultation</a> <a class="button button-light" href="${phoneHref}">Call or Text ${phoneDisplay}</a> </div> </section> `;
}

function blogIndex() {
    setSeo("Jewelry Knowledge Center | Diamond Education & Buying Guides", "Read diamond education, jewelry buying guides, NYC jeweler advice, engagement ring tips, tennis chain guidance, financing explainers, and custom jewelry resources from The Don Jewelers & Jewelry.", {
        path: "blog",
        breadcrumbs: [ [ "Blog", "blog" ] ],
        schema: [ {
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Jewelry Knowledge Center",
            url: canonicalUrl("blog"),
            hasPart: [ ...educationResources, ...blogArticles ].slice(0, 25).map(e => ({
                "@type": "Article",
                headline: e.title,
                url: canonicalUrl(e.slug ? educationResources.includes(e) ? educationPath(e.slug) : `blog/${e.slug}` : "blog")
            }))
        } ]
    }), shell(` <main> ${pageHero("Jewelry Knowledge Center", "Diamond education and buying guides", "Learn how to buy engagement rings, diamond tennis chains, tennis bracelets, gold jewelry, custom pendants, lab grown diamonds, natural diamonds, watches, and custom jewelry.")} <section class="seo-section related-article-section"> <div class="section-heading"> <p class="eyebrow">Start Here</p> <h2>Core jewelry and diamond guides</h2> <p>These pages are written to help you understand the language of diamonds and fine jewelry before you request a quote, schedule an appointment, or start a custom project.</p> </div> <div class="article-card-grid"> ${educationResources.map(e => ` <a class="article-resource-card" href="${internalLink(educationPath(e.slug))}"> <img src="${asset(e.image || defaultSeoImage)}" alt="${e.title} education guide" ${imageSafety}> <span>${e.eyebrow}</span> <strong>${e.title}</strong> <em>${e.description}</em> </a> `).join("")} </div> </section> <section class="blog-grid"> ${serverSeoArticles.map(e => ` <article class="blog-card"> <img src="${asset(e.image)}" alt="${e.title}" ${imageSafety}> <div><p class="eyebrow">Original Buying Guide</p><h2><a href="/blog/${e.slug}" data-hard-navigation="true">${e.title}</a></h2><p>${e.description}</p></div> </article> `).join("")} ${blogArticles.map(e => ` <article class="blog-card"> <img src="${asset(e.image)}" alt="${e.title} jewelry guide" ${imageSafety}> <div> <p class="eyebrow">${e.keyword}</p> <h2><a href="${internalLink(`blog/${e.slug}`)}">${e.title}</a></h2> <p>${e.description}</p> </div> </article> `).join("")} </section> </main> `);
}

function blogArticlePage(e) {
    const t = blogArticles.find(t => t.slug === e);
    if (t || !serverSeoArticles.some(t => t.slug === e) || !document.querySelector(".resource-article")) return t ? void resourceArticlePage(t, {
        path: `blog/${t.slug}`,
        breadcrumbs: [ [ "Blog", "blog" ], [ t.title, `blog/${t.slug}` ] ],
        schemaType: "BlogPosting"
    }) : blogIndex();
}

function customOrderBand() {
    return ` <section class="custom-order-band"> <div> <p class="eyebrow">Custom Orders</p> <h2>Looking for something 1-of-1?</h2> <p>Message us for custom designs, custom stone sizes, custom shapes, and full custom jewelry projects. For quotes or additional questions, call or text ${phoneDisplay} or email ${contactEmail}.</p> </div> <div class="custom-order-actions"> <a class="button button-gold" href="#/custom-orders">Start Custom Order</a> <a class="button button-light" href="#/custom-orders">Message Us for Custom Design</a> <a class="button button-dark" href="#/request/contact">General Contact</a> </div> </section> `;
}

function googleReviewsSection() {
    return '<section class="google-reviews-section" aria-labelledby="google-reviews-title"><div class="section-heading"><p class="eyebrow">FROM OUR CLIENTS</p><h2 id="google-reviews-title">Personal pieces. Real stories.</h2><p>Client review excerpts from our Google profiles. Read the original reviews and latest updates on Google.</p><div class="google-profile-actions"><a class="button button-gold" href="https://www.google.com/maps?cid=10897305807300151837" target="_blank" rel="noopener noreferrer">Read Google Reviews ↗</a><a class="button button-light" href="https://share.google/z4jwjnAfyaquvfGCz" target="_blank" rel="noopener noreferrer">More Client Reviews ↗</a></div></div><div class="google-review-grid"><article class="google-review-card"><p class="review-stars" aria-label="5 out of 5 stars">★★★★★</p><blockquote>I couldn’t be happier with my custom engagement ring from Don Jewelers &amp; Jewelry! From the very beginning, the entire process was smooth, professional, and personalized. They took the time to listen to exactly what we…</blockquote><p><strong>Catlin Rogers</strong><span>Google review excerpt</span></p><details><summary>Read full saved review</summary><p>I couldn’t be happier with my custom engagement ring from Don Jewelers &amp; Jewelry! From the very beginning, the entire process was smooth, professional, and personalized. They took the time to listen to exactly what we wanted and brought our vision to life beautifully. The craftsmanship is absolutely stunning. Every detail is perfect, and the ring sparkles even more in person. I’ve received so many compliments, and I can’t stop looking at it! It’s clear they truly care about the quality of their work and making each piece special. If you’re looking for a trustworthy jeweler who creates beautiful custom jewelry and provides outstanding customer service, I highly recommend Don Jewelers &amp; Jewelry. They made such an important moment in our lives even more memorable. Thank you for creating a ring I’ll cherish forever! Located in Lehigh valley PA!</p></details><a class="textlink" href="https://share.google/z4jwjnAfyaquvfGCz" target="_blank" rel="noopener noreferrer">View on Google ↗</a></article><article class="google-review-card"><p class="review-stars" aria-label="5 out of 5 stars">★★★★★</p><blockquote>This is the best jeweler in town. This place is trustworthy, kind, and truly experienced. The Don made it happen—my wife’s engagement ring came out extremely beautiful. This is all 100% real jewelry; you won’t have to go…</blockquote><p><strong>Chris Torres</strong><span>Google review excerpt</span></p><details><summary>Read full saved review</summary><p>This is the best jeweler in town. This place is trustworthy, kind, and truly experienced. The Don made it happen—my wife’s engagement ring came out extremely beautiful. This is all 100% real jewelry; you won’t have to go anywhere else! Kay Jewelers has nothing on The Don!</p></details><a class="textlink" href="https://www.google.com/maps?cid=10897305807300151837" target="_blank" rel="noopener noreferrer">View on Google ↗</a></article><article class="google-review-card"><p class="review-stars" aria-label="5 out of 5 stars">★★★★★</p><blockquote>Los helped me out with a custom diamond pinky ring that looks great and helps represent the brand well! Thanks again !!</blockquote><p><strong>Alex Cruz</strong><span>Google review excerpt</span></p><a class="textlink" href="https://www.google.com/maps?cid=10897305807300151837" target="_blank" rel="noopener noreferrer">View on Google ↗</a></article><article class="google-review-card"><p class="review-stars" aria-label="5 out of 5 stars">★★★★★</p><blockquote>Had the wonderful opportunity to work with Carlos on a giveaway I won a beautiful gem stone Carlos turned it into a ring I don’t take off. The Final piece has so much depth and detail working with Carlos showed you still…</blockquote><p><strong>Los</strong><span>Google review excerpt</span></p><details><summary>Read full saved review</summary><p>Had the wonderful opportunity to work with Carlos on a giveaway I won a beautiful gem stone Carlos turned it into a ring I don’t take off. The Final piece has so much depth and detail working with Carlos showed you still have people who take pride in work. Thank don for the wonderful experience and service 💯</p></details><a class="textlink" href="https://www.google.com/maps?cid=10897305807300151837" target="_blank" rel="noopener noreferrer">View on Google ↗</a></article><article class="google-review-card"><p class="review-stars" aria-label="5 out of 5 stars">★★★★★</p><blockquote>Carlos is a 10/10 guy. Easy to deal with and completes all the orders I have in any reasonable timeframe!</blockquote><p><strong>Matthew Haddad</strong><span>Google review excerpt</span></p><a class="textlink" href="https://www.google.com/maps?cid=10897305807300151837" target="_blank" rel="noopener noreferrer">View on Google ↗</a></article><article class="google-review-card"><p class="review-stars" aria-label="5 out of 5 stars">★★★★★</p><blockquote>Carlos is not only efficient but knowledgeable about everything that he has crafted. Ensures that his clients gets EXACTLY what they are looking for! 🙏🏼 HIGHLY RECOMMEND</blockquote><p><strong>Johnny Billz</strong><span>Google review excerpt</span></p><a class="textlink" href="https://www.google.com/maps?cid=10897305807300151837" target="_blank" rel="noopener noreferrer">View on Google ↗</a></article><article class="google-review-card"><p class="review-stars" aria-label="5 out of 5 stars">★★★★★</p><blockquote>Thus is the jewelers to go to for custom engagement ring and lab grown diamond from the design to the pricing and experience was phonemal</blockquote><p><strong>Sasha</strong><span>Google review excerpt</span></p><a class="textlink" href="https://share.google/z4jwjnAfyaquvfGCz" target="_blank" rel="noopener noreferrer">View on Google ↗</a></article><article class="google-review-card"><p class="review-stars" aria-label="5 out of 5 stars">★★★★★</p><blockquote>Ordered a custom engagement ring. The owner, Carlos, was super knowledgeable, accommodating, and very fair on price, especially for the quality he provides. Truly a gem to work with.</blockquote><p><strong>Ahmed Mohammed</strong><span>Google review excerpt</span></p><a class="textlink" href="https://share.google/z4jwjnAfyaquvfGCz" target="_blank" rel="noopener noreferrer">View on Google ↗</a></article><article class="google-review-card"><p class="review-stars" aria-label="5 out of 5 stars">★★★★★</p><blockquote>Ordered something from here. He delivered in a timely manner and made sure I was happy with my piece.</blockquote><p><strong>Karen Meneses</strong><span>Google review excerpt</span></p><a class="textlink" href="https://share.google/z4jwjnAfyaquvfGCz" target="_blank" rel="noopener noreferrer">View on Google ↗</a></article><article class="google-review-card"><p class="review-stars" aria-label="5 out of 5 stars">★★★★★</p><blockquote>Top Quality jeweler. Id recommend dealing with Carlos.</blockquote><p><strong>Devon</strong><span>Google review excerpt</span></p><a class="textlink" href="https://share.google/z4jwjnAfyaquvfGCz" target="_blank" rel="noopener noreferrer">View on Google ↗</a></article></div></section>';
}

function fineJewelryNavigation() {
    const e = new URLSearchParams(location.search), t = e.get("type") || "", a = e.get("audience") || "";
    let n = [ [ "", "All Jewelry" ], [ "engagement", "Engagement Rings" ], [ "mens-bands", "Men’s Wedding Bands" ], [ "womens-bands", "Women’s Wedding Bands" ], [ "rings", "Rings" ], [ "earrings", "Earrings" ], [ "pendants", "Pendants" ], [ "necklaces", "Chains & Necklaces" ], [ "bracelets", "Bracelets" ], [ "anklets", "Anklets" ], [ "watches", "Watches" ], [ "custom", "Custom Collections" ] ];
    a && (n = n.filter(([e]) => ![ "tennis", "engagement", "mens-bands" ].includes(e))), 
    "men" === a && (n = n.filter(([e]) => ![ "engagement", "womens-bands", "anklets" ].includes(e))), 
    "women" === a && (n = n.filter(([e]) => ![ "mens-bands", "watches" ].includes(e)));
    const i = (e, t) => {
        const a = new URLSearchParams;
        return e && a.set("type", e), t && "custom" !== e && a.set("audience", t), "/products" + (a.size ? "?" + a : "");
    }, o = [ "", "men", "women" ].filter(e => !e || !([ "engagement", "womens-bands", "anklets" ].includes(t) && "men" === e || "mens-bands" === t && "women" === e));
    return '<nav class="jewelry-type-nav" aria-label="Fine jewelry categories">' + n.map(([e, n]) => '<a href="' + i(e, a) + '" ' + (e === t ? 'aria-current="page"' : "") + ">" + n + "</a>").join("") + "</nav>" + ([ "custom", "wholesale", "tennis", "engagement", "mens-bands" ].includes(t) ? "" : '<nav class="audience-nav" aria-label="Shop by style">' + o.map(e => '<a href="' + i(t, e) + '" ' + (e === a ? 'aria-current="page"' : "") + ">" + {
        "": "All",
        men: "Men’s",
        women: "Women’s"
    }[e] + "</a>").join("") + "</nav>");
}

function fineJewelryHomeSections() {
    return '<section class="fine-jewelry-intro section" id="fine-jewelry"><p class="eyebrow">Fine Jewelry</p><h2>Find your everyday extraordinary.</h2>' + fineJewelryNavigation() + "</section>" + [ [ "Anklets", "Light-catching details, beautifully considered.", "anklet" ], [ "Eternity bands", "A continuous expression of brilliance.", "eternity" ], [ "Diamond studs", "Emerald, oval, pear and round brilliant.", "featured-studs" ] ].map(([e, t, a]) => {
        const n = allProducts().filter(e => "featured-studs" === a ? featuredStuds.includes(e.id) : new RegExp(a, "i").test(e.name + " " + e.category));
        return "featured-studs" === a && n.sort((e, t) => featuredStuds.indexOf(e.id) - featuredStuds.indexOf(t.id)), 
        '<section class="section curated-jewelry"><div class="section-heading"><p class="eyebrow">The Collection</p><h2>' + e + "</h2><p>" + t + '</p></div><div class="product-grid">' + n.map(productCard).join("") + "</div></section>";
    }).join("");
}

function featuredEngagementHome() {
    const e = new Map(allProducts().map(e => [ e.id, e ]));
    return '<div class="featured-ring-grid" aria-label="Signature engagement rings">' + engagementDisplayOrder.map(t => e.get(t)).filter(Boolean).map(e => '<a class="engagement-preview-card" href="' + productUrl(e) + '"><img src="' + productImageSrc(e) + '" alt="' + htmlSafe(e.alt || e.name) + '" loading="lazy"><span><strong>' + htmlSafe(e.name) + "</strong><em>Explore design</em></span></a>").join("") + "</div>";
}

function customCollectionHomeSection() {
    const e = new Map(allProducts().map(e => [ e.id, e ]));
    return `<section class="section custom-collection-home" aria-labelledby="custom-collection-home-title"><div class="section-heading"><p class="eyebrow">Custom Jewelry &amp; Collections</p><h2 id="custom-collection-home-title">The Donya Floral Collection</h2><p>Sculptural petals. Brilliant diamonds. Discover our signature floral designs.</p></div><div class="product-grid">${[ "the-donya-rose-bloom-earrings", "the-donya-golden-bloom-earrings", "the-donya-midnight-bloom-earrings" ].map(t => e.get(t)).filter(Boolean).map(e => productCard(e)).join("")}</div><div class="hero-actions collection-more-action"><a class="button button-gold" href="${categoryUrl("custom-jewelry")}">View All Custom Jewelry</a><a class="button button-light" href="${internalLink("start-custom-ring-design")}">Start a Custom Design</a></div></section>`;
}

function home() {
    setSeo("The Don Jewelers & Jewelry NYC | Custom Fine Jewelry", "Established in 2022. Private jeweler specializing in custom engagement rings, certified diamonds and luxury jewelry. Serving NYC, Pennsylvania and clients nationwide.", {
        path: "/",
        image: defaultSeoImage,
        faqs: globalFaqs
    }), shell('<main id="top" class="cinematic-home"><section class="story" aria-label="The Don interactive jewelry story"><div class="stage" id="stage"><img class="reference is-current" src="/assets/cinematic/green-oval.webp" width="1536" height="1024" fetchpriority="high" alt="Oval green gemstone engagement ring with a yellow-gold band and round diamond clusters"><canvas id="jewel-canvas" aria-label="Interactive three-dimensional green gemstone ring design study"></canvas><div class="grid" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>\n<div class="view-switch" aria-label="Ring viewing options"><button id="photo-view" aria-pressed="true">The photograph</button><button id="model-view" aria-pressed="false">Explore in 3D</button></div>\n<article class="chapter active" data-chapter="0" aria-hidden="false"><p class="eyebrow">THE DON JEWELERS · NEW YORK</p><h1>Some pieces<br><em>are everything.</em></h1><p class="chapter-copy">Art you don\'t hang on a wall.<br>You wear it. You feel it. You make it yours.</p><div class="chapter-actions"><a class="gold-link" href="#collections">Find your forever <svg viewBox="0 0 32 20"><path d="M1 10h28M21 2l8 8-8 8"/></svg></a><button class="quiet-link" id="discover-ring">Discover the ring</button></div></article>\n<article class="chapter" data-chapter="1" aria-hidden="true" inert><p class="eyebrow">01 / THE PRESENCE</p><h2>A different<br><em>kind of rare.</em></h2><p class="chapter-copy">Extraordinary color. Brilliant diamonds. A new reason to look closer from every angle.</p><div class="chapter-actions"><button class="gold-link reference-button" id="reference-open">See the design <svg viewBox="0 0 32 20"><path d="M1 10h28M21 2l8 8-8 8"/></svg></button></div></article>\n<article class="chapter chapter3" data-chapter="2" aria-hidden="true" inert><p class="eyebrow">02 / THE CRAFT</p><h2>Nothing<br><em>accidental.</em></h2><p class="chapter-copy">The sweep of the gold. The light between the stones. A personal vision, considered in every detail.</p><div class="chapter-actions"><a href="#atelier" class="gold-link">Inside the custom studio <svg viewBox="0 0 32 20"><path d="M1 10h28M21 2l8 8-8 8"/></svg></a></div></article>\n<article class="chapter chapter4" data-chapter="3" aria-hidden="true" inert><p class="eyebrow">03 / YOUR FOREVER</p><h2>Made to be<br><em>your story.</em></h2><p class="chapter-copy">Begin with a feeling. Build something only you could have imagined. Your private jeweler is here.</p><div class="chapter-actions"><a class="gold-link" href="/request/custom">Begin your design <svg viewBox="0 0 32 20"><path d="M1 10h28M21 2l8 8-8 8"/></svg></a></div></article>\n<nav class="chapter-nav" aria-label="Jewelry story chapters"><button aria-label="View introduction" class="active" aria-current="step" data-step="0"></button><button aria-label="View the presence" data-step="1"></button><button aria-label="View the craft" data-step="2"></button><button aria-label="View your forever" data-step="3"></button></nav><p class="notice model-help">Interactive design study. Details confirmed during consultation.<br>Scroll to orbit · drag to explore.</p><div class="stage-foot"><span class="scroll-hint">SCROLL TO DISCOVER</span><div class="piece-caption">AN EXPRESSION OF THE DON<small>YOUR VISION. OUR CRAFT.</small><span class="three-status" id="three-status" role="status"></span></div></div></div></section>\n<div class="marquee-note" aria-label="Jeweler services"><span>GIA &amp; IGI DIAMOND OPTIONS</span><span>CUSTOM DESIGN, ONE TO ONE</span><span>INSURED NATIONWIDE SHIPPING</span></div>\n<section class="collections" id="collections"><div class="section-top"><div><p class="eyebrow">THE ENGAGEMENT COLLECTION</p><h2>Objects of <em>Desire.</em></h2></div><a class="gold-link" href="/category/engagement-rings">Discover every ring <svg viewBox="0 0 32 20"><path d="M1 10h28M21 2l8 8-8 8"/></svg></a></div><div class="collection-grid color-ring-edit" aria-label="Six signature engagement rings">\n<article class="product"><a class="photo" href="/products/giardino-verde-oval-engagement-ring-green-oval-cluster-engagement-ring" aria-label="Explore Verde Oval Engagement Ring"><img src="/assets/customer-products/green-oval-cluster-engagement-ring-catalog.webp" alt="Verde Oval Engagement Ring, green oval diamond" loading="lazy" decoding="async" width="1200" height="800"></a><p class="product-type">Green oval</p><h3>Verde</h3><a class="gold-link" href="/products/giardino-verde-oval-engagement-ring-green-oval-cluster-engagement-ring" aria-label="Discover Verde Oval Engagement Ring">Discover the ring <svg aria-hidden="true" viewBox="0 0 32 20"><path d="M1 10h28M21 2l8 8-8 8"/></svg></a></article>\n<article class="product"><a class="photo" href="/products/luce-di-como-oval-engagement-ring-ice-blue-oval-cascade-engagement-ring" aria-label="Explore Cielo Oval Engagement Ring"><img src="/assets/customer-products/ice-blue-oval-cascade-engagement-ring-catalog.webp" alt="Cielo Oval Engagement Ring, ice-blue oval diamond" loading="lazy" decoding="async" width="1200" height="800"></a><p class="product-type">Ice-blue oval</p><h3>Cielo</h3><a class="gold-link" href="/products/luce-di-como-oval-engagement-ring-ice-blue-oval-cascade-engagement-ring" aria-label="Discover Cielo Oval Engagement Ring">Discover the ring <svg aria-hidden="true" viewBox="0 0 32 20"><path d="M1 10h28M21 2l8 8-8 8"/></svg></a></article>\n<article class="product"><a class="photo" href="/products/ros-e-de-monaco-pear-engagement-ring-pink-pear-blossom-engagement-ring" aria-label="Explore Aurora Pear Engagement Ring"><img src="/assets/customer-products/pink-pear-blossom-engagement-ring-catalog.webp" alt="Aurora Pear Engagement Ring, pink pear diamond" loading="lazy" decoding="async" width="1200" height="800"></a><p class="product-type">Pink pear</p><h3>Aurora</h3><a class="gold-link" href="/products/ros-e-de-monaco-pear-engagement-ring-pink-pear-blossom-engagement-ring" aria-label="Discover Aurora Pear Engagement Ring">Discover the ring <svg aria-hidden="true" viewBox="0 0 32 20"><path d="M1 10h28M21 2l8 8-8 8"/></svg></a></article>\n<article class="product"><a class="photo" href="/products/sole-di-venezia-marquise-engagement-ring-champagne-marquise-scroll-engagement-ring" aria-label="Explore Miel Marquise Engagement Ring"><img src="/assets/customer-products/champagne-marquise-scroll-engagement-ring-catalog.webp" alt="Miel Marquise Engagement Ring, champagne marquise diamond" loading="lazy" decoding="async" width="1200" height="800"></a><p class="product-type">Champagne marquise</p><h3>Miel</h3><a class="gold-link" href="/products/sole-di-venezia-marquise-engagement-ring-champagne-marquise-scroll-engagement-ring" aria-label="Discover Miel Marquise Engagement Ring">Discover the ring <svg aria-hidden="true" viewBox="0 0 32 20"><path d="M1 10h28M21 2l8 8-8 8"/></svg></a></article>\n<article class="product"><a class="photo" href="/products/riviera-azzurra-marquise-engagement-ring-blue-marquise-infinity-engagement-ring" aria-label="Explore Azul Marquise Engagement Ring"><img src="/assets/customer-products/blue-marquise-infinity-engagement-ring-catalog.webp" alt="Azul Marquise Engagement Ring, blue marquise diamond" loading="lazy" decoding="async" width="1200" height="800"></a><p class="product-type">Blue marquise</p><h3>Azul</h3><a class="gold-link" href="/products/riviera-azzurra-marquise-engagement-ring-blue-marquise-infinity-engagement-ring" aria-label="Discover Azul Marquise Engagement Ring">Discover the ring <svg aria-hidden="true" viewBox="0 0 32 20"><path d="M1 10h28M21 2l8 8-8 8"/></svg></a></article>\n<article class="product"><a class="photo" href="/products/fiore-di-rosa-cushion-engagement-ring-blush-floral-cushion-engagement-ring" aria-label="Explore Rosa Cushion Engagement Ring"><img src="/assets/customer-products/blush-floral-cushion-engagement-ring-catalog.webp" alt="Rosa Cushion Engagement Ring, pink cushion diamond" loading="lazy" decoding="async" width="1200" height="800"></a><p class="product-type">Pink cushion</p><h3>Rosa</h3><a class="gold-link" href="/products/fiore-di-rosa-cushion-engagement-ring-blush-floral-cushion-engagement-ring" aria-label="Discover Rosa Cushion Engagement Ring">Discover the ring <svg aria-hidden="true" viewBox="0 0 32 20"><path d="M1 10h28M21 2l8 8-8 8"/></svg></a></article></div></section>\n<section class="atelier" id="atelier"><div class="atelier-photo"><img src="/mens-band-black-03-catalog.webp" alt="Imperial Scroll Diamond Men\'s Band by The Don Jewelers" loading="lazy" width="800" height="900"></div><div class="atelier-copy"><p class="eyebrow">THE CUSTOM STUDIO</p><h2>Your idea.<br><em>Our signature.</em></h2><p>From the first conversation to the final detail, create something with a presence all its own. Engagement rings, personal heirlooms, extraordinary one-of-a-kind pieces.</p><a class="gold-link" href="/request/custom">Let\'s create your piece <svg viewBox="0 0 32 20"><path d="M1 10h28M21 2l8 8-8 8"/></svg></a><a class="gold-link" data-hard-navigation="true" href="/wholesale/catalog.html">Wholesale &amp; Special Offers</a></div></section>\n<section class="choices"><p class="eyebrow">FIND YOUR POINT OF VIEW</p><h2>Jewelry. <em>On your terms.</em></h2><div class="choice-row"><a href="/products?audience=women">For her <svg class="link-arrow" viewBox="0 0 32 20"><path d="M1 10h28M21 2l8 8-8 8"/></svg></a><a href="/products?audience=men">For him <svg class="link-arrow" viewBox="0 0 32 20"><path d="M1 10h28M21 2l8 8-8 8"/></svg></a><a href="/select-diamond">Choose your diamond <svg class="link-arrow" viewBox="0 0 32 20"><path d="M1 10h28M21 2l8 8-8 8"/></svg></a></div></section>\n<section class="review"><p class="eyebrow">PERSONAL PIECES. REAL STORIES.</p><blockquote>“Carlos is a 10/10 guy. Easy to deal with and completes all the orders I have in any reasonable timeframe!”</blockquote><p class="source">MATTHEW HADDAD · GOOGLE REVIEW EXCERPT</p><a class="gold-link" href="https://www.google.com/maps?cid=10897305807300151837" target="_blank" rel="noopener noreferrer">Read the reviews on Google</a></section>\n<section class="invite"><p class="eyebrow">YOUR PRIVATE JEWELER</p><h2>Exceptional taste.<br><em>A personal connection.</em></h2><a class="gold-link" href="/request/appointment">Meet your jeweler <svg viewBox="0 0 32 20"><path d="M1 10h28M21 2l8 8-8 8"/></svg></a><div class="credit"><strong>$500</strong><span>YOUR FIRST CUSTOM-ORDER CREDIT<br>New clients · Eligible orders of $2,500+ · Terms apply</span><a href="/jewelry-financing">Offer & financing details</a></div></section>\n<dialog class="gallery-view" id="reference-dialog"><div class="modal-head"><span>THE DON · DESIGN DETAIL</span><button aria-label="Close reference image">Close</button></div><img src="/assets/cinematic/green-oval.webp" alt="Verde Oval Engagement Ring by The Don Jewelers"></dialog><div class="cursor-aura" aria-hidden="true"></div></main>');
}

function productGrid(e, t, a = "", n = "", i = "", o = "", r = {}) {
    e = jewelryFilters.select(e, new URLSearchParams(location.search), diamondOriginByProduct);
    setSeo(r.path === "category/engagement-rings" || r.path === "/category/engagement-rings" ? "Diamond Engagement Rings | Shop Designs | The Don Jewelers" : `${t} | ${businessName}`, r.path === "category/engagement-rings" || r.path === "/category/engagement-rings" ? "Browse oval, marquise, pear and other diamond engagement ring designs. Choose your stone and gold or platinum setting, or request a private consultation." : a || `${t} from ${businessName}. Shop custom jewelry, diamond jewelry, engagement rings, gold jewelry, and private jeweler services across NYC, Manhattan, Lehigh Valley, Easton, Bethlehem, Allentown, and Pennsylvania.`, {
        path: r.path || currentRoutePath(),
        image: r.image || e[0]?.image || defaultSeoImage,
        breadcrumbs: r.breadcrumbs || [ [ "Jewelry", r.path || currentRoutePath() ] ]
    }), shell(` <main> ${pageHero("The Collection", t, a, n)} ${browsingControls(productFilterPanel())} <section class="product-grid" ${o ? `id="${o}"` : ""}>${e.map(productCard).join("")}</section> ${trustBlockSection()} ${i} </main> `), 
    wireProductFilterPanel();
}

function productFilterPanel() {
    return ' <section class="product-filter-panel" aria-label="Product filters"> <label>Search <input id="product-filter-search" type="search" placeholder="Oval ring, Cuban chain, pendant"> </label> <label>Max price <select id="product-filter-price"> <option value="">Any price</option> <option value="1000">Under $1,000</option> <option value="2500">Under $2,500</option> <option value="5000">Under $5,000</option> <option value="10000">Under $10,000</option> </select> </label> <label>Metal / color <select id="product-filter-metal"> <option value="">Any metal</option> <option>Yellow Gold</option> <option>White Gold</option> <option>Rose Gold</option> <option>Platinum</option> <option>Silver</option> </select> </label> <button class="button button-light" type="button" id="product-filter-reset">Reset</button> </section> ';
}

function searchText(e) {
    return Array.isArray(e) ? e.map(searchText).join(" ") : e && "object" == typeof e ? Object.values(e).map(searchText).join(" ") : String(e || "");
}

function productSearchHaystack(e) {
    return [ productName(e), e.category, e.priceLabel, e.description, e.lede, e.alt, e.badges, e.fields, e.specs ].map(searchText).join(" ").toLowerCase();
}

function serviceSearchHaystack(e) {
    return [ e[1], e[2], e[4], e[6] ].map(searchText).join(" ").toLowerCase();
}

function categorySearchHaystack(e) {
    return e.map(searchText).join(" ").toLowerCase();
}

function searchPage(e = new URLSearchParams) {
    const t = String(e.get("q") || "").trim(), a = t.toLowerCase(), n = catalogSearchCriteria(t, e.get("audience") || "", e.get("type") || ""), i = a ? allProducts().filter(e => matchesCatalogSearch(e, t, n.audience, n.type)).slice(0, 36) : [], o = a && !n.audience ? categories.filter(e => categorySearchHaystack(e).includes(a)).slice(0, 12) : [], r = a && !n.audience ? servicePages.filter(e => serviceSearchHaystack(e).includes(a)).slice(0, 12) : [];
    setSeo(`Search ${t || "Jewelry"} | ${businessName}`, "Search The Don Jewelers & Jewelry for engagement rings, diamonds, custom jewelry, products, guides, and quote request pages.", {
        path: "search" + (t ? `?q=${encodeURIComponent(t)}` : ""),
        image: defaultSeoImage,
        noindex: !0,
        breadcrumbs: [ [ "Search", "search" ] ]
    }), shell(` <main> ${pageHero("Search", t ? `Search results for "${htmlSafe(t)}"` : "Search the website", "Find engagement rings, loose diamonds, custom jewelry, product pages, guides, and quote request options.", ` <form class="search-page-form global-search" role="search" aria-label="Search the website"> <input name="q" type="search" value="${htmlSafe(t)}" placeholder="Search engagement rings, diamond pendants, chains..." aria-label="Search the website"> <button class="button button-gold" type="submit">Search</button> </form> `)} <section class="search-results-section"> <div class="section-heading"> <p class="eyebrow">Product Results</p> <h2>${i.length ? `${i.length} product matches` : "No direct product matches yet"}</h2> </div> <div class="product-grid">${i.length ? i.map(productCard).join("") : '<div class="empty-state">Try a broader term like "oval", "engagement ring", "pendant", "Cuban", or submit a request and we will source it.</div>'}</div> </section> <section class="search-results-section"> <div class="section-heading"> <p class="eyebrow">Marketplace & Supplier Results</p> <h2>Matching jewelry from the full catalog</h2> </div> <div class="product-grid" id="search-api-results"> ${t ? Array.from({
        length: 4
    }, () => '<div class="product-card product-skeleton" aria-hidden="true"></div>').join("") : '<div class="empty-state">Search by item type, diamond shape, metal, stock number, or style.</div>'} </div> </section> <section class="search-results-section"> <div class="section-heading"> <p class="eyebrow">Live Diamond Results</p> <h2>Matching CVD diamond inventory</h2> </div> <div class="diamond-inventory-grid" id="search-diamond-results"> ${t ? Array.from({
        length: 3
    }, () => '<div class="product-card product-skeleton" aria-hidden="true"></div>').join("") : '<div class="empty-state">Search by diamond shape, carat, color, clarity, stock number, or IGI report.</div>'} </div> </section> <section class="search-results-section"> <div class="section-heading"> <p class="eyebrow">Pages & Categories</p> <h2>Related places to continue</h2> </div> <div class="search-link-grid"> ${o.map(([e, t, a]) => `<a href="${[ "custom-orders", "select-diamond", "start-custom-ring-design" ].includes(e) ? internalLink(e) : categoryUrl(e)}"><img src="${mediaSrc(a)}" alt="${htmlSafe(t)}" ${imageSafety}><span>${htmlSafe(t)}</span></a>`).join("")} ${r.map(([e, t, a]) => `<a href="${internalLink(e)}"><strong>${htmlSafe(t)}</strong><small>${htmlSafe(a)}</small></a>`).join("")} <a href="${internalLink("select-diamond")}"><strong>Live Diamond Selection</strong><small>Search certified diamonds and request sourcing.</small></a> <a href="${internalLink("start-custom-ring-design")}"><strong>Start Custom Ring Design</strong><small>Send engagement ring options, budget, and inspiration.</small></a> <a href="${internalLink("request/contact?intent=website-search-help")}"><strong>Request Help Finding It</strong><small>Send us what you are looking for and we will reply.</small></a> </div> </section> </main> `), 
    wireSearchApiResults(t, i.map(e => e.id), n), wireSearchDiamondResults(t);
}

async function wireSearchApiResults(e, t = [], a = {}) {
    const n = document.getElementById("search-api-results");
    if (n && e) try {
        const i = new URLSearchParams({
            search: e,
            limit: "36",
            page: "1",
            catalogVersion: "tennis-builder-20261027-r9"
        });
        a.audience && i.set("audience", a.audience), a.type && i.set("type", a.type);
        const o = await fetchWithTimeout(`/api/products?${i}`), r = await o.json();
        if (!r.ok) throw new Error(r.message || "Product search failed.");
        const s = new Set(t), d = (r.items || []).filter(e => !s.has(e.id)).slice(0, 24);
        n.innerHTML = d.length ? d.map((e, t) => savedProductCard(e, t)).join("") : '<div class="empty-state">No additional catalog items matched. Try "lab diamond", "bracelet", "pendant", "ring", "gold", or request help finding it.</div>';
    } catch {
        n.innerHTML = '<div class="empty-state">Full catalog search is temporarily unavailable. Local products and request forms are still available.</div>';
    }
}

function diamondSearchHaystack(e) {
    return [ e.id, e.stockNumber, e.reportNumber, e.shape, e.carat, e.color, e.clarity, e.cut, e.polish, e.symmetry, e.certificate, e.lab, e.growthMethod, e.diamondType ].map(searchText).join(" ").toLowerCase();
}

function searchDiamondResultCard(e) {
    const t = safeExternalUrl(e.imageUrl || e.mediaUrl), a = liveDiamondUrl(e), n = numericPrice(String(e.price || "").replace(/[^0-9.]/g, "")), i = `${e.shape || "CVD"} ${e.carat ? `${e.carat}ct ` : ""}Diamond`;
    return ` <article class="diamond-inventory-card"> ${t ? `<a href="${a}" aria-label="View ${htmlSafe(i)}"><img class="diamond-inventory-image" src="${htmlSafe(t)}" alt="${htmlSafe(i)}" loading="lazy"></a>` : ""} <div> <p class="eyebrow">${htmlSafe(e.diamondType || "Live CVD Diamond")}</p> <h3><a href="${a}">${htmlSafe(i)}</a></h3> <p class="muted">${htmlSafe(diamondSpecs(e))}</p> ${e.stockNumber ? `<p class="diamond-report-pill">Stock # ${htmlSafe(e.stockNumber)}</p>` : ""} ${e.reportNumber ? `<p class="diamond-report-pill">IGI Report # ${htmlSafe(e.reportNumber)}</p>` : ""} ${n ? `<p class="product-price">${htmlSafe(money.format(n))}</p>` : ""} </div> <div class="builder-actions"> <a class="button button-light" href="${a}">View Details</a> <a class="button button-gold" href="#/request/product?product=${encodeURIComponent(i)}&category=Live%20Diamond%20Selection&intent=search-result">Request This Diamond</a> </div> </article> `;
}

async function wireSearchDiamondResults(e) {
    const t = document.getElementById("search-diamond-results");
    if (t && e) try {
        const a = [ "/api/diamonds/certified?page=1", "/api/diamonds/certified-color?page=1" ], n = await Promise.allSettled(a.map(async e => {
            const t = await fetchWithTimeout(e, {}, 2e4), a = await t.json();
            if (!t.ok || !a.ok) throw new Error(a.message || a.error || "Diamond inventory unavailable.");
            return a.diamonds || [];
        })), i = e.toLowerCase(), o = n.flatMap(e => "fulfilled" === e.status ? e.value : []).filter(e => diamondSearchHaystack(e).includes(i)).slice(0, 12);
        t.innerHTML = o.length ? o.map(searchDiamondResultCard).join("") : '<div class="empty-state">No live diamonds matched that search. Try a shape like "oval" or "round", or request help sourcing a diamond.</div>';
    } catch {
        t.innerHTML = '<div class="empty-state">Live diamond search is temporarily unavailable. Use Live Diamond Selection or send a product inquiry and we will source options.</div>';
    }
}

function wireProductFilterPanel() {
    const e = [ ...document.querySelectorAll(".product-grid .product-card") ];
    if (!e.length) return;
    const t = document.getElementById("product-filter-search"), a = document.getElementById("product-filter-price"), n = document.getElementById("product-filter-metal"), i = document.getElementById("product-filter-diamond"), o = document.getElementById("product-filter-reset"), r = () => {
        const o = String(t?.value || "").trim().toLowerCase(), r = Number(a?.value || 0), s = String(n?.value || "").toLowerCase(), d = String(i?.value || "").toLowerCase();
        e.forEach(e => {
            const t = e.textContent.toLowerCase(), a = t.match(/\$([0-9,]+)/), n = a ? Number(a[1].replace(/,/g, "")) : 0, i = (!o || t.includes(o)) && (!r || !n || n <= r) && (!s || t.includes(s)) && (!d || t.includes(d));
            e.hidden = !i;
        });
    };
    [ t, a, n, i ].forEach(e => e?.addEventListener("input", r)), o?.addEventListener("click", () => {
        t && (t.value = ""), a && (a.value = ""), n && (n.value = ""), i && (i.value = ""), 
        r();
    });
}

function productMatchesCategory(e, t) {
    return e.category === t || (e.secondaryCategories || []).includes(t);
}

const braceletFeaturedIds = [ "ever-band", "lgd-jewelry-TJ6417TBC", "lgd-jewelry-LGD3645BFC", "lgd-jewelry-LGD3624BFC", "lgd-jewelry-LGD3602BFC" ], chainDisplayImagePool = [ "yellow-gold-cuban-chain-display-catalog.webp", "yellow-gold-cuban-link-chain-catalog.webp", "yellow-gold-rope-chain-triple-catalog.webp", "yellow-gold-layered-figaro-chain-catalog.webp", "yellow-gold-rope-chain-flat-catalog.webp", "silver-cross-chain-catalog.webp", "triple-row-diamond-tennis-bracelet-catalog.webp" ];

function savedProductImage(e, t = 0) {
    let a = e.imageUrl || e.image || e.metadata?.imageUrl || e.metadata?.image || e.gallery?.[0] || "";
    return a && !/^https?:\/\//i.test(String(a)) && /\.(?:png|jpe?g)$/i.test(String(a)) && (a = asset(String(a).replace(/^\//, "").replace(/\.(?:png|jpe?g)$/i, "-catalog.webp"))), 
    "Chains" === e.category && /triple-row-diamond-tennis-bracelet/i.test(a) ? asset(chainDisplayImagePool[t % chainDisplayImagePool.length]) : a ? mediaSrc(a) : "";
}

function savedProductCard(e, t = 0) {
    const a = Number(e.price ?? (e.priceCents ? e.priceCents / 100 : 0)), n = catalogProductUrl(e), i = savedProductImage(e, t);
    const navigation = e.source === "diamond-wholesale" ? 'data-hard-navigation="true"' : "";
    return ` <article class="product-card"> <a ${navigation} href="${n}" class="product-image-link" aria-label="View ${htmlSafe(e.name)}"> ${i ? `<img src="${htmlSafe(i)}" alt="${htmlSafe(e.alt || e.name)}" loading="${t < 6 ? "eager" : "lazy"}" decoding="async" fetchpriority="${t < 6 ? "high" : "low"}" width="720" height="720" onerror="this.onerror=null;this.src='${asset(fallbackImage)}';">` : '<div class="product-image-placeholder photo-request"><span>The Don</span><small>Product photography available on request</small></div>'} </a> <div class="product-card-body"> <p class="eyebrow">${htmlSafe(productAudienceLabel(e))}</p> <h3>${htmlSafe(e.name)}</h3> <p class="muted">${a ? ["diamond-wholesale","wholesale-catalog"].includes(e.source) ? money.format(a) : `Starting at ${money.format(a)}` : htmlSafe(e.priceLabel || "Pricing Available Upon Request")}</p> <div class="card-actions"> <a class="button button-dark" ${navigation} href="${n}">View Details</a> ${!a || e.requiresQuote || e.metadata?.requiresQuote || !1 === e.available ? `<a class="button button-gold" href="${requestHref(e, "custom-quote")}">Request Pricing</a>` : productCheckoutButton(e, a, "Buy Now")} </div> </div> </article> `;
}

function tennisBuilderPage(e = {}) {
    setSeo("Build Your Tennis Chain or Bracelet | The Don Jewelers", "Price a made-to-order 14K gold lab-grown diamond tennis chain or bracelet instantly. Choose your stone size, length and gold color and check out securely.", {
        path: "custom-tennis-builder"
    }), shell(`<main>${pageHero("Made for You", "Build your tennis piece", "Choose your stone size, length and gold. See your price instantly and check out securely. Made to order in 14K gold.")}<section id="tennis-builder-root" class="tennis-builder-root" aria-label="Custom tennis chain and bracelet builder"><p role="status">Loading your design options…</p></section></main>`);
    const t = document.getElementById("tennis-builder-root");
    if (window.DonTennisBuilder) return window.DonTennisBuilder.mount(t, e);
    const a = document.createElement("script");
    a.src = "/tennis-builder.js?v=tennis-builder-20261101-v2", a.onload = () => {
        t.isConnected && window.DonTennisBuilder.mount(t, e);
    }, a.onerror = () => {
        t.isConnected && (t.innerHTML = '<p>The builder could not load. <a href="/request/product?product=Custom%20Tennis%20Jewelry">Request your design directly</a>.</p>');
    }, document.head.appendChild(a);
}

function wholesaleCollectionPage() {
    const sku = new URLSearchParams(location.search).get("buy");
    if (/^TD-(ND|LG)-\d{3}$/.test(sku)) {
        shell(`<main class="section"><h1>Wholesale checkout</h1><p>${sku}</p><button type="button" class="button button-gold" data-buy-product="${sku}">Continue to secure checkout</button> <a data-hard-navigation="true" href="/wholesale/catalog.html#${sku}">Back to collection</a></main>`);
        startProductCheckout(document.querySelector("[data-buy-product]"));
        return;
    }
    location.replace("/wholesale/catalog.html");
}

function wholesaleProductDetail(e) {
    const t = Number(e.price || 0), a = e.specs || {}, n = requestHref(e, "catalog-quote"), i = [ [ "Design reference", e.externalId ], [ "Metal", a.metal ], [ "Total carat weight", a.caratWeight ? a.caratWeight + " CTW" : "" ], [ "Metal weight", a.grossWeight ? a.grossWeight + " g" : "" ], [ "Stone shape", a.shape ], [ "Diamond origin", a.diamondType || "Confirmed with your quote" ], [ "Length", a.size ], [ "Diamond count", a.diamondPieces ], [ "Stone size", a.stoneSize ] ].filter(([, e]) => e);
    setSeo(e.name + " | The Don Jewelers", e.description, {
        path: catalogProductUrl(e).replace(/^\//, ""),
        image: e.imageUrl,
        type: "product"
    }), trackEvent("view_item", {
        item_id: e.id,
        item_name: e.name,
        item_category: e.category,
        value: t,
        currency: "USD"
    }), shell(`<main><nav class="product-breadcrumbs" aria-label="Breadcrumb"><a data-hard-navigation="true" href="/wholesale/catalog.html">Wholesale & Special Offers</a><span aria-hidden="true">/</span><span>${htmlSafe(e.externalId || e.name)}</span></nav><section class="product-detail-hero supplier-product-hero wholesale-detail"><div class="product-media-stack"><img src="${htmlSafe(e.imageUrl)}" alt="${htmlSafe(e.name)}" width="800" height="800" fetchpriority="high" decoding="async"></div><div><p class="eyebrow">The Tennis Collection</p><h1>${htmlSafe(e.name)}</h1><p class="product-detail-price">${t ? money.format(t) : "Private quote"}</p><p>${htmlSafe(e.description)}</p><dl class="summary-list">${i.map(([e, t]) => "<div><dt>" + htmlSafe(e) + "</dt><dd>" + htmlSafe(t) + "</dd></div>").join("")}</dl><div class="builder-actions"><a class="button button-gold" href="${n}">Request Your Quote</a><a class="button button-light" data-hard-navigation="true" href="/wholesale/catalog.html">Explore the Collection</a></div><p class="muted">We confirm your specifications and final price before sending secure payment instructions.</p></div></section>${e.gallery?.length ? `<section class="wholesale-specification"><details><summary>View original design specifications</summary>${e.gallery.map(t => '<img src="' + htmlSafe(t) + '" alt="Original catalog specifications for ' + htmlSafe(e.externalId) + '" loading="lazy" width="888" height="1149">').join("")}</details></section>` : ""}</main>`);
}

function databaseCategoryPage(e, t) {
    const a = new URLSearchParams(location.search).get("type") || "";
    if ("all" === e && "wholesale" === a) return wholesaleCollectionPage();
    "all" === e && (t = {
        engagement: "Engagement Rings",
        "mens-bands": "Men’s Wedding Bands",
        "womens-bands": "Women’s Wedding Bands",
        rings: "Rings",
        necklaces: "Chains & Necklaces",
        watches: "Watches",
        earrings: "Earrings",
        pendants: "Pendants",
        bracelets: "Bracelets",
        tennis: "Tennis Chains & Bracelets",
        anklets: "Anklets",
        custom: "Custom Designs & Collections",
        wholesale: "Wholesale & Special Offers"
    }[a] || "Fine Jewelry");
    const n = new URLSearchParams(location.search).get("audience");
    "all" === e && n && "custom" !== a && (t = ("men" === n ? "Men’s" : "Women’s") + " " + (a ? t.replace(/^(?:Men’s|Women’s) /, "") : "Jewelry"));
    const i = "all" === e || "cvd-lab-grown-diamond-jewelry" === e ? "" : t, o = "all" === e ? "products" : categoryUrl(e), r = "all" === e ? allProducts() : "cvd-lab-grown-diamond-jewelry" === e ? allProducts().filter(e => !/^Custom Jewelry/i.test(e.category || "") && ("lgd-jewelry" === e.source || /lab|cvd|grown/i.test(productSearchHaystack(e)))) : allProducts().filter(e => !t || productMatchesCategory(e, t));
    setSeo("all" === e && !a && !n ? "Shop Fine Jewelry & Diamonds | The Don Jewelers" : `Shop ${t || "Jewelry"} | ${businessName}`, "all" === e && !a && !n ? "Explore certified diamond jewelry, engagement rings, tennis chains, bracelets, earrings and custom designs. Shop or request a private jeweler consultation." : `Shop ${t || "luxury jewelry"} from ${businessName}, a private jeweler for custom jewelry, lab grown diamonds, natural diamonds, engagement rings, wedding bands, chains, pendants, bracelets, and watches.`, {
        path: o,
        image: defaultSeoImage,
        breadcrumbs: [ [ "Jewelry", o ] ]
    }), shell(` <main> ${pageHero("The Collection", htmlSafe(t || "Fine Jewelry"), "", "tennis" === a ? '<div class="hero-actions"><a class="button button-gold" data-hard-navigation="true" href="/wholesale/catalog.html">Wholesale &amp; Special Offers</a><a class="button button-light" data-hard-navigation="true" href="/wholesale/catalog.html">Explore the Tennis Catalog</a></div>' : "")} ${browsingControls()} ${fineJewelryNavigation()} <section class="product-grid" id="database-product-grid"> ${Array.from({
        length: 8
    }, () => '<div class="product-card product-skeleton" aria-hidden="true"></div>').join("")} </section> <div class="inventory-pagination" id="database-product-pagination"></div> </main> `), 
    wireDatabaseCategory({
        category: i,
        source: "cvd-lab-grown-diamond-jewelry" === e ? "lgd-jewelry" : "",
        featured: "bracelets" === e ? braceletFeaturedIds : [],
        fallbackProducts: r
    });
}

function wireDatabaseCategory({category: e, source: t, featured: a, fallbackProducts: n = []}) {
    const i = document.getElementById("database-product-grid"), o = document.getElementById("database-product-pagination");
    const browseParams = new URLSearchParams(location.search);
    const sort = ["price-asc","price-desc"].includes(browseParams.get("sort")) ? browseParams.get("sort") : "recommended";
    let s = 1;
    const d = async () => {
        try {
            const n = new URLSearchParams({
                page: String(s),
                catalogVersion: "tennis-builder-20261027-r9",
                limit: "24",
                sort,
                type: new URLSearchParams(location.search).get("type") || "",
                audience: new URLSearchParams(location.search).get("audience") || ""
            });
            if (browseParams.has("origin")) n.set("origin",browseParams.get("origin"));
            e && n.set("category", e), t && n.set("source", t);
            const d = document.getElementById("wholesale-section"), l = document.getElementById("wholesale-search");
            d?.value && n.set("section", d.value), l?.value.trim() && n.set("search", l.value.trim());
            const c = await fetchWithTimeout(`/api/products?${n}`), m = await c.json();
            if (!m.ok) throw new Error(m.message);
            let u = m.items || [];
            const g = document.getElementById("wholesale-count");
            if (g && (g.textContent = m.total + " pieces · " + ("necklaces" === d?.value ? "Tennis chains & necklaces" : "bracelets" === d?.value ? "Tennis bracelets" : "The tennis collection")), 
            t && (u = u.filter(e => (e.source === t || (t === "lgd-jewelry" && e.source === "diamond-wholesale" && e.id.startsWith("TD-LG-"))) && !/^Custom Jewelry/i.test(e.category || ""))), 
            a.length && 1 === s) {
                const e = new Map(a.map((e, t) => [ e, t ]));
                u = [ ...u ].sort((t, a) => (e.has(t.id) ? e.get(t.id) : 999) - (e.has(a.id) ? e.get(a.id) : 999));
            }
            i.innerHTML = u.length ? u.map((e, t) => savedProductCard(e, t)).join("") : '<div class="empty-state">This collection is being prepared. Please contact your private jeweler for availability.</div>', 
            o.innerHTML = ` <button class="button button-light" type="button" data-db-page="${Math.max(1, m.page - 1)}" ${m.page <= 1 ? "disabled" : ""}>Previous</button> <span>Page ${m.page} of ${m.totalPages}</span> <button class="button button-light" type="button" data-db-page="${Math.min(m.totalPages, m.page + 1)}" ${m.page >= m.totalPages ? "disabled" : ""}>Next</button> `;
        } catch {
            const e = new URLSearchParams(location.search).get("type") || "", t = jewelryFilters.select(n,browseParams,diamondOriginByProduct).filter(storefrontVisible).filter(t => matchesCollection(t, e, new URLSearchParams(location.search).get("audience") || "")).slice(0, 24);
            i.innerHTML = t.length ? t.map((e, t) => savedProductCard(e, t)).join("") : '<div class="empty-state">Products are temporarily unavailable. Please refresh or contact us for assistance.</div>', 
            o.innerHTML = "";
        }
    };
    document.getElementById("wholesale-section")?.addEventListener("change", () => {
        s = 1, d();
    }), document.getElementById("wholesale-filter")?.addEventListener("submit", e => {
        e.preventDefault(), s = 1, d();
    }), document.getElementById("wholesale-reset")?.addEventListener("click", () => {
        document.getElementById("wholesale-search").value = "", document.getElementById("wholesale-section").value = "", 
        s = 1, d();
    }), o.addEventListener("click", e => {
        const t = e.target.closest("[data-db-page]");
        t && !t.disabled && (s = Number(t.dataset.dbPage) || 1, d(), i.scrollIntoView({
            behavior: "smooth",
            block: "start"
        }));
    }), d();
}

function category(e) {
    if ("select-diamond" === e) return diamondInventoryPage();
    const t = Object.fromEntries(engagementDisplayOrder.map((e, t) => [ e, t + 1 ])), a = categories.find(([t]) => t === e)?.[1] || {
        "diamond-tennis-chains": "Diamond Tennis Chains",
        "diamond-tennis-bracelets": "Diamond Tennis Bracelets",
        "tennis-bracelets": "Tennis Bracelets",
        "mens-rings": "Men's Rings",
        "womens-rings": "Women's Rings",
        "mens-earrings": "Men's Earrings",
        "womens-earrings": "Women's Earrings",
        anklets: "Anklets",
        pendants: "Pendants / Charms",
        grillz: "Grillz",
        watches: "Watches",
        "custom-jewelry": "Custom Jewelry & Collections",
        "gold-buying-services": "Gold Buying / Services",
        "cvd-lab-grown-diamond-jewelry": "CVD Lab-Grown Diamond Jewelry"
    }[e];
    if (![ "engagement-rings", "diamond-tennis-chains", "diamond-tennis-bracelets", "chains", "custom-jewelry" ].includes(e)) return databaseCategoryPage(e, a);
    const n = "engagement-rings" === e ? allProducts().filter(e => matchesCollection(e, "engagement")) : "diamond-tennis-chains" === e ? allProducts().filter(e => /tennis chain/i.test(`${e.name} ${e.lede || ""}`)) : "diamond-tennis-bracelets" === e ? allProducts().filter(e => "Tennis Bracelets" === e.category || /tennis bracelet/i.test(`${e.name} ${e.lede || ""}`)) : "chains" === e ? allProducts().filter(e => "Chains" === e.category && !/tennis chain/i.test(`${e.name} ${e.lede || ""}`)) : allProducts().filter(e => matchesCollection(e) && (productMatchesCategory(e, a) || /^custom-/i.test(e.id) || /custom/i.test(e.name || ""))), i = "engagement-rings" === e ? allProducts().filter(e => [ "Wedding Bands", "Earrings", "Womens Rings" ].includes(e.category) || /wedding band|stud/i.test(e.name)) : "diamond-tennis-chains" === e ? allProducts().filter(e => "Chains" === e.category && !/tennis chain/i.test(`${e.name} ${e.lede || ""}`)) : "diamond-tennis-bracelets" === e ? allProducts().filter(e => "Bracelets" === e.category && !/tennis bracelet/i.test(`${e.name} ${e.lede || ""}`)) : "chains" === e ? allProducts().filter(e => /tennis chain/i.test(`${e.name} ${e.lede || ""}`)) : allProducts().filter(e => [ "Pendants / Charms", "Chains", "Bracelets" ].includes(e.category)), o = "engagement-rings" === e ? '<div class="builder-actions"><a class="button button-gold" href="/start-custom-ring-design">Start Your Custom Ring Design</a><a class="button button-light" href="/select-diamond">Compare Live Certified Diamonds</a><a class="button button-light" href="/custom-engagement-rings">Custom Ring Consultation</a></div>' : "diamond-tennis-chains" === e ? '<a class="button button-gold" href="#/product/build-your-own-diamond-tennis-chain">Build Your Tennis Chain</a>' : "", r = "engagement-rings" === e ? "Shop engagement ring styles and request a custom ring with your preferred diamond, metal, ring size, budget, and design notes." : "diamond-tennis-chains" === e ? "Shop diamond tennis chain options and build a chain by pointer size, length, metal, diamond type, and clasp style." : "diamond-tennis-bracelets" === e ? "Shop diamond tennis bracelet styles with custom carat weight, gold color, clasp style, and diamond options." : "chains" === e ? "Shop gold chains and chain styles separate from diamond tennis chain builds." : "Shop custom jewelry pieces and start a one-of-one design request.";
    productGrid("engagement-rings" === e ? (e => [ ...e ].sort((e, a) => {
        if ("Engagement Rings" === e.category && "Engagement Rings" !== a.category) return -1;
        if ("Engagement Rings" !== e.category && "Engagement Rings" === a.category) return 1;
        if ("Engagement Rings" === e.category && "Engagement Rings" === a.category) {
            const n = t[e.id] || 100, i = t[a.id] || 100;
            if (n !== i) return n - i;
        }
        return 0;
    }))(n) : n, {
        "engagement-rings": "Shop Engagement Rings with The Don",
        "diamond-tennis-chains": "Shop Diamond Tennis Chains with The Don",
        "diamond-tennis-bracelets": "Shop Diamond Tennis Bracelets with The Don",
        "select-diamond": "Live Diamond Selection",
        "wedding-bands": "Shop Wedding Bands with The Don",
        "mens-rings": "Shop Men's Rings with The Don",
        "womens-rings": "Shop Women's Rings with The Don",
        "mens-earrings": "Shop Men's Earrings with The Don",
        "womens-earrings": "Shop Women's Earrings with The Don",
        necklaces: "Shop Necklaces with The Don",
        chains: "Shop Gold Chains with The Don",
        bracelets: "Shop Bracelets with The Don",
        anklets: "Shop Anklets with The Don",
        "pendants-charms": "Shop Pendants / Charms with The Don"
    }[e] || `Shop ${a || "All Luxury Jewelry"} with The Don`, r, o, `${categoryRelatedGrid(i.filter(e => matchesCollection(e)), "More jewelry you may like")}`, "", {
        path: categoryUrl(e),
        related: [ "custom-jewelry", "jewelry-financing", "diamond-education" ]
    });
}

function productSpecRows(e) {
    const t = e.specs || {};
    return [ [ "Metal", t.metal ], [ "Diamond Type", t.diamondType || "CVD Lab-Grown Diamond" ], [ "Carat Weight", t.caratWeight ? `${t.caratWeight} CTW` : "" ], [ "Color", t.color ], [ "Clarity", t.clarity ], [ "Size / Length", t.size ], [ "Diamond Shape", t.shape ], [ "Availability", e.availability || t.availability ] ].filter(([, e]) => null != e && "" !== String(e).trim()).map(([e, t]) => `<div><dt>${htmlSafe(e)}</dt><dd>${htmlSafe(t)}</dd></div>`).join("");
}

function supplierLuxuryDescription(e) {
    const t = e.specs || {}, a = e.metadata || {}, n = [];
    t.metal && n.push(`crafted in ${t.metal}`), t.diamondType && n.push(`set with ${t.diamondType.toLowerCase()}s`);
    const i = `${e.name} is ${n.length ? n.join(" and ") : "a fine diamond jewelry design"} selected for The Don Jewelers & Jewelry collection.`, o = [ a.diamondPieces ? `${a.diamondPieces} diamond${1 === Number(a.diamondPieces) ? "" : "s"}` : "", t.caratWeight ? `approximately ${t.caratWeight} total carat weight` : "", t.shape ? `${t.shape} shape` : "", t.color ? `${t.color} color` : "", t.clarity ? `${t.clarity} clarity` : "" ].filter(Boolean), r = o.length ? `Its diamond specifications include ${o.join(", ")}.` : "", s = t.size ? `The listed size or length is ${t.size}; contact us if you need a different fit or customization.` : "", d = String(e.description || "").trim();
    return [ i, r, s, d ? `Supplier design reference: ${d}.` : "" ].filter(Boolean).join(" ");
}

async function catalogJewelryDetail(e, t = !1) {
    shell(` <main> ${pageHero("Diamond Jewelry", "Loading product details")} <section class="catalog-detail-shell" id="catalog-jewelry-detail"><div class="diamond-api-note">Loading product...</div></section> ${aboutUs()} </main> `);
    const a = document.getElementById("catalog-jewelry-detail");
    try {
        const n = await fetchWithTimeout(`/api/products?${t ? "slug" : "id"}=${encodeURIComponent(e)}&catalogVersion=tennis-builder-20261027-r9`), i = await n.json(), o = i.product;
        if (!i.ok || !o) throw new Error("Piece unavailable.");
        if ("wholesale-catalog" === o.source) return wholesaleProductDetail(o);
        const r = safeExternalUrl(o.imageUrl), s = (safeExternalUrl(o.metadata?.videoUrl || o.videoUrl), 
        (o.gallery || []).map(safeExternalUrl).filter(Boolean)), d = Number(o.price ?? (o.priceCents ? o.priceCents / 100 : 0));
        trackEvent("view_item", {
            item_id: o.id,
            item_name: o.name,
            item_category: o.category,
            value: d || 0,
            currency: "USD"
        }), a.innerHTML = ` <section class="product-detail-hero catalog-jewelry-detail supplier-product-hero"> <div class="product-media-stack"> ${r ? `<img src="${htmlSafe(r)}" alt="${htmlSafe(o.name)}">` : '<div class="product-image-placeholder photo-request"><span>The Don</span><small>Product photography available on request</small></div>'} ${s.map(e => `<img src="${htmlSafe(e)}" alt="${htmlSafe(o.name)} alternate view" loading="lazy">`).join("")} </div> <div> <p class="eyebrow">${htmlSafe(o.category)}</p> <h1>${htmlSafe(o.name)}</h1> <p class="product-detail-price">${d ? money.format(d) : "Request Pricing"}</p> <p class="supplier-product-intro">CVD lab-grown diamond jewelry with complete specifications and secure purchase support.</p> ${productPurchaseActions(o, d)} </div> </section> <section class="supplier-product-information"> <article class="supplier-description-card"> <p class="eyebrow">Product Description</p> <h2>${htmlSafe(o.name)}</h2> <p>${htmlSafe(supplierLuxuryDescription(o))}</p> </article> <article class="supplier-specification-card"> <p class="eyebrow">Complete Details</p> <h2>Product Specifications</h2> <dl class="summary-list product-spec-list">${productSpecRows(o)}</dl> </article> <p class="shipping-note supplier-shipping-note">${o.madeToOrder ? "Made to order. Production and insured shipping timing are confirmed after purchase." : "Availability and insured shipping timing are confirmed before fulfillment."}</p> </section> `;
        const l = a.previousElementSibling;
        l?.classList.contains("page-hero") && l.remove();
    } catch {
        a.innerHTML = `<div class="empty-state">This product is temporarily unavailable. Contact us with product ID ${htmlSafe(e)} and we will help you.</div>`;
    }
}

function productDetailFromCleanSlug(e) {
    const t = decodeURIComponent(String(e || "")), a = allProducts().find(e => productSlug(e) === t || slugify(e.id) === t || t.endsWith("-" + slugify(e.id)));
    return a ? productDetail(a.id) : catalogJewelryDetail(t, !0);
}

function diamondSpecs(e) {
    return [ e.stockNumber ? `Stock ${e.stockNumber}` : "", e.shape, e.carat ? `${e.carat} ct` : "", e.color ? `${e.color} color` : "", e.clarity, e.cut, e.polish ? `Polish ${e.polish}` : "", e.symmetry ? `Symmetry ${e.symmetry}` : "", e.certificate ? `${e.certificate} certified` : "", e.reportNumber ? `Report ${e.reportNumber}` : "", e.growthMethod || "CVD", e.price ? `Price ${e.price}` : "", e.diamondType ].filter(Boolean).join(" | ");
}

function diamondMediaLinks(e) {
    const t = Array.isArray(e.mediaLinks) ? e.mediaLinks.map(e => [ e.label || "View Vendor Link", e.url, e.type || "media" ]) : [], a = [ [ "View Diamond Photo", e.imageUrl || e.mediaUrl, "image" ], [ "View Diamond Video", e.videoUrl, "video" ], [ "View Grading Report", e.reportUrl, "report" ] ], n = new Set, i = [ ...a, ...t ].filter(([, e]) => {
        const t = safeExternalUrl(e);
        return !(!t || n.has(t) || (n.add(t), 0));
    });
    return i.length ? `<div class="diamond-media-links">${i.map(([e, t, a]) => `<a class="button button-light" href="${htmlSafe(t)}" target="_blank" rel="noopener noreferrer" data-diamond-media-link="${htmlSafe(t)}" data-media-type="${htmlSafe(a || "media")}">${htmlSafe(e)}</a>`).join("")}</div>` : '<p class="quote-note">Vendor image and grading report links will show here when provided by the live API feed.</p>';
}

function showDiamondMediaModal({url: e, type: t = "media", label: a = "Diamond media"}) {
    const n = safeExternalUrl(e);
    if (!n) return;
    document.querySelector(".diamond-media-modal")?.remove();
    const i = document.createElement("div");
    i.className = "diamond-media-modal";
    const o = "image" === t || /\.(jpe?g|png|webp|gif)(\?|$)/i.test(n), r = n.match(/([A-Z]{1,4}\d{5,})/i), s = r ? r[1].toUpperCase() : "", d = o ? `<img class="diamond-media-preview-image" src="${htmlSafe(n)}" alt="${htmlSafe(a)}">` : /\.(mp4|webm|ogv)(?:[?#]|$)/i.test(n) ? `<video class="diamond-media-preview-frame" src="${htmlSafe(n)}" controls playsinline preload="metadata" aria-label="${htmlSafe(a)}"></video>` : `<iframe class="diamond-media-preview-frame" src="${htmlSafe(n)}" title="${htmlSafe(a)}"></iframe>`;
    i.innerHTML = ` <div class="diamond-media-dialog" role="dialog" aria-modal="true" aria-label="${htmlSafe(a)}"> <button class="natural-diamond-close" type="button" aria-label="Close media preview">Close</button> <p class="eyebrow">Live Diamond Media</p> <h2>${htmlSafe(a)}</h2> ${"report" === t && s ? `<p class="diamond-report-number">Report Number: <strong>${htmlSafe(s)}</strong></p>` : ""} <div class="diamond-media-preview">${d}</div> <p class="quote-note">If the vendor blocks the preview, open the original vendor link below.</p> <div class="builder-actions"> <a class="button button-gold" href="${htmlSafe(n)}" target="_blank" rel="noopener">Open Original Link</a> <a class="button button-light" href="${htmlSafe(n)}" target="_blank" rel="noopener noreferrer">Open in New Tab</a> </div> </div> `, 
    document.body.appendChild(i);
    const l = () => i.remove();
    i.addEventListener("click", e => {
        e.target === i && l();
    }), i.querySelector(".natural-diamond-close")?.addEventListener("click", l);
}

function diamondInventoryCard(e) {
    const t = safeExternalUrl(e.imageUrl || e.mediaUrl), a = liveDiamondUrl(e);
    return ` <article class="diamond-inventory-card" data-diamond-id="${htmlSafe(e.id)}" data-stock-number="${htmlSafe(e.stockNumber || e.id || "")}" data-shape="${htmlSafe(e.shape)}" data-carat="${htmlSafe(e.carat || "")}" data-color="${htmlSafe(e.color)}" data-clarity="${htmlSafe(e.clarity)}" data-certificate="${htmlSafe(e.certificate)}" data-report-number="${htmlSafe(e.reportNumber || "")}" data-price="${htmlSafe(e.price || "")}" data-diamond-type="${htmlSafe(e.diamondType || "")}" data-growth-method="${htmlSafe(e.growthMethod || "CVD")}"> ${t ? `<a href="${a}" aria-label="View ${htmlSafe(`${e.shape || "Lab-grown"} diamond ${e.reportNumber || e.stockNumber || ""}`)}"><img class="diamond-inventory-image" src="${htmlSafe(t)}" alt="${htmlSafe(`${e.shape || "Lab-grown"} diamond ${e.carat ? `${e.carat} carat` : ""} ${e.color || ""} ${e.clarity || ""}`)}"></a>` : ""} <div> <p class="eyebrow">${htmlSafe(e.diamondType || "Lab-Grown Diamond")}</p> <h3><a href="${a}">${htmlSafe(e.shape)} ${e.carat ? `${e.carat}ct` : ""} Diamond</a></h3> <p class="muted">${htmlSafe(diamondSpecs(e))}</p> ${e.stockNumber ? `<p class="diamond-report-pill">Stock # ${htmlSafe(e.stockNumber)}</p>` : ""} ${e.reportNumber ? `<p class="diamond-report-pill">IGI Report # ${htmlSafe(e.reportNumber)}</p>` : ""} </div> ${diamondMediaLinks(e)} <div class="builder-actions"> <a class="button button-light" href="${a}">View Details</a> <button class="button button-gold" type="button" data-select-diamond="${e.id}">Select Diamond</button> ${numericPrice(String(e.price || "").replace(/[^0-9.]/g, "")) > 0 ? `<button class="button button-dark" type="button" data-buy-live-diamond="${htmlSafe(e.id)}" data-stock-number="${htmlSafe(e.stockNumber)}" data-diamond-type="${htmlSafe(e.diamondType)}" data-live-page="${htmlSafe(e._page || 1)}">Buy Now / Stripe Checkout</button>` : `<a class="button button-light" href="#/request/product?product=${encodeURIComponent(`${e.shape || "CVD"} diamond ${e.stockNumber || ""}`)}&category=Live%20Diamond%20Selection&intent=current-price">Request Current Price</a>`} </div> </article> `;
}

function matchingPairCard(e) {
    const t = safeExternalUrl(e.imageUrl);
    return ` <article class="diamond-inventory-card matching-pair-card" data-pair-id="${htmlSafe(e.id)}" data-stock-number="${htmlSafe(e.stockNumber)}" data-shape="${htmlSafe(e.shape)}" data-carat="${htmlSafe(e.carat || "")}" data-color="${htmlSafe(e.color)}" data-clarity="${htmlSafe(e.clarity)}" data-certificate="${htmlSafe(e.certificate)}" data-pair-type="${htmlSafe(e.pairType)}"> ${t ? `<img class="diamond-inventory-image" src="${htmlSafe(t)}" alt="${htmlSafe(`${e.shape || "CVD"} matching diamond pair`)}" loading="lazy">` : ""} <div> <p class="eyebrow">${"color" === e.pairType ? "Colored CVD Pair" : "White CVD Pair"}</p> <h3>${htmlSafe(e.shape || "Matched")} Diamond Pair ${e.carat ? `· ${htmlSafe(e.carat)} ct` : ""}</h3> <p class="muted">${htmlSafe([ e.color && `${e.color} color`, e.clarity, e.measurements, e.lab, e.certificate && `Certificate ${e.certificate}`, "CVD only" ].filter(Boolean).join(" | "))}</p> <p class="diamond-report-pill">${htmlSafe(e.availability || "Check availability")} · Stock # ${htmlSafe(e.stockNumber)}</p> </div> ${diamondMediaLinks(e)} <div class="builder-actions"> <button class="button button-gold" type="button" data-select-pair="${htmlSafe(e.id)}">Request This Pair</button> </div> </article> `;
}

function matchingPairsPage(e = new URLSearchParams) {
    const t = e.get("pairType") || "white";
    shell(` <main> ${pageHero("Custom Earrings & Studs", "Source a professionally matched CVD diamond pair", "Browse white or colored CVD matching pairs for custom studs and earrings. Every HPHT record is excluded from this experience.", '<a class="button button-light" href="#/select-diamond">Browse Single Certified Diamonds</a>')} <section class="diamond-inventory-section"> <div class="sourcing-choice-grid"> <button class="sourcing-choice ${"white" === t ? "is-active" : ""}" type="button" data-pair-type-choice="white"> <span class="eyebrow">Classic Studs</span> <strong>White Diamond Pairs</strong> <span>Matched CVD stones for timeless earrings.</span> </button> <button class="sourcing-choice ${"color" === t ? "is-active" : ""}" type="button" data-pair-type-choice="color"> <span class="eyebrow">Statement Earrings</span> <strong>Colored Diamond Pairs</strong> <span>Matched fancy-color CVD stones for custom designs.</span> </button> </div> <form class="diamond-filter-bar matching-pair-filter" id="matching-pair-filter-form"> <input type="hidden" name="pairType" value="${htmlSafe(t)}"> <label>Shape <select name="shape"> <option value="">All shapes</option> ${[ "Round", "Oval", "Marquise", "Radiant", "Emerald", "Pear", "Cushion", "Princess", "Asscher" ].map(e => `<option value="${e}">${e}</option>`).join("")} </select> </label> <label>Minimum pair weight<input name="minCarat" type="number" min="0" step="0.1" placeholder="Any"></label> <label>Maximum pair weight<input name="maxCarat" type="number" min="0" step="0.1" placeholder="Any"></label> <label>Search color, clarity, stock #<input name="search" placeholder="Example: D VVS or stock number"></label> <button class="button button-dark" type="submit">Search Matching Pairs</button> </form> <div class="diamond-api-note" id="matching-pair-note">Loading matching pairs...</div> <div class="diamond-inventory-grid" id="matching-pair-grid"></div> <div class="inventory-pagination" id="matching-pair-pagination"></div> </section> <section class="custom-form-section"> <div class="section-heading"> <p class="eyebrow">Custom Earring Request</p> <h2>Build your earrings around the selected pair</h2> </div> ${customRequestForm({
        formId: "matching-pair-request-form",
        requestType: "Product Inquiry Form",
        productCategory: "CVD Matching Diamond Pairs",
        productName: "Selected matching diamond pair"
    })} </section> ${aboutUs()} </main> `), wireMatchingPairs(e), wireRequestForm("matching-pair-request-form", "Thank you. Your matching-pair request has been received, and we will contact you about availability, setting choices, and pricing.");
}

async function loadMatchingPairs(e = new URLSearchParams) {
    const t = document.getElementById("matching-pair-grid"), a = document.getElementById("matching-pair-note"), n = document.getElementById("matching-pair-pagination");
    if (!t || !a || !n) return;
    a.textContent = "Loading CVD matching pairs...";
    const i = "color" === e.get("pairType") ? "color" : "white", o = "color" === i ? "/api/diamonds/matching-pair-color" : "/api/diamonds/matching-pair", r = new URLSearchParams({
        page: e.get("page") || "1",
        limit: "24"
    });
    [ "shape", "minCarat", "maxCarat", "search" ].forEach(t => {
        const a = e.get(t);
        a && r.set(t, a);
    });
    try {
        const e = await fetch(`${o}?${r}`, {
            headers: {
                Accept: "application/json"
            }
        }), s = await e.json();
        if (!s.ok || !Array.isArray(s.items)) throw new Error(s.message || "Matching pairs unavailable.");
        liveMatchingPairInventory = s.items, t.innerHTML = s.items.length ? s.items.map(matchingPairCard).join("") : '<div class="empty-state">No matching pairs fit that search. Submit the request below and we will source one.</div>', 
        a.textContent = `Showing ${s.items.length} of ${s.total} ${"color" === i ? "colored" : "white"} CVD matching pairs. HPHT inventory is excluded.`, 
        n.innerHTML = ` <button class="button button-light" type="button" data-pair-page="${Math.max(1, s.page - 1)}" ${s.page <= 1 ? "disabled" : ""}>Previous</button> <span>Page ${s.page} of ${s.totalPages}</span> <button class="button button-light" type="button" data-pair-page="${Math.min(s.totalPages, s.page + 1)}" ${s.page >= s.totalPages ? "disabled" : ""}>Next</button> `;
    } catch {
        t.innerHTML = '<div class="empty-state">Matching-pair inventory is refreshing. Submit a request and we will source a CVD pair for you.</div>', 
        a.textContent = "Live matching-pair inventory is being updated.", n.innerHTML = "";
    }
}

function wireMatchingPairs(e = new URLSearchParams) {
    const t = document.getElementById("matching-pair-filter-form"), a = document.getElementById("matching-pair-request-form"), n = () => {
        const e = new URLSearchParams;
        return [ "pairType", "shape", "minCarat", "maxCarat", "search" ].forEach(a => {
            const n = t?.elements[a]?.value || "";
            n && e.set(a, n);
        }), e;
    };
    document.querySelectorAll("[data-pair-type-choice]").forEach(e => {
        e.addEventListener("click", () => {
            t.elements.pairType.value = e.dataset.pairTypeChoice, document.querySelectorAll("[data-pair-type-choice]").forEach(t => t.classList.toggle("is-active", t === e)), 
            loadMatchingPairs(n());
        });
    }), t?.addEventListener("submit", e => {
        e.preventDefault(), loadMatchingPairs(n());
    }), document.getElementById("matching-pair-pagination")?.addEventListener("click", e => {
        const t = e.target.closest("[data-pair-page]");
        if (!t || t.disabled) return;
        const a = n();
        a.set("page", t.dataset.pairPage), loadMatchingPairs(a);
    }), document.getElementById("matching-pair-grid")?.addEventListener("click", e => {
        const t = e.target.closest("[data-diamond-media-link]");
        if (t) return e.preventDefault(), void showDiamondMediaModal({
            url: t.dataset.diamondMediaLink || t.href,
            type: t.dataset.mediaType,
            label: t.textContent.trim()
        });
        const n = e.target.closest("[data-select-pair]");
        if (!n || !a) return;
        const i = n.closest(".matching-pair-card"), o = i?.innerText?.replace(/\n+/g, " | ") || n.dataset.selectPair;
        a.elements.stoneType.value = "Lab-Grown Diamond", a.elements.diamondShape.value = i?.dataset.shape || "", 
        a.elements.caratWeight.value = i?.dataset.carat || "", a.elements.notes.value = `Selected CVD matching pair: ${o}`, 
        a.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }), loadMatchingPairs(new URLSearchParams({
        pairType: e.get("pairType") || "white",
        page: e.get("page") || "1"
    }));
}

function diamondSourcingForm() {
    return '<form class="custom-order-form engagement-build-form" id="diamond-inventory-form" data-request-type="Product Inquiry Form" data-product-category="Lab-Grown Diamond Inventory" data-product-name="Live diamond sourcing"><label>Full Name<input name="fullName" autocomplete="name" required></label><label>Email Address<input name="email" type="email" autocomplete="email" required></label><label>Phone Number<input name="phone" type="tel" autocomplete="tel" required></label><input type="hidden" name="selectedLiveDiamond"><input type="hidden" name="selectedLiveDiamondStock"><input type="hidden" name="stoneType" value="Lab-Grown Diamond"><label>Preferred shape<input name="diamondShape" placeholder="Oval, radiant, round..."></label><label>Target carat weight<input name="caratWeight" placeholder="Example: 2 ct"></label><label>Budget<input name="budget" placeholder="Optional budget"></label><label class="form-wide">Selected stone or other preferences<textarea name="notes" rows="4" placeholder="Report number, color, clarity, setting or anything else"></textarea></label><label class="form-wide"><span><input name="contactConsent" type="checkbox" value="yes" required> I agree to be contacted about this diamond inquiry.</span></label><button class="button button-gold form-wide" type="submit">Request Diamond Options</button><p class="form-success" hidden></p><p class="form-error" hidden></p></form>';
}

function diamondInventoryPage(e = new URLSearchParams) {
    setSeo("Shop Certified CVD Lab Diamonds | The Don Jewelers", "Compare live certified CVD lab-grown diamonds by shape, carat, color, clarity and price. View grading reports or request personal help from The Don Jewelers.", {
        path: "select-diamond",
        image: "round-diamond-studs-catalog.webp",
        breadcrumbs: [ [ "Diamond Education", "diamond-education" ], [ "Live Diamond Selection", "select-diamond" ] ]
    });
    const t = e.get("shape") || "all", a = e.get("color") || "all", n = e.get("clarity") || "all", i = e.get("type") || "", o = e.get("diamondType") || ("certified_color" === i || "certified-color" === i ? "Certified Color Diamond" : "matching_pair" === i || "matching-pair" === i ? "CVD White Matching Pair" : "matching_pair_color" === i || "matching-pair-color" === i ? "CVD Color Matching Pair" : "certified" === i ? "Certified Diamond" : "all"), r = (e, t) => `<option value="${htmlSafe(e)}" ${String(e).toLowerCase() === String(t).toLowerCase() ? "selected" : ""}>${htmlSafe("all" === e ? "All shapes" : e)}</option>`;
    shell(` <main> ${pageHero("Live Diamond Selection", "Shop certified CVD lab-grown diamonds", "Compare white and colored diamonds or matching pairs. Filter by shape, carat, color, clarity and price, then request a private jeweler review or securely purchase an eligible stone.", '<div class="hero-actions"><button class="button button-gold" type="button" data-diamond-request>Get Help Choosing a Diamond</button><a class="button button-light" href="/start-custom-ring-design">Design an Engagement Ring</a></div>')} <section class="diamond-inventory-section"> <form class="diamond-filter-bar" id="diamond-filter-form"> <label>Diamond type <select name="diamondType"> <option value="all" ${"all" === o ? "selected" : ""}>All diamonds & matching pairs</option> <option value="Certified Diamond" ${"Certified Diamond" === o ? "selected" : ""}>Certified White Diamonds</option> <option value="Certified Color Diamond" ${"Certified Color Diamond" === o ? "selected" : ""}>Certified Colored Diamonds</option> <option value="CVD White Matching Pair" ${"CVD White Matching Pair" === o ? "selected" : ""}>White Matching Pairs</option> <option value="CVD Color Matching Pair" ${"CVD Color Matching Pair" === o ? "selected" : ""}>Colored Matching Pairs</option> </select> </label> <label>Shape <select name="shape"> ${[ "all", "Round", "Oval", "Marquise", "Radiant", "Emerald", "Pear", "Cushion", "Princess", "Asscher" ].map(e => r(e, t)).join("")} </select> </label> <label>Minimum carat<input name="minCarat" type="number" min="0" step="0.1" placeholder="Any" value="${htmlSafe(e.get("minCarat") || "")}"></label> <label>Maximum carat<input name="maxCarat" type="number" min="0" step="0.1" placeholder="Any" value="${htmlSafe(e.get("maxCarat") || "")}"></label> <label>Color <select name="color"> <option value="all" ${"all" === a ? "selected" : ""}>All colors</option> ${[ "D", "E", "F", "Light Yellow", "Fancy Yellow", "Pink", "Blue", "Green", "Champagne" ].map(e => r(e, a)).join("")} </select> </label> <label>Clarity <select name="clarity"> <option value="all" ${"all" === n ? "selected" : ""}>All VVS/VS</option> ${[ "VVS1", "VVS2", "VS1", "VS2" ].map(e => r(e, n)).join("")} </select> </label> <label>Max price<input name="maxPrice" type="number" min="0" step="1" placeholder="Any" value="${htmlSafe(e.get("maxPrice") || "")}"></label> <label>Certificate #<input name="certificateNumber" placeholder="IGI report #" value="${htmlSafe(e.get("certificateNumber") || "")}"></label> <label>Page<input name="page" type="number" min="1" step="1" value="${htmlSafe(e.get("page") || "1")}"></label> <button class="button button-dark" type="submit">Search Diamonds</button> </form> <div class="diamond-api-note" id="diamond-api-note" role="status" aria-live="polite">Loading diamond inventory...</div> <div class="diamond-inventory-grid" id="diamond-inventory-grid"></div> </section> <section class="custom-form-section"> <div class="section-heading"> <p class="eyebrow">Diamond Request</p> <h2>Request this diamond or a custom match</h2><p>Tell us which stone you like or your ideal shape and budget. We will confirm availability, report details and pricing before you commit.</p> </div> ${diamondSourcingForm()} </section> <section class="seo-section" aria-label="Diamond buying guidance"><div class="section-heading"><h2>Compare diamonds with confidence</h2><p>Use these guides to check the grading report, proportions and origin before selecting your stone.</p></div><div class="policy-link-grid"><a href="/blog/read-igi-lab-diamond-report">Read an IGI diamond report</a><a href="/diamond-shape-guide">Compare diamond shapes</a><a href="/lab-diamonds-vs-natural-diamonds">Lab-grown vs natural diamonds</a><a href="/custom-engagement-ring-process">Custom engagement ring process</a><a href="/request/appointment">Book a private appointment</a></div></section> ${aboutUs()} </main> `), wireDiamondInventory(e), wireRequestForm("diamond-inventory-form", "Thank you for your submission. Your diamond request has been received and is currently under review. We will contact you regarding pricing, design details, and next steps.");
}

async function loadDiamondInventory(e = new URLSearchParams) {
    const t = document.getElementById("diamond-api-note"), a = document.getElementById("diamond-inventory-grid");
    if (!a || !t) return;
    const n = String(Number(a.dataset.requestKey || 0) + 1);
    a.dataset.requestKey = n, t.textContent = "Loading live diamond inventory...", a.innerHTML = "";
    const i = Math.max(0, Number(e.get("minCarat") || 0) || 0), o = Math.max(0, Number(e.get("maxCarat") || 99) || 99), r = Number(e.get("maxPrice") || 0), s = e.get("shape") || "all", d = e.get("color") || "all", l = e.get("clarity") || "all", c = e.get("diamondType") || "all", m = String(e.get("certificateNumber") || "").trim().toUpperCase(), u = Math.max(1, Number(e.get("page") || 1) || 1), g = "CVD White Matching Pair" === c || "CVD Color Matching Pair" === c;
    let p = {};
    try {
        const e = "Certified Diamond" === c ? [ "/api/diamonds/certified" ] : "Certified Color Diamond" === c ? [ "/api/diamonds/certified-color" ] : "CVD White Matching Pair" === c ? [ "/api/diamonds/matching-pair" ] : "CVD Color Matching Pair" === c ? [ "/api/diamonds/matching-pair-color" ] : [ "/api/diamonds/certified", "/api/diamonds/certified-color", "/api/diamonds/matching-pair", "/api/diamonds/matching-pair-color" ], t = await Promise.allSettled(e.map(async e => {
            const t = new URLSearchParams({
                page: String(u)
            });
            g && (t.set("limit", "48"), "all" !== s && t.set("shape", s), "all" !== d && t.set("color", d), 
            i && t.set("minCarat", String(i)), o < 99 && t.set("maxCarat", String(o)), m && t.set("search", m));
            const a = await fetchWithTimeout(`${e}?${t}`, {}, 3e4), n = await a.text();
            let r;
            try {
                r = JSON.parse(n);
            } catch {
                throw new Error("Diamond inventory route did not return JSON.");
            }
            const l = r.items || r.diamonds;
            if (!a.ok || !1 === r.ok || !Array.isArray(l)) throw new Error(r.message || r.error || "Diamond inventory unavailable.");
            return r;
        })), r = t.filter(e => "fulfilled" === e.status).map(e => e.value);
        if (a.dataset.requestKey !== n || !a.isConnected) return;
        if (!r.length) throw new Error("Diamond inventory unavailable.");
        liveDiamondInventory = r.flatMap(e => e.items || e.diamonds || []), p = {
            ok: liveDiamondInventory.length > 0,
            cached: r.some(e => e.cached),
            message: t.some(e => "rejected" === e.status) ? "Some diamond collections are temporarily unavailable. Available stones are shown below." : r.find(e => e.message)?.message || "",
            error: r.map(e => e.error).filter(Boolean).join(" | ")
        };
    } catch (e) {
        if (a.dataset.requestKey !== n || !a.isConnected) return;
        return t.textContent = "Live diamond inventory is being updated. Contact us for real-time diamond options.", 
        void (a.innerHTML = '<div class="empty-state">Live inventory is being updated. <button class="button button-gold" type="button" data-diamond-request>Request current diamond options</button></div>');
    }
    const h = liveDiamondInventory.filter(e => {
        const t = Number(String(e.price || "").replace(/[^0-9.]/g, "")), a = "all" === s || String(e.shape || "").toUpperCase() === String(s).toUpperCase(), n = "all" === d || String(e.color || "").toUpperCase() === String(d).toUpperCase(), u = "all" === l || String(e.clarity || "").toUpperCase() === String(l).toUpperCase(), g = "all" === c || String(e.diamondType || "") === c, p = !r || t && t <= r, h = !m || `${e.reportNumber || ""} ${e.certificate || ""} ${e.stockNumber || ""}`.toUpperCase().includes(m), y = !/\bHPHT\b/i.test(`${e.growthMethod || ""} ${e.diamondType || ""}`);
        return a && n && u && g && p && h && y && Number(e.carat) >= i && Number(e.carat) <= o;
    }), y = p.cached ? " Showing cached inventory while the live feed refreshes." : "";
    t.textContent = [p.message, `Inventory page ${u}: ${h.length} matching results from ${liveDiamondInventory.length} loaded records. Filters apply to this inventory page.${y}`].filter(Boolean).join(" ");
    let b = Math.min(48, h.length);
    const w = () => {
        a.innerHTML = h.length ? h.slice(0, b).map(e => (e._page = u, g || /Matching Pair/i.test(e.diamondType || "") ? matchingPairCard(e) : diamondInventoryCard(e))).join("") : `<div class="empty-state">No matches on this inventory page. Try the next page, adjust filters, or <button class="button button-gold" type="button" data-diamond-request>request a custom diamond match</button>.</div>`, 
        b < h.length && (a.insertAdjacentHTML("beforeend", `<button class="button button-light diamond-load-more" type="button">Show more diamonds (${b} of ${h.length})</button>`), 
        a.querySelector(".diamond-load-more").addEventListener("click", () => {
            b = Math.min(b + 48, h.length), w();
        }, {
            once: !0
        }));
    };
    w();
}

function wireDiamondInventory(e = new URLSearchParams) {
    const t = document.getElementById("diamond-filter-form"), a = document.getElementById("diamond-inventory-form"), n = e.get("returnProduct") || "", i = e.get("return") || "", o = () => {
        const e = new URLSearchParams;
        return [ "diamondType", "shape", "minCarat", "maxCarat", "color", "clarity", "maxPrice", "certificateNumber", "page" ].forEach(a => {
            const n = t?.elements[a]?.value || "";
            n && e.set(a, n);
        }), n && e.set("returnProduct", n), i && e.set("return", i), e;
    };
    document.querySelector("main")?.addEventListener("click", event => {
        if (!event.target.closest("[data-diamond-request]") || !a) return;
        trackEvent("diamond_sourcing_click", {method:"request_help",item_category:"Lab-Grown Diamonds"});
        a.scrollIntoView({behavior:"smooth",block:"start"});
        a.elements.fullName?.focus({preventScroll:true});
    });
    t?.addEventListener("submit", e => {
        e.preventDefault(), trackEvent("diamond_inventory_search", {item_category:"Lab-Grown Diamonds"}), loadDiamondInventory(o());
    }), t?.querySelectorAll("select").forEach(e => {
        e.addEventListener("change", () => {
            if(t.elements.page)t.elements.page.value="1";
            trackEvent("diamond_inventory_filter",{item_category:"Lab-Grown Diamonds"});
            loadDiamondInventory(o());
        });
    }), document.getElementById("diamond-inventory-grid")?.addEventListener("click", e => {
        const t = e.target.closest("[data-buy-live-diamond]");
        if (t) return e.stopPropagation(), void startProductCheckout(t);
        if (e.target.closest("[data-diamond-media-link]")) {
            const e = document.getElementById("diamond-api-note");
            return void (e && (e.textContent = "Opening vendor media in a new tab. If the vendor page loads slowly, this diamond page will stay available here."));
        }
        const o = e.target.closest("[data-select-pair]");
        if (o) {
            const e = o.closest(".matching-pair-card"), t = e?.innerText?.replace(/\n+/g, " | ") || o.dataset.selectPair;
            if (!a) return;
            return trackEvent("select_item",{item_list_id:"live_diamond_inventory",item_category:"Diamond Matching Pair"}), a.elements.stoneType.value = "Lab-Grown Diamond", a.elements.diamondShape.value = e?.dataset.shape || "", 
            a.elements.caratWeight.value = e?.dataset.carat || "", a.elements.selectedLiveDiamond.value = o.dataset.selectPair || "", a.elements.selectedLiveDiamondStock.value = e?.dataset.stockNumber || "", a.elements.notes.value = `Selected CVD matching diamond pair: ${t}`, 
            void a.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
        const r = e.target.closest("[data-select-diamond]");
        if (!r) return;
        const s = r.closest(".diamond-inventory-card"), d = s?.innerText?.replace(/\n+/g, " | ") || r.dataset.selectDiamond, l = {
            id: r.dataset.selectDiamond,
            shape: s?.dataset.shape || "",
            carat: s?.dataset.carat || "",
            color: s?.dataset.color || "",
            clarity: s?.dataset.clarity || "",
            certificate: s?.dataset.certificate || "",
            reportNumber: s?.dataset.reportNumber || "",
            stockNumber: s?.dataset.stockNumber || "",
            price: s?.dataset.price || "",
            diamondType: s?.dataset.diamondType || "",
            details: d,
            selectedAt: (new Date).toISOString()
        };
        trackEvent("select_item",{item_list_id:"live_diamond_inventory",item_category:"Lab-Grown Diamond"});
        return n ? (localStorage.setItem(`donLiveDiamond:${n}`, JSON.stringify(l)), void (location.hash = `#/product/${n}`)) : "engagement-ring-builder" === i ? (localStorage.setItem("donEngagementBuilderDiamond", JSON.stringify(l)), 
        void (location.hash = "#/start-custom-ring-design?selectedDiamond=1")) : void (a && (a.elements.stoneType.value = "Lab-Grown Diamond", 
        a.elements.diamondShape.value = l.shape, a.elements.caratWeight.value = l.carat, a.elements.selectedLiveDiamond.value = l.reportNumber || l.id, a.elements.selectedLiveDiamondStock.value = l.stockNumber, a.elements.notes.value = `Selected live inventory diamond: ${d}`, a.scrollIntoView({
            behavior: "smooth",
            block: "start"
        })));
    }), loadDiamondInventory(o());
}

function manualProductInformation(e) {
    return ` <section class="product-information-section"> <div class="product-detail-copy"> <p class="eyebrow">Product Description</p> <h2>${htmlSafe(productName(e))}</h2> <p>${htmlSafe(e.lede || "Made-to-order fine jewelry by The Don Jewelers & Jewelry.")}</p> </div> <p class="shipping-note">${"Watches" === e.category ? "Availability and insured shipping timing are confirmed before fulfillment." : "Made to order. Production timing and insured shipping are confirmed after the final specifications are approved."}</p> </section> `;
}

function productDetail(e) {
    const t = allProducts().find(t => t.id === e);
    return t ? t.tennisChain ? tennisBuilderPage({
        pointer: Number(String(t.tennisChain.pointer || "10").replace(/[^0-9.]/g, ""))
    }) : t.imported ? importedProductDetail(t) : (trackEvent("view_item", {
        item_id: t.id,
        item_name: productName(t),
        item_category: t.category,
        value: Number(t.price || t.estimate || 0),
        currency: "USD"
    }), setSeo(`${productName(t)} | ${businessName}`, `${startingText(t)} from ${businessName}. Configure custom jewelry details, diamond options, metal, sizing, and private jeweler consultation.`, {
        path: productUrl(t.id),
        image: t.image || fallbackImage,
        type: "product",
        breadcrumbs: [ [ "Jewelry", "products" ], [ productName(t), productUrl(t.id) ] ],
        schema: [ productSchema(t) ]
    }), selections = Object.fromEntries(productFields(t).map(([e, t]) => "Diamond Type" === e ? [ e, "Lab-Grown Diamond" ] : [ e, Array.isArray(t[0]) ? t[0][0] : t[0] ])), 
    shell(` <main> <section class="product-detail-hero"> <div class="product-media-stack"> <img src="${productImageSrc(t)}" alt="${t.alt || productName(t)}" ${imageSafety}> ${productGallery(t)} </div> <div> <p class="eyebrow">${htmlSafe(productAudienceLabel(t))}</p> <h1>${productName(t)}</h1> <p class="product-description">${startingText(t)} before diamond, color, size, and style modifiers.</p> ${productBadges(t)} ${diamondOriginNote(t)} ${engagementCertificationNote(t)} ${productNotice(t)} </div> </section> ${manualProductInformation(t)} <section class="customizer-layout"> <div class="customizer-panel"> <p class="eyebrow">Custom Jewelry Builder</p> <h2>${productName(t)}</h2> <p class="lede">${t.lede}</p> ${productBadges(t)} ${diamondOriginNote(t)} ${engagementCertificationNote(t)} ${productFields(t).map(([e, a]) => optionGroup(e, a, t)).join("")} <div id="product-purchase-actions"></div> </div> <aside class="summary-panel" id="summary"></aside> </section> <section class="custom-form-section"> <div class="section-heading"> <p class="eyebrow">Product Inquiry</p> <h2>Ask about ${productName(t)}</h2> </div> ${customRequestForm({
        formId: "product-inquiry-form",
        requestType: "Product Inquiry Form",
        productCategory: t.category,
        productName: productName(t)
    })} </section> ${aboutUs()} </main> `), wireOptions(t), renderSummary(t), void wireRequestForm("product-inquiry-form", "Thank you for your submission. Your request has been received and is currently under review. We will contact you regarding pricing, design details, and next steps.")) : clientNotFoundPage();
}

function optionGroup(e, t, a) {
    const n = t.every(Array.isArray) && Number.isFinite(a.estimate) ? a.estimate - t[0][1] : 0;
    return ` <fieldset class="option-group" data-group="${e}"> <legend>${e}</legend> <div class="option-grid"> ${t.map((t, a) => {
        const i = Array.isArray(t) ? t[0] : t, o = Array.isArray(t) ? `<small>${money.format(t[1] + n)}</small>` : "";
        return `<button class="option-button ${selections[e] === i || !selections[e] && 0 === a ? "is-selected" : ""}" type="button" data-value="${i}"><span>${i}</span>${o}</button>`;
    }).join("")} </div> </fieldset> `;
}

function wireOptions(e) {
    document.querySelectorAll(".option-group").forEach(t => {
        const a = t.dataset.group;
        t.querySelectorAll(".option-button").forEach(n => {
            n.addEventListener("click", () => {
                t.querySelectorAll(".option-button").forEach(e => e.classList.remove("is-selected")), 
                n.classList.add("is-selected"), selections[a] = n.dataset.value, renderSummary(e), 
                "Diamond Type" === a && "Natural Diamond" === n.dataset.value && showNaturalDiamondModal();
            });
        });
    });
}

function showNaturalDiamondModal() {
    document.querySelector(".natural-diamond-modal")?.remove();
    const e = document.createElement("div");
    e.className = "natural-diamond-modal", e.innerHTML = ' <div class="natural-diamond-dialog" role="dialog" aria-modal="true" aria-label="Natural diamond pricing request"> <button class="natural-diamond-close" type="button" aria-label="Close natural diamond message">Close</button> <p class="eyebrow">Natural Diamond Pricing</p> <h2>Request a custom quote</h2> <p>Please request natural diamond pricing through direct messaging, custom design, custom stone size, or Request Quote so we can price your natural diamond selection accurately.</p> <div class="hero-actions"> <a class="button button-gold" href="#/request/product?intent=natural-diamond-quote">Request Quote</a> <a class="button button-dark" href="#/custom-orders">Custom Design / Stone Size</a> </div> </div> ', 
    document.body.appendChild(e);
    const t = () => e.remove();
    e.addEventListener("click", a => {
        a.target === e && t();
    }), e.querySelector(".natural-diamond-close").addEventListener("click", t);
}

const tennisChainPricing = {
    "10pt": {
        base: 3600,
        caratPerInch: .55,
        goldPerInch: 1.25
    },
    "15pt": {
        base: 5200,
        caratPerInch: .82,
        goldPerInch: 1.35
    },
    "20pt": {
        base: 6600,
        caratPerInch: 1.1,
        goldPerInch: 1.45
    },
    "25pt": {
        base: 7800,
        caratPerInch: 1.38,
        goldPerInch: 1.55
    },
    "30pt": {
        base: 8200,
        caratPerInch: 1.72,
        goldPerInch: 1.7
    }
};

function selectedTennisChainQuote(e) {
    if (!e.tennisChain) return null;
    const t = selections["Diamond Size"] || e.tennisChain.pointer, a = Number(String(selections["Chain Length"] || "22").replace(/[^\d.]/g, "")) || 22, n = selections.Metal || "14K Yellow Gold", i = selections["Diamond Type"] || "Lab Diamonds", o = tennisChainPricing[t] || tennisChainPricing[e.tennisChain.pointer] || tennisChainPricing["10pt"];
    let r = o.base + (a - 16) * (.085 * o.base);
    return n.startsWith("18K") && (r += 650 + 55 * (a - 16)), "Platinum" === n && (r += 1600 + 90 * (a - 16)), 
    /natural/i.test(i) && (r = null), {
        price: null,
        caratWeight: `${(o.caratPerInch * a).toFixed(1)} CTW estimated`,
        goldWeight: `${(o.goldPerInch * a).toFixed(1)} grams estimated`
    };
}

function selectedPrice(e) {
    if (manualTennisQuoteOnly(e).requiresQuote && /tennis/i.test(e.name || "")) return null;
    const t = selectedTennisChainQuote(e);
    if (t) return t.price;
    if ("Natural Diamond" === selections["Diamond Type"] || "Request Pricing" === e.price || "Request Pricing" === e.priceLabel || null === e.estimate) return null;
    let a = e.estimate;
    for (const [t, n] of e.fields) if (n.every(Array.isArray)) {
        const i = n.find(([e]) => e === selections[t]);
        if (i) {
            a = i[1] + (e.estimate - n[0][1]);
            break;
        }
    }
    return a + ((e.metalSurcharges || ("Engagement Rings" === e.category ? engagementRingMetalSurcharges : {}))[selections.Metal] || 0);
}

function productPurchaseActions(e, t) {
    const a = Number.isFinite(t) && t > 0 && !e.requiresQuote && !e.metadata?.requiresQuote && !1 !== e.available && !e.hidden;
    return `<section class="product-purchase-actions" aria-label="Purchase or request a quote"><div class="purchase-price"><span>${a ? "Your selected price" : "Made for you"}</span><strong>${a ? money.format(t) : "Quote required"}</strong></div><div class="purchase-choices">${a ? productCheckoutButton(e, t, "Checkout") : ""}<a class="button ${a ? "button-dark" : "button-gold"}" href="${requestHref(e, "custom-quote")}">Request Custom Quote</a></div><p class="purchase-help">For design changes, exact specifications or financing questions, request a custom quote.</p><p class="purchase-financing"><a href="#/jewelry-financing">Explore financing options</a><span> · Subject to provider approval and terms.</span></p></section>`;
}

function renderSummary(e) {
    const t = selectedPrice(e), a = null === t;
    document.getElementById("product-purchase-actions").innerHTML = productPurchaseActions(e, t);
    const n = selectedTennisChainQuote(e), i = selectedLiveDiamondFor(e.id), o = selections["Center Stone Shape"] || selections["Stone Shape"] || "all", r = `#/select-diamond?shape=${encodeURIComponent(o)}&returnProduct=${encodeURIComponent(e.id)}`;
    document.getElementById("summary").innerHTML = ` <p class="eyebrow">Live Selection</p> <h2>${productName(e)}</h2> <dl class="summary-list"> ${Object.entries(selections).map(([e, t]) => `<div><dt>${e}</dt><dd>${t}</dd></div>`).join("")} ${n ? `<div><dt>Estimated CTW</dt><dd>${n.caratWeight}</dd></div><div><dt>Estimated gold weight</dt><dd>${n.goldWeight}</dd></div>` : ""} <div><dt>Live Diamond</dt><dd>${htmlSafe(liveDiamondLabel(i))}</dd></div> </dl> <a class="purchase-text-link" href="${r}">Change live diamond selection</a> <div class="price-row"><span>Final selected price</span><strong>${a ? "Request pricing" : money.format(t)}</strong></div> ${a ? '<p class="quote-note">Please message us or submit a request for special pricing on natural diamonds.</p>' : ""} ${productNotice(e)} <button class="purchase-text-link" id="add-cart" type="button">Save selection to build order</button> <p class="quote-note" id="cart-note" hidden>Added to build order.</p> `, 
    document.getElementById("add-cart").addEventListener("click", () => {
        cart.push({
            id: e.id,
            name: productName(e),
            image: e.image,
            price: t || 0,
            quantity: 1,
            pricingNote: a ? "Request pricing" : "",
            selections: {
                ...selections,
                "Live Diamond": liveDiamondLabel(i)
            }
        }), localStorage.setItem("donCart", JSON.stringify(cart)), trackEvent("add_to_cart", {
            item_id: e.id,
            item_name: productName(e),
            item_category: e.category,
            value: t || 0,
            currency: "USD"
        }), document.getElementById("cart-note").hidden = !1;
    });
}

function importedProductFields(e) {
    const t = e.category;
    return "import-img-7970-mpnlzebr" === e.id ? [ [ "Diamond Type", [ "Natural Diamond", "Lab-Grown Diamond", "Not sure yet" ] ], [ "Metal Type", quoteMetals ], [ "Ring Size", ringSizes ], [ "Center Stone Shape", [ "Marquise" ] ], [ "Side Stone Shape", [ "Marquise" ] ], [ "Carat Size", [ [ "2 carats", 2450 ], [ "2.5 carats", 2775 ], [ "3 carats", 3100 ], [ "3.5 carats", 3425 ], [ "4 carats", 3750 ], [ "4.5 carats", 4075 ], [ "5 carats", 4400 ], [ "5.5 carats", 4725 ], [ "6 carats", 5050 ] ] ], [ "Diamond Quality", importedDiamondQualityOptions ] ] : "import-img-4816-mpnlzebr" === e.id ? [ [ "Metal Type", quoteMetals ], [ "Stone Type", [ "Amethyst with lab diamonds" ] ], [ "Diamond Quality", importedDiamondQualityOptions ], [ "Backing Type", [ "Screw back" ] ] ] : "import-img-2352-mpnlzebr" === e.id ? [ [ "Metal Type", quoteMetals ], [ "Stone Type", [ "Diamond" ] ], [ "Stone Size", [ [ "1 carat", 750 ], [ "1.5 carat", 950 ], [ "2 carat", 1150 ], [ "2.5 carat", 1350 ], [ "3 carat", 1550 ], [ "3.5 carat", 1750 ], [ "4 carat", 1950 ], [ "4.5 carat", 2150 ], [ "5 carat", 2350 ], [ "5.5 carat", 2550 ], [ "6 carat", 2750 ] ] ], [ "Diamond Quality", importedDiamondQualityOptions ], [ "Backing Type", [ "Screw back" ] ] ] : [ "Engagement Rings", "Men's Rings", "Women's Rings" ].includes(t) ? [ [ "Diamond Type", [ "Natural Diamond", "Lab-Grown Diamond", "Not sure yet" ] ], [ "Metal Type", quoteMetals ], [ "Ring Size", ringSizes ], [ "Center Stone Shape", [ "Round", "Oval", "Emerald", "Radiant", "Marquise", "Pear", "Cushion", "Asscher", "Princess", "Custom Shape" ] ], [ "Carat Size", [ "1 carat", "1.5 carat", "2 carat", "2.5 carat", "3 carat", "4 carat", "5 carat", "Custom carat size" ] ], [ "Diamond Quality", importedDiamondQualityOptions ], [ "Engraving Option", [ "No engraving", "Inside engraving", "Custom engraving request" ] ], [ "Hidden Halo Option", [ "No hidden halo", "Add hidden halo", "Discuss with jeweler" ] ], [ "Hidden Birthstone Option", [ "No hidden birthstone", "Add hidden birthstone", "Discuss with jeweler" ] ] ] : [ "Men's Earrings", "Women's Earrings" ].includes(t) ? [ [ "Metal Type", quoteMetals ], [ "Stone Size", [ "0.5 carat", "1 carat", "1.5 carat", "2 carat", "3 carat", "Custom stone size" ] ], [ "Diamond Quality", importedDiamondQualityOptions ], [ "Backing Type", [ "Screw back" ] ], [ "Stone Type", [ "Diamond", "Pink gemstone", "Blue gemstone", "Yellow gemstone", "Ruby", "Sapphire", "Emerald", "Custom gemstone" ] ] ] : [ "Pendants / Charms", "Pendants", "Custom Jewelry / Request Pricing" ].includes(t) ? [ [ "Metal Type", quoteMetals ], [ "Stone Option", [ "Diamond", "Ruby", "Sapphire", "Emerald", "Colored gemstone", "No stones", "Custom stone request" ] ], [ "Custom Engraving", [ "No engraving", "Back engraving", "Name engraving", "Custom engraving request" ] ], [ "Diamond Quality", importedDiamondQualityOptions ] ] : "Chains" === t ? [ [ "Chain Style", [ "Nameplate", "Rope", "Cuban", "Tennis", "Box", "Figaro", "Mooncut", "Franco", "Custom style" ] ], [ "Metal Type", quoteMetals ], [ "Length", [ "16 in", "18 in", "20 in", "22 in", "24 in", "26 in", "30 in", "Custom length" ] ], [ "Width", [ "Thin", "Medium", "Wide", "Custom width" ] ], [ "Gram Weight Estimate", [ "Lightweight", "Medium weight", "Heavy", "Request gram quote" ] ], [ "Stone Option", [ "Diamond", "Gemstone", "No stones", "Custom stone request" ] ] ] : [ "Bracelets", "Tennis Bracelets", "Anklets" ].includes(t) ? [ [ "Length", [ "Starting at 7 inches", "7.5 inches", "8 inches", "Custom length" ] ], [ "Metal Type", quoteMetals ], [ "Total Carat Weight", [ "5 carats", "6 carats", "7 carats", "8 carats", "10 carats", "Custom carat weight" ] ], [ "Stone Size", [ "10 pointers", "15 pointers", "20 pointers", "25 pointers", "30 pointers", "Custom stone size" ] ], [ "Diamond Quality", importedDiamondQualityOptions ], [ "Approximate Gram Weight", [ "Request gram quote", "Lightweight", "Medium weight", "Heavy" ] ] ] : "Watches" === t ? [ [ "Brand / Model", [ "Rolex", "Cartier", "Audemars Piguet", "Patek Philippe", "Custom model" ] ], [ "Custom Diamond Setting", [ "Bezel only", "Dial", "Case", "Bracelet", "Fully iced", "Custom setting" ] ], [ "Metal / Finish", [ "Yellow gold", "White gold", "Rose gold", "Steel", "Two-tone", "Custom finish" ] ], [ "Diamond Quality", importedDiamondQualityOptions ] ] : "Grillz" === t ? [ [ "Grillz Style", [ "Top", "Bottom", "Top and bottom", "Open face", "Iced out", "Custom design" ] ], [ "Metal Type", quoteMetals ], [ "Stone Option", [ "No stones", "Diamond", "Gemstone", "Custom stone request" ] ], [ "Diamond Quality", importedDiamondQualityOptions ] ] : [ [ "Metal Type", quoteMetals ], [ "Stone Option", [ "Diamond", "Gemstone", "No stones", "Custom stone request" ] ], [ "Diamond Quality", importedDiamondQualityOptions ] ];
}

function initSelections(e) {
    selections = Object.fromEntries(e.map(([e, t]) => [ e, Array.isArray(t[0]) ? t[0][0] : t[0] ]));
}

function wireImportedOptions(e) {
    document.querySelectorAll(".option-group").forEach(t => {
        const a = t.dataset.group;
        t.querySelectorAll(".option-button").forEach(n => {
            n.addEventListener("click", () => {
                t.querySelectorAll(".option-button").forEach(e => e.classList.remove("is-selected")), 
                n.classList.add("is-selected"), selections[a] = n.dataset.value, renderImportedSummary(e);
            });
        });
    });
}

function renderImportedSummary(e) {
    const t = document.getElementById("imported-summary");
    if (!t) return;
    const a = importedSelectedPrice(e);
    document.getElementById("imported-purchase-actions").innerHTML = productPurchaseActions(e, null), 
    t.innerHTML = ` <p class="eyebrow">Selected Options</p> <h2>${productName(e)}</h2> <dl class="summary-list"> ${Object.entries(selections).map(([e, t]) => `<div><dt>${e}</dt><dd>${t}</dd></div>`).join("")} </dl> <div class="price-row"><span>Pricing</span><strong>${null === a ? "Request Pricing" : money.format(a)}</strong></div> <p class="quote-note">Pricing varies depending on metal, diamond quality, stone size, and market availability. Submit a request for final pricing.</p> <button class="purchase-text-link" id="imported-add-inquiry" type="button">Save selection to inquiry</button> <p class="quote-note" id="imported-cart-note" hidden>Added to inquiry.</p> `, 
    document.getElementById("imported-add-inquiry")?.addEventListener("click", () => {
        cart.push({
            id: e.id,
            name: productName(e),
            image: e.imageUrl || e.image,
            price: 0,
            quantity: 1,
            pricingNote: "Request Pricing",
            selections: {
                ...selections,
                Product: productName(e),
                Category: e.category
            }
        }), localStorage.setItem("donCart", JSON.stringify(cart)), trackEvent("add_to_cart", {
            item_id: e.id,
            item_name: productName(e),
            item_category: e.category,
            value: 0,
            currency: "USD"
        }), document.getElementById("imported-cart-note").hidden = !1;
    });
}

function importedSelectedPrice(e) {
    if (/tennis/i.test(e.name || "") && /bracelet|chain|necklace/i.test(e.name || "")) return null;
    let t = Number.isFinite(e.price) ? e.price : null;
    const a = importedProductFields(e);
    for (const [e, n] of a) if (n.every(Array.isArray)) {
        const a = n.find(([t]) => t === selections[e]);
        a && (t = a[1]);
    }
    if (null === t) return null;
    const n = selections["Metal Type"] || "";
    return "import-img-7970-mpnlzebr" === e.id ? (n.startsWith("18K") && (t += 375), 
    "Platinum" === n && (t += 625), t) : (n.startsWith("18K") && (t += 250), "Platinum" === n && (t += 475), 
    t);
}

function importedProductDetail(e) {
    const t = importedProductFields(e);
    initSelections(t), trackEvent("view_item", {
        item_id: e.id,
        item_name: productName(e),
        item_category: e.category,
        value: Number(e.price || e.estimate || 0),
        currency: "USD"
    }), shell(` <main> <section class="product-detail-hero"> <div class="product-media-stack"> <img src="${productImageSrc(e)}" alt="${e.alt || productName(e)}" ${imageSafety}> ${productGallery(e)} </div> <div> <p class="eyebrow">${htmlSafe(productAudienceLabel(e))}</p> <h1>${productName(e)}</h1> <p class="product-description">${e.shortDescription || "A luxury custom jewelry piece from The Don Jewelers & Jewelry, available for quote review."}</p> <p class="diamond-origin-note">Pricing varies depending on metal, diamond quality, stone size, and market availability. Submit a request for final pricing.</p> </div> </section> <section class="customizer-layout"> <div class="customizer-panel"> <p class="eyebrow">Custom Product Builder</p> <h2>${productName(e)}</h2> <p class="lede">${e.specs || "Request Pricing"}</p> ${t.map(([t, a]) => optionGroup(t, a, e)).join("")} <dl class="summary-list"> <div><dt>Category</dt><dd>${e.category}</dd></div> <div><dt>Tags</dt><dd>${(e.tags || []).join(", ") || "Custom Jewelry"}</dd></div> <div><dt>Price</dt><dd>${e.priceLabel || "Request Pricing"}</dd></div> </dl> <div id="imported-purchase-actions"></div> </div> <aside class="summary-panel" id="imported-summary"></aside> </section> <section class="custom-form-section"> <div class="section-heading"> <p class="eyebrow">Product Inquiry</p> <h2>Submit a request for ${productName(e)}</h2> </div> ${customRequestForm({
        formId: "imported-product-inquiry-form",
        requestType: "Product Inquiry Form",
        productCategory: e.category,
        productName: productName(e)
    })} </section> ${aboutUs()} </main> `), wireImportedOptions(e), renderImportedSummary(e), 
    wireRequestForm("imported-product-inquiry-form", "Thank you for your submission. Your request has been received and is currently under review. We will contact you regarding pricing, design details, and next steps.");
}

const importCategories = [ "Engagement Rings", "Men's Rings", "Women's Rings", "Men's Earrings", "Women's Earrings", "Pendants / Charms", "Chains", "Tennis Bracelets", "Bracelets", "Anklets", "Watches", "Grillz", "Custom Jewelry", "Gold Buying / Services", "Custom Jewelry / Request Pricing" ];

function normalizeImportCategory(e) {
    const t = String(e || "").trim().toLowerCase();
    return [ "engagement ring", "engagement rings" ].includes(t) ? "Engagement Rings" : [ "men's ring", "mens ring", "men ring", "men's rings", "mens rings", "men rings" ].includes(t) ? "Men's Rings" : [ "women's ring", "womens ring", "woman ring", "women ring", "women's rings", "womens rings", "woman rings", "women rings", "ring", "rings" ].includes(t) ? "Women's Rings" : [ "tennis bracelet", "tennis bracelets" ].includes(t) ? "Tennis Bracelets" : [ "bracelet", "bracelets" ].includes(t) ? "Bracelets" : [ "anklet", "anklets" ].includes(t) ? "Anklets" : [ "chain", "chains" ].includes(t) ? "Chains" : [ "pendant", "pendants", "charm", "charms", "pendants / charms", "pendants/charms", "pendant / charm", "pendant/charm" ].includes(t) ? "Pendants / Charms" : [ "men's earring", "mens earring", "men earring", "men's earrings", "mens earrings", "men earrings" ].includes(t) ? "Men's Earrings" : [ "women's earring", "womens earring", "woman earring", "women earring", "women's earrings", "womens earrings", "woman earrings", "women earrings", "earring", "earrings", "stud", "studs" ].includes(t) ? "Women's Earrings" : [ "grill", "grillz" ].includes(t) ? "Grillz" : [ "watch", "watches" ].includes(t) ? "Watches" : [ "custom", "custom jewelry" ].includes(t) ? "Custom Jewelry" : [ "custom jewelry / request pricing", "request pricing" ].includes(t) ? "Custom Jewelry / Request Pricing" : [ "gold buying", "gold buying / services", "gold buying/services", "services" ].includes(t) ? "Gold Buying / Services" : importCategories.includes(e) ? e : "Custom Jewelry";
}

function parseCsvRows(e) {
    const t = e.split(/\r?\n/).filter(Boolean).map(e => {
        const t = [];
        let a = "", n = !1;
        for (const i of e) '"' === i ? n = !n : "," !== i || n ? a += i : (t.push(a.trim()), 
        a = "");
        return t.push(a.trim()), t;
    });
    if (!t.length) return [];
    const a = t[0].map(e => e.toLowerCase().replace(/\s+/g, ""));
    return t.slice(1).map(e => Object.fromEntries(a.map((t, a) => [ t, e[a] || "" ])));
}

function normalizeFileName(e) {
    return String(e || "").split(/[\\/]/).pop().trim().toLowerCase();
}

function csvRowForFile(e, t) {
    const a = normalizeFileName(t);
    return e.find(e => [ e.filename, e.file, e.media, e.medianame, e.image, e.path, e.url ].map(normalizeFileName).includes(a)) || {};
}

function inferCategory(e) {
    const t = e.toLowerCase();
    return /engagement|solitaire/.test(t) ? "Engagement Rings" : /men|mens|cuban|signet|medusa|nugget/.test(t) ? "Men's Rings" : /ring|oval|marquise|radiant|emerald|pear|princess|eternity|flower|floral/.test(t) ? "Women's Rings" : /anklet/.test(t) ? "Anklets" : /tennis|bracelet/.test(t) ? "Tennis Bracelets" : /chain|cuban|rope|franco/.test(t) ? "Chains" : /pendant|charm|cross/.test(t) ? "Pendants / Charms" : /earring|stud|martini/.test(t) ? "Women's Earrings" : /grill|grillz/.test(t) ? "Grillz" : /watch|rolex|cartier/.test(t) ? "Watches" : /gold buying|cash for gold|scrap/.test(t) ? "Gold Buying / Services" : "Custom Jewelry";
}

function inferTitle(e, t) {
    const a = e.replace(/https?:\/\/\S+/g, "").replace(/[#@][\w-]+/g, "").trim(), n = a.split(/[.!?\n]/).find(Boolean)?.trim();
    return n && n.length <= 72 ? n : t.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ").replace(/\b\w/g, e => e.toUpperCase());
}

function inferTags(e, t) {
    const a = new Set([ t, "Instagram Import", "Custom Jewelry" ]);
    return [ "LGD", "Natural", "VVS", "VS", "14K", "18K", "Platinum", "Silver", "Gold", "Diamond" ].forEach(t => {
        e.toLowerCase().includes(t.toLowerCase()) && a.add(t);
    }), [ ...a ];
}

function inferPrice(e) {
    const t = e.match(/\$\s?[\d,]+/);
    return t ? t[0].replace(/\s/g, "") : "Request Pricing";
}

function normalizePriceLabel(e) {
    const t = String(e || "").trim();
    return t && !/^request pricing$/i.test(t) ? t : "Request Pricing";
}

function priceValueFromLabel(e) {
    const t = normalizePriceLabel(e);
    return "Request Pricing" === t ? "Request Pricing" : Number(t.replace(/[^\d]/g, ""));
}

function makeImportDraft({caption: e = "", postLink: t = "", mediaUrl: a = "", mediaName: n = "Instagram product", source: i = instagramHandle}) {
    const o = normalizeImportCategory(inferCategory(`${e} ${n}`)), r = inferTitle(e, n), s = normalizePriceLabel(inferPrice(e));
    return {
        id: `ig-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        imported: !0,
        source: i,
        postLink: t,
        category: o,
        name: r,
        imageUrl: a,
        alt: r,
        caption: e,
        shortDescription: e ? e.slice(0, 180) : "Imported product draft from provided Instagram media.",
        specs: e || "Request Pricing",
        tags: inferTags(e, o),
        price: priceValueFromLabel(s),
        priceLabel: s
    };
}

function fileToDataUrl(e) {
    return new Promise((t, a) => {
        const n = new FileReader;
        n.onload = () => t(n.result), n.onerror = a, n.readAsDataURL(e);
    });
}

function renderImportDrafts(e) {
    const t = document.getElementById("import-drafts");
    if (!t) return;
    const a = e => String(e || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    t.innerHTML = e.length ? e.map((e, t) => ` <article class="import-draft" data-index="${t}"> ${e.imageUrl ? `<img src="${e.imageUrl}" alt="">` : '<div class="import-media-empty">No media yet</div>'} <div class="import-fields"> <label>Product title<input data-field="name" value="${a(e.name)}"></label> <label>Category<select data-field="category">${importCategories.map(t => `<option ${t === e.category ? "selected" : ""}>${t}</option>`).join("")}</select></label> <label>Short description<textarea data-field="shortDescription" rows="3">${a(e.shortDescription)}</textarea></label> <label>Specs section<textarea data-field="specs" rows="4">${a(e.specs)}</textarea></label> <label>Tags<input data-field="tags" value="${a((e.tags || []).join(", "))}"></label> <label>Price<input data-field="priceLabel" value="${a(e.priceLabel || "Request Pricing")}"></label> <label>Instagram post link<input data-field="postLink" value="${a(e.postLink || "")}"></label> <div class="builder-actions"> <button class="button button-gold" type="button" data-approve="${t}">Approve Listing</button> <button class="button button-light" type="button" data-remove-draft="${t}">Remove Draft</button> <a class="button button-dark" href="#/request/product?product=${encodeURIComponent(e.name)}&category=${encodeURIComponent(e.category || "Product Inquiry")}&intent=custom-quote">Request Custom Quote</a> </div> </div> </article> `).join("") : '<div class="empty-state">Upload images or paste CSV rows to create draft listings for review.</div>';
}

function updateDraftFromForm(e, t) {
    const a = e[Number(t.dataset.index)];
    t.querySelectorAll("[data-field]").forEach(e => {
        const t = e.dataset.field;
        a[t] = e.value;
    }), a.tags = String(a.tags || "").split(",").map(e => e.trim()).filter(Boolean), 
    a.priceLabel = normalizePriceLabel(a.priceLabel), a.price = priceValueFromLabel(a.priceLabel);
}

function wireRequestForm(e, t) {
    const a = document.getElementById(e);
    a && (a.addEventListener("focusin", () => {
        a.dataset.analyticsStarted || (a.dataset.analyticsStarted = "true", trackEvent("form_start", {
            form_id: a.id,
            lead_type: a.dataset.requestType || "Website Request"
        }));
    }), a.addEventListener("submit", async e => {
        e.preventDefault();
        const n = a.querySelector("button[type='submit']"), i = n?.textContent || "Submit", o = a.querySelector(".form-success"), r = a.querySelector(".form-error");
        let s;
        n && (n.disabled = !0, n.textContent = "Submitting..."), r && (r.hidden = !0);
        try {
            s = await requestPayloadFromForm(a, e.submitter);
            const receipt = await sendWebsiteRequest(s);
            savePendingRequest(s);
            if (o) {
                o.hidden = false;
                o.textContent = receipt.emailed === false ? "Your request was received." : t + " A notification was sent to The Don Jewelers & Jewelry.";
            }
            a.reset();
        } catch (e) {
            const kept = savePendingRequest(s || {
                source: location.href,
                customer: {
                    fullName: selectedFormValue(a, "fullName") || selectedFormValue(a, "name"),
                    email: selectedFormValue(a, "email"),
                    phone: selectedFormValue(a, "phone")
                },
                jewelry: {
                    requestType: a.dataset.requestType || "Website Request",
                    productCategory: a.dataset.productCategory || "",
                    productName: a.dataset.productName || selectedFormValue(a, "productName"),
                    notes: selectedFormValue(a, "description") || selectedFormValue(a, "notes")
                },
                files: []
            });
            if (r) { r.hidden = false; r.textContent = "We could not confirm receipt. Please try again or call (484) 761-2008." + (kept ? " A copy was saved in this browser." : ""); }
        } finally {
            n && (n.disabled = !1, n.textContent = i);
        }
    }));
}

function selectedFormValue(e, t) {
    const a = e.querySelector(`[name="${t}"]:checked`);
    return a ? a.value : e.elements[t]?.value || "";
}

async function imageFileAttachment(e) {
    const t = "createImageBitmap" in window ? await createImageBitmap(e) : await new Promise((t, a) => {
        const n = new Image, i = URL.createObjectURL(e);
        n.onload = () => {
            URL.revokeObjectURL(i), t(n);
        }, n.onerror = () => {
            URL.revokeObjectURL(i), a(new Error(`Could not read ${e.name}.`));
        }, n.src = i;
    }), a = t.width || t.naturalWidth, n = t.height || t.naturalHeight, i = Math.min(1, 1600 / Math.max(a, n)), o = document.createElement("canvas");
    o.width = Math.max(1, Math.round(a * i)), o.height = Math.max(1, Math.round(n * i)), 
    o.getContext("2d").drawImage(t, 0, 0, o.width, o.height), t.close?.();
    const r = await new Promise(e => o.toBlob(e, "image/jpeg", .82));
    if (!r) throw new Error(`Could not prepare ${e.name}.`);
    const s = await fileToDataUrl(r);
    return {
        name: String(e.name || "inspiration.jpg").replace(/\.[^.]+$/, "") + ".jpg",
        type: "image/jpeg",
        size: r.size,
        content: s.split(",")[1]
    };
}

async function requestAttachments(e) {
    const t = [ ...e.querySelectorAll('input[type="file"]') ].flatMap(e => [ ...e.files ]);
    if (t.length > 5) throw new Error("Please upload no more than 5 inspiration images.");
    const a = [];
    let n = 0;
    for (const e of t) {
        if (!String(e.type || "").startsWith("image/")) throw new Error(`${e.name} is not a supported image.`);
        const t = await imageFileAttachment(e);
        if (n += t.size, n > 25e5) throw new Error("The uploaded images are too large together. Please use fewer or smaller images.");
        a.push(t);
    }
    return a;
}

async function requestPayloadFromForm(e, t = null) {
    const a = await requestAttachments(e), n = e.dataset.requestType || selectedFormValue(e, "requestType") || "General Contact Form", i = e.dataset.productCategory || selectedFormValue(e, "productCategory") || n, o = t?.value || selectedFormValue(e, "requestIntent") || "", r = {};
    for (const [t, a] of new FormData(e).entries()) a instanceof File || !String(a || "").trim() || (void 0 === r[t] ? r[t] = String(a).trim() : r[t] = [ r[t], String(a).trim() ].flat());
    return {
        type: n,
        source: `${location.origin}${location.pathname}`,
        attribution: window.DonAttribution?.get() || {},
        customer: {
            fullName: selectedFormValue(e, "fullName") || selectedFormValue(e, "name") || selectedFormValue(e, "customerName"),
            email: selectedFormValue(e, "email"),
            phone: selectedFormValue(e, "phone") || selectedFormValue(e, "phoneNumber")
        },
        jewelry: {
            requestType: n,
            requestIntent: o,
            productCategory: i,
            productName: e.dataset.productName || selectedFormValue(e, "productName"),
            settingPath: selectedFormValue(e, "settingPath"),
            settingStyle: selectedFormValue(e, "settingStyle"),
            metalType: selectedFormValue(e, "metalType") || selectedFormValue(e, "metal"),
            diamondType: selectedFormValue(e, "diamondType"),
            diamondShape: selectedFormValue(e, "diamondShape") || selectedFormValue(e, "centerStoneShape"),
            selectedLiveDiamond: selectedFormValue(e, "selectedLiveDiamond"),
            selectedLiveDiamondStock: selectedFormValue(e, "selectedLiveDiamondStock"),
            stoneType: selectedFormValue(e, "stoneType") || selectedFormValue(e, "gemstones"),
            caratWeight: selectedFormValue(e, "caratWeight") || selectedFormValue(e, "caratSize"),
            bandStyle: selectedFormValue(e, "bandStyle"),
            bandProfile: selectedFormValue(e, "bandProfile"),
            bandWidth: selectedFormValue(e, "bandWidth"),
            prongs: selectedFormValue(e, "prongs") || selectedFormValue(e, "headStyle"),
            basketSetting: selectedFormValue(e, "basket") || selectedFormValue(e, "headStyle"),
            sideStonesOrGemstones: selectedFormValue(e, "gemstones") || selectedFormValue(e, "sideStoneStyle"),
            finishDetails: selectedFormValue(e, "finishDetails") || selectedFormValue(e, "engraving"),
            engraving: selectedFormValue(e, "engraving"),
            hiddenBirthstone: selectedFormValue(e, "hiddenBirthstone"),
            weddingBandPairing: selectedFormValue(e, "weddingBandPairing") || selectedFormValue(e, "matchingWeddingBand"),
            matchingWeddingBand: selectedFormValue(e, "matchingWeddingBand"),
            ringSize: selectedFormValue(e, "ringSize"),
            braceletSize: selectedFormValue(e, "braceletSize"),
            chainLength: selectedFormValue(e, "chainLength"),
            diamondQuality: selectedFormValue(e, "diamondQuality") || selectedFormValue(e, "diamondType"),
            idealBudget: selectedFormValue(e, "idealBudget"),
            maximumBudget: selectedFormValue(e, "maximumBudget"),
            budget: selectedFormValue(e, "budget") || [ selectedFormValue(e, "idealBudget") && `Ideal: ${selectedFormValue(e, "idealBudget")}`, selectedFormValue(e, "maximumBudget") && `Max: ${selectedFormValue(e, "maximumBudget")}` ].filter(Boolean).join(" | "),
            priceEstimate: selectedFormValue(e, "priceEstimate"),
            builderUrl: selectedFormValue(e, "builderUrl"),
            renderReference: selectedFormValue(e, "renderReference"),
            internalAdjustmentTotal: selectedFormValue(e, "internalAdjustmentTotal"),
            timeline: selectedFormValue(e, "timeline"),
            notes: [ selectedFormValue(e, "buildSummary") ? `Engagement ring build summary:\n${selectedFormValue(e, "buildSummary")}` : "", selectedFormValue(e, "builderUrl") ? `Saved builder URL: ${selectedFormValue(e, "builderUrl")}` : "", selectedFormValue(e, "renderReference") ? `Builder render reference: ${selectedFormValue(e, "renderReference")}` : "", selectedFormValue(e, "internalAdjustmentTotal") ? `Internal builder adjustment total: ${selectedFormValue(e, "internalAdjustmentTotal")}` : "", selectedFormValue(e, "priceEstimate") ? `Quote display: ${selectedFormValue(e, "priceEstimate")}` : "", selectedFormValue(e, "description"), selectedFormValue(e, "customDesignRequest") ? `Unique custom design request: ${selectedFormValue(e, "customDesignRequest")}` : "", selectedFormValue(e, "notes"), e.dataset.cartSummary ? `Cart summary: ${e.dataset.cartSummary}` : "", Object.keys(selections).length ? `Selected website options: ${Object.entries(selections).map(([e, t]) => `${e}: ${t}`).join(" | ")}` : "" ].filter(Boolean).join("\n")
        },
        submission: r,
        files: a
    };
}

function savePendingRequest(e) {
    try {
    const t = JSON.parse(localStorage.getItem("donPendingCustomRequests") || "[]");
    t.unshift({
        ...e,
        files: (e.files || []).map(({name: e, type: t, size: a}) => ({
            name: e,
            type: t,
            size: a
        })),
        savedAt: (new Date).toISOString()
    }), localStorage.setItem("donPendingCustomRequests", JSON.stringify(t.slice(0, 50)));
    return true;
    } catch { return false; }
}

async function sendWebsiteRequest(e) {
    const t = await fetch("/api/send-request", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(e)
    }), a = await t.json().catch(() => ({}));
    if (!t.ok || a.ok !== true || !(a.emailed === true || (a.saved === true && a.leadId))) throw new Error(a.message || "Email notification could not be sent.");
    const type=String(e?.type||e?.jewelry?.requestType||'').toLowerCase();
    const leadType=/appointment|consult/.test(type)?'appointment':/custom|quote|engagement|ring builder/.test(type)?'custom_quote':'product_inquiry';
    // A successful request response must explicitly confirm durable lead creation.
    if(a.leadId||a.submissionId||a.saved===true) {
        trackEvent('generate_lead',{lead_type:leadType});
        trackEvent('form_submit',{form_id:leadType});
        trackEvent(leadType==='appointment'?'appointment_request':'custom_quote_request',{lead_type:leadType});
    }
    return a;
}

function sendStripeStartAlert(e) {
    const t = payableCartItems(), a = Number(e.dataset.stripeTotal || cartTotal(t) || 0);
    trackEvent("begin_checkout", {
        checkout_type: "stripe_payment_link",
        value: a,
        currency: "USD",
        items: t.map(e => ({
            item_id: e.id,
            item_name: e.name,
            price: e.price,
            quantity: e.quantity
        }))
    });
    const n = {
        type: "Stripe checkout started",
        source: location.href,
        customer: {},
        jewelry: {
            requestType: "Stripe checkout started",
            productName: e.dataset.stripeProduct || "Cart checkout",
            productCategory: "Checkout",
            notes: cart.length ? cart.map(e => `${e.name} - ${e.pricingNote || money.format(e.price)} - ${Object.entries(e.selections || {}).map(([e, t]) => `${e}: ${t}`).join(" | ")}`).join("\n") : "Customer clicked Stripe checkout from the website."
        },
        checkout: {
            provider: "Stripe Payment Link",
            estimatedTotal: a > 0 ? money.format(a) : "Not available",
            paymentLink: stripePaymentLink,
            note: "This alert confirms the customer clicked the Stripe payment button. Confirm completed payment inside Stripe or add a Stripe webhook for completed-payment emails."
        }
    }, i = JSON.stringify(n);
    navigator.sendBeacon ? navigator.sendBeacon("/api/send-request", new Blob([ i ], {
        type: "application/json"
    })) : fetch("/api/send-request", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: i,
        keepalive: !0
    }).catch(() => {});
}

let embeddedCheckout, stripeScriptPromise;

function loadStripeJs() {
    return window.Stripe ? Promise.resolve(window.Stripe) : stripeScriptPromise || (stripeScriptPromise = new Promise((e, t) => {
        const a = document.createElement("script");
        a.src = "https://js.stripe.com/v3/", a.async = !0, a.onload = () => window.Stripe ? e(window.Stripe) : t(new Error("Stripe did not initialize.")), 
        a.onerror = () => t(new Error("Secure checkout could not be loaded.")), document.head.appendChild(a);
    }), stripeScriptPromise);
}

function closeEmbeddedCheckout() {
    embeddedCheckout && (embeddedCheckout.destroy(), embeddedCheckout = null), document.querySelector(".stripe-checkout-overlay")?.remove(), 
    document.body.classList.remove("checkout-open");
}


const checkoutRetryKeys = new Map();
function ensureLuxCheckoutStyles(){if(document.getElementById('don-lux-checkout-css'))return;const st=document.createElement('style');st.id='don-lux-checkout-css';st.textContent=".stripe-checkout-overlay:has(.don-lux-dialog){background:rgba(5,5,4,.78);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}\n.don-lux-dialog{position:relative;width:min(560px,100%);background:radial-gradient(120% 80% at 50% -10%,rgba(217,189,123,.16),transparent 60%),linear-gradient(180deg,#14110c,#0a0907)!important;color:#efe6d2!important;border:1px solid rgba(217,189,123,.45)!important;border-radius:4px!important;box-shadow:0 40px 120px rgba(0,0,0,.7),inset 0 0 0 1px rgba(255,255,255,.03)!important;padding:clamp(22px,5vw,40px)!important;animation:don-lux-in .45s cubic-bezier(.2,.7,.2,1)}\n.don-lux-pay{width:min(760px,100%)}\n.don-lux-dialog::before{content:\"\";position:absolute;inset:8px;border:1px solid rgba(217,189,123,.14);pointer-events:none}\n.don-lux-dialog>header{align-items:flex-start;border-bottom:1px solid rgba(217,189,123,.22);padding-bottom:18px;margin-bottom:18px}\n.don-lux-dialog h2{color:#f3e7c8!important;font:400 clamp(26px,4.5vw,36px)/1.1 Georgia,\"Times New Roman\",serif!important;letter-spacing:.01em;margin:6px 0 0!important}\n.don-lux-step{margin:0;color:#c9a95f;font:500 10px/1.2 Outfit,Arial,sans-serif;letter-spacing:.28em;text-transform:uppercase}\n.don-lux-close{flex:none;width:40px;height:40px;border-radius:50%;border:1px solid rgba(217,189,123,.4)!important;background:transparent!important;color:#e9d7ac!important;font:300 24px/1 Georgia,serif!important;cursor:pointer;padding:0!important;transition:background .2s,color .2s}\n.don-lux-close:hover,.don-lux-close:focus-visible{background:#d9bd7b!important;color:#0a0907!important}\n.don-lux-lead{color:#cdbf9f!important;font:300 15px/1.6 Outfit,Arial,sans-serif;margin:0 0 22px}\n.don-lux-form{display:grid;gap:16px}\n.don-lux-form label{display:grid;gap:7px}\n.don-lux-form label>span{color:#c9a95f;font:500 10px/1 Outfit,Arial,sans-serif;letter-spacing:.24em;text-transform:uppercase}\n.don-lux-form input:not([type=checkbox]){width:100%;box-sizing:border-box;padding:14px 16px;border:1px solid rgba(217,189,123,.35);border-radius:2px;background:rgba(255,255,255,.035);color:#f6eedb;font:400 16px/1.3 Outfit,Arial,sans-serif;transition:border-color .2s,box-shadow .2s,background .2s}\n.don-lux-form input::placeholder{color:rgba(239,230,210,.32)}\n.don-lux-form input:not([type=checkbox]):focus{outline:none;border-color:#d9bd7b;background:rgba(217,189,123,.07);box-shadow:0 0 0 3px rgba(217,189,123,.18)}\n.don-lux-consent{display:flex!important;grid-template-columns:none;align-items:flex-start;gap:12px!important}\n.don-lux-consent span{color:#a99c80!important;font:300 12.5px/1.55 Outfit,Arial,sans-serif!important;letter-spacing:0!important;text-transform:none!important}\n.don-lux-consent input{flex:none;width:18px;height:18px;margin:2px 0 0;accent-color:#d9bd7b}\n.don-lux-error{min-height:1em;margin:0;color:#f0a58c;font:400 13px/1.4 Outfit,Arial,sans-serif}\n.don-lux-error:empty{display:none}\n.don-lux-submit{width:100%;justify-content:center;padding:17px 22px!important;border:0!important;border-radius:2px!important;background:linear-gradient(135deg,#f1dca3,#c9a24f 55%,#a8822f)!important;color:#0d0b07!important;font:600 12px/1 Outfit,Arial,sans-serif!important;letter-spacing:.24em;text-transform:uppercase;cursor:pointer;box-shadow:0 12px 30px rgba(201,162,79,.25);transition:filter .2s,transform .2s}\n.don-lux-submit:hover{filter:brightness(1.07);transform:translateY(-1px)}\n.don-lux-submit:disabled{opacity:.6;transform:none}\n.don-lux-fine{display:flex;align-items:center;justify-content:center;gap:8px;margin:2px 0 0;color:#8f846c;font:300 12px/1.4 Outfit,Arial,sans-serif;text-align:center}\n.don-lux-fine svg{width:12px;height:14px;fill:none;stroke:#c9a95f;stroke-width:1.4}\n.don-lux-fine a,.don-lux-dialog .checkout-financing-note a{color:#d9bd7b}\n.don-lux-dialog .checkout-financing-note{color:#a99c80;font:300 12.5px/1.55 Outfit,Arial,sans-serif;margin:0 0 16px}\n.don-lux-pay #stripe-embedded-checkout{background:#0b0a08;border:1px solid rgba(217,189,123,.18);border-radius:2px;padding:4px;min-height:120px}\n@keyframes don-lux-in{from{opacity:0;transform:translateY(14px) scale(.985)}to{opacity:1;transform:none}}\n@media (max-width:560px){.stripe-checkout-overlay:has(.don-lux-dialog){padding:10px!important;align-items:flex-end}.don-lux-dialog{max-height:calc(100dvh - 20px)!important}}\n@media (prefers-reduced-motion:reduce){.don-lux-dialog{animation:none}.don-lux-submit{transition:none}}";document.head.appendChild(st);}
try{ensureLuxCheckoutStyles()}catch(e){}
function collectCheckoutContact() {
    closeEmbeddedCheckout();
    return new Promise(resolve => {
        const overlay = document.createElement('div');
        overlay.className = 'stripe-checkout-overlay';
        overlay.innerHTML = '<section class="stripe-checkout-dialog don-lux-dialog" role="dialog" aria-modal="true" aria-labelledby="checkout-contact-title"><header><div><p class="don-lux-step">Step 1 of 2 · Your details</p><h2 id="checkout-contact-title">Before you check out</h2></div><button type="button" class="don-lux-close" data-contact-close aria-label="Close checkout">&times;</button></header><p class="don-lux-lead">Share your name, email and phone so The Don can confirm your order and assist you personally. On the next screen you will see every payment option, including financing with Affirm, Klarna and Afterpay.</p><form id="checkout-contact-form" class="don-lux-form"><label><span>Full name</span><input name="name" autocomplete="name" required minlength="2" maxlength="120" placeholder="First and last name"></label><label><span>Email address</span><input name="email" type="email" autocomplete="email" required maxlength="254" placeholder="you@example.com"></label><label><span>Phone number</span><input name="phone" type="tel" autocomplete="tel" inputmode="tel" required maxlength="40" placeholder="(555) 555-5555"></label><label class="checkout-consent don-lux-consent"><input name="consent" type="checkbox" required> <span>I agree that The Don Jewelers &amp; Jewelry may contact me by phone, text or email to follow up on this order and answer my questions about it.</span></label><p role="alert" class="don-lux-error" data-contact-error></p><button class="button button-gold don-lux-submit" type="submit">Continue to secure checkout</button><p class="don-lux-fine"><svg viewBox="0 0 16 18" aria-hidden="true"><path d="M3 8V5a5 5 0 0 1 10 0v3M2 8h12v9H2z"/></svg> Your details stay private and secure. <a href="#/privacy-policy">Privacy policy</a></p></form></section>';
        document.body.appendChild(overlay);
        document.body.classList.add('checkout-open');
        const previousFocus = document.activeElement;
        const finish = value => { document.removeEventListener('keydown', onKey); overlay.remove(); document.body.classList.remove('checkout-open'); previousFocus?.focus(); resolve(value); };
        const onKey = event => {
            if(event.key==='Escape')finish(null);
            if(event.key==='Tab') {
                const controls=[...overlay.querySelectorAll('button,input,a')]; const first=controls[0],last=controls[controls.length-1];
                if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
                else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
            }
        };
        document.addEventListener('keydown',onKey);
        overlay.querySelector('[data-contact-close]').onclick=()=>finish(null);
        const form=overlay.querySelector('form');
        form.addEventListener('input',()=>trackEvent('form_start',{form_id:'checkout_contact'}),{once:true});
        form.onsubmit=event=>{
            event.preventDefault(); if(!form.reportValidity())return;
            const customer={name:form.elements.name.value.trim(),email:form.elements.email.value.trim(),phone:form.elements.phone.value.trim()};
            if(customer.name.length<2||customer.phone.replace(/\D/g,'').length<7||customer.phone.replace(/\D/g,'').length>15){overlay.querySelector('[data-contact-error]').textContent='Please enter your full name and a valid phone number.';return;}
            finish({customer,followUpConsent:form.elements.consent.checked});
        };
        overlay.querySelector('input').focus();
    });
}

async function startProductCheckout(e) {
    const t = e.textContent;
    e.disabled = !0, e.textContent = "Loading secure checkout...";
    try {
        const n = e.dataset.buyTennis ? {
            kind: "tennis-builder",
            configuration: JSON.parse(e.dataset.buyTennis)
        } : e.dataset.buyLiveDiamond ? {
            kind: "live-diamond",
            diamondId: e.dataset.buyLiveDiamond,
            stockNumber: e.dataset.stockNumber,
            diamondType: e.dataset.diamondType,
            page: e.dataset.livePage || 1
        } : e.dataset.buyCart ? {
            kind: "cart",
            items: payableCartItems().map(e => ({
                productId: e.id,
                quantity: Math.max(1, Number(e.quantity || 1)),
                selections: {
                    ...e.selections || {}
                }
            }))
        } : {
            kind: "saved-product",
            productId: e.dataset.buyProduct,
            selections: e.closest("#product-purchase-actions") || location.hash.startsWith(`#/product/${e.dataset.buyProduct}`) ? {
                ...selections
            } : {}
        };
        const contact = await collectCheckoutContact();
        if (!contact) return;

        Object.assign(n, contact);
        n.attribution = typeof window.DonAttribution?.get === 'function' ? window.DonAttribution.get() : {};
        const retryIdentity=JSON.stringify(n);
        if(!checkoutRetryKeys.has(retryIdentity))checkoutRetryKeys.set(retryIdentity,crypto.randomUUID());
        n.idempotencyKey=checkoutRetryKeys.get(retryIdentity);
        const captureResponse=await fetchWithTimeout('/api/create-checkout-session',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...n,contactOnly:true})},2e4);
        const capture=await captureResponse.json();
        if(!captureResponse.ok||!capture.leadId)throw Error(capture.message||'Your contact details could not be saved. Please try again.');
        trackEvent('generate_lead',{lead_type:'checkout_contact',currency:'USD'});
        trackEvent('form_submit',{form_id:'checkout_contact'});
        await loadStripeJs();
        const configResponse=await fetchWithTimeout('/api/stripe-config',{headers:{Accept:'application/json'}},1e4),a=await configResponse.json();
        if(!configResponse.ok||!a.publishableKey)throw Error(a.message||'Secure payment options are temporarily unavailable. Your checkout inquiry was saved.');

        closeEmbeddedCheckout();
        const i = document.createElement("div");
        i.className = "stripe-checkout-overlay", i.innerHTML = '<section class="stripe-checkout-dialog don-lux-dialog don-lux-pay" role="dialog" aria-modal="true" aria-label="Secure checkout"><header><div><p class="don-lux-step">Step 2 of 2 · Secure payment</p><h2>Complete your purchase</h2></div><button class="stripe-checkout-close don-lux-close" type="button" aria-label="Close checkout">&times;</button></header><p class="stripe-checkout-status don-lux-lead" role="status">Loading cards, wallets, and eligible financing options…</p><p class="checkout-financing-note">Stripe will display any eligible Affirm, Klarna, or Afterpay options enabled for this purchase. Availability and approval depend on the provider, order amount, and customer location.</p><div id="stripe-embedded-checkout"></div></section>', 
        document.body.appendChild(i), document.body.classList.add("checkout-open"), i.querySelector(".stripe-checkout-close").addEventListener("click", closeEmbeddedCheckout), 
        i.addEventListener("click", e => {
            e.target === i && closeEmbeddedCheckout();
        });
        const o = window.Stripe(a.publishableKey);
        embeddedCheckout = await o.initEmbeddedCheckout({
            fetchClientSecret: async () => {
                const t = await fetchWithTimeout("/api/create-checkout-session", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(n)
                }, 2e4), a = await t.json();
                if (!t.ok || !a.clientSecret) throw new Error(a.message || "Checkout could not be started.");
                const i = e.dataset.buyCart ? commerceItems(payableCartItems()) : [ {
                    item_id: e.dataset.buyProduct || e.dataset.buyLiveDiamond || "",
                    item_name: e.dataset.stockNumber || "Jewelry purchase",
                    item_category: e.dataset.buyLiveDiamond ? "Loose Diamond" : e.dataset.buyTennis ? "Custom Tennis Jewelry" : "Jewelry",
                    quantity: 1
                } ];
                return trackEvent("begin_checkout", {
                    checkout_type: e.dataset.buyLiveDiamond ? "live_diamond" : e.dataset.buyCart ? "cart" : e.dataset.buyTennis ? "tennis_builder" : "product",
                    currency: "USD",
                    items: i
                }), a.clientSecret;
            }
        }), i.querySelector(".stripe-checkout-status").hidden = !0, embeddedCheckout.mount("#stripe-embedded-checkout");
    } catch (e) {
        closeEmbeddedCheckout(), window.alert(e.message || "Checkout could not be started. Please contact us for assistance.");
    } finally {
        e.disabled = !1, e.textContent = t;
    }
}

function choiceGroup(e, t, a, n = !1) {
    return ` <fieldset class="request-choice-group ${n ? "form-wide" : ""}"> <legend>${e}</legend> <div class="request-choice-grid"> ${a.map((e, a) => ` <label class="request-choice-pill"> <input type="radio" name="${t}" value="${e}" ${0 === a ? "checked" : ""}> <span>${e}</span> </label> `).join("")} </div> </fieldset> `;
}

document.addEventListener("click", e => {
    const t = e.target.closest("[data-stripe-checkout]");
    t && (e.preventDefault(), startProductCheckout(t));
}), document.addEventListener("click", e => {
    const t = e.target.closest("[data-buy-product], [data-buy-cart], [data-buy-live-diamond], [data-buy-tennis]");
    t && startProductCheckout(t);
});

const allRingShapes = [ "round", "oval", "emerald", "radiant", "cushion", "pear", "marquise", "princess", "asscher", "heart" ], allRingMetals = [ "14k-white", "14k-yellow", "14k-rose", "18k-white", "18k-yellow", "platinum" ], ringThumbnailSlot = (e, t) => `/assets/ring-builder/thumbnails/${e}/${t}.svg`, ringPreviewSlot = (...e) => `/assets/ring-builder/previews/${e.filter(Boolean).join("--")}.svg`, ringOption = ({id: e, name: t, category: a, description: n, internalPriceAdjustment: i = 0, compatibleDiamondShapes: o = allRingShapes, compatibleMetals: r = allRingMetals, previewImagePath: s = ""}) => ({
    id: e,
    name: t,
    label: t,
    category: a,
    description: n,
    internalPriceAdjustment: i,
    priceModifier: i,
    compatibleDiamondShapes: o,
    compatibleMetals: r,
    previewImagePath: s || ringThumbnailSlot(a, e)
}), ringBuilderOptions = {
    startPath: [ ringOption({
        id: "setting-first",
        name: "Start With Setting",
        category: "start-path",
        description: "Design the ring first, then attach a diamond or request sourcing."
    }), ringOption({
        id: "diamond-first",
        name: "Start With Diamond",
        category: "start-path",
        description: "Choose your diamond direction first, then build the setting around it."
    }) ],
    diamondType: [ ringOption({
        id: "lab-grown",
        name: "Lab-Grown Diamond",
        category: "diamond-type",
        description: "Premium lab-grown options with strong size and value."
    }), ringOption({
        id: "natural",
        name: "Natural Diamond",
        category: "diamond-type",
        description: "Natural diamonds sourced for certification, beauty, and rarity.",
        internalPriceAdjustment: 1800
    }) ],
    centerStoneShape: [ ringOption({
        id: "round",
        name: "Round",
        category: "diamond-shape",
        description: "Classic brilliance and balanced sparkle."
    }), ringOption({
        id: "oval",
        name: "Oval",
        category: "diamond-shape",
        description: "Elongated coverage with soft brilliance."
    }), ringOption({
        id: "emerald",
        name: "Emerald",
        category: "diamond-shape",
        description: "Step-cut flashes with a clean architectural face."
    }), ringOption({
        id: "radiant",
        name: "Radiant",
        category: "diamond-shape",
        description: "Bright rectangular faceting with modern structure."
    }), ringOption({
        id: "cushion",
        name: "Cushion",
        category: "diamond-shape",
        description: "Soft square outline with romantic sparkle."
    }), ringOption({
        id: "pear",
        name: "Pear",
        category: "diamond-shape",
        description: "A graceful teardrop silhouette."
    }), ringOption({
        id: "marquise",
        name: "Marquise",
        category: "diamond-shape",
        description: "Dramatic pointed shape with major finger coverage."
    }), ringOption({
        id: "princess",
        name: "Princess",
        category: "diamond-shape",
        description: "Sharp square brilliance with clean geometry."
    }), ringOption({
        id: "asscher",
        name: "Asscher",
        category: "diamond-shape",
        description: "Square step-cut depth with vintage presence."
    }), ringOption({
        id: "heart",
        name: "Heart",
        category: "diamond-shape",
        description: "Romantic statement shape for a personal build."
    }) ],
    settingStyle: [ ringOption({
        id: "solitaire",
        name: "Solitaire",
        category: "setting-style",
        description: "A focused setting that keeps attention on the center diamond."
    }), ringOption({
        id: "hidden-halo",
        name: "Hidden Halo",
        category: "setting-style",
        description: "Sparkle tucked beneath the crown for side-view detail.",
        internalPriceAdjustment: 650
    }), ringOption({
        id: "halo",
        name: "Halo",
        category: "setting-style",
        description: "A diamond frame that increases face-up presence.",
        internalPriceAdjustment: 950
    }), ringOption({
        id: "three-stone",
        name: "Three-Stone",
        category: "setting-style",
        description: "Two side stones balance the center diamond.",
        internalPriceAdjustment: 1400,
        compatibleDiamondShapes: [ "round", "oval", "emerald", "radiant", "cushion", "pear", "marquise", "princess", "asscher" ]
    }), ringOption({
        id: "pave",
        name: "Pave",
        category: "setting-style",
        description: "Fine diamonds along the shoulders for extra fire.",
        internalPriceAdjustment: 850
    }), ringOption({
        id: "cathedral",
        name: "Cathedral",
        category: "setting-style",
        description: "Raised shoulders lift the diamond with an architectural profile.",
        internalPriceAdjustment: 550
    }), ringOption({
        id: "vintage",
        name: "Vintage",
        category: "setting-style",
        description: "Milgrain, engraving, and old-world detail.",
        internalPriceAdjustment: 900
    }), ringOption({
        id: "custom",
        name: "Custom",
        category: "setting-style",
        description: "A private custom concept built with CAD review.",
        internalPriceAdjustment: 1200
    }) ],
    metal: [ ringOption({
        id: "14k-white",
        name: "14K White Gold",
        category: "metal",
        description: "Bright white bridal finish."
    }), ringOption({
        id: "14k-yellow",
        name: "14K Yellow Gold",
        category: "metal",
        description: "Warm classic gold."
    }), ringOption({
        id: "14k-rose",
        name: "14K Rose Gold",
        category: "metal",
        description: "Soft rose tone with romantic warmth."
    }), ringOption({
        id: "18k-white",
        name: "18K White Gold",
        category: "metal",
        description: "Premium white gold with richer weight.",
        internalPriceAdjustment: 475
    }), ringOption({
        id: "18k-yellow",
        name: "18K Yellow Gold",
        category: "metal",
        description: "Richer yellow gold color and feel.",
        internalPriceAdjustment: 475
    }), ringOption({
        id: "platinum",
        name: "Platinum",
        category: "metal",
        description: "Dense heirloom-grade platinum.",
        internalPriceAdjustment: 950
    }) ],
    headStyle: [ ringOption({
        id: "four-prong",
        name: "4-Prong",
        category: "head-basket",
        description: "Open head with a clean view of the stone."
    }), ringOption({
        id: "six-prong",
        name: "6-Prong",
        category: "head-basket",
        description: "Classic secure crown with a rounder look."
    }), ringOption({
        id: "eagle-claw",
        name: "Eagle Claw",
        category: "head-basket",
        description: "Fine pointed tips for a couture finish.",
        internalPriceAdjustment: 180
    }), ringOption({
        id: "bezel",
        name: "Bezel",
        category: "head-basket",
        description: "Smooth rim around the center stone.",
        internalPriceAdjustment: 500,
        compatibleDiamondShapes: [ "round", "oval", "emerald", "radiant", "cushion", "pear", "marquise", "princess", "asscher" ]
    }), ringOption({
        id: "hidden-halo-basket",
        name: "Hidden Halo Basket",
        category: "head-basket",
        description: "Diamond detail under the center stone.",
        internalPriceAdjustment: 700
    }) ],
    bandStyle: [ ringOption({
        id: "plain",
        name: "Plain",
        category: "band-style",
        description: "Clean polished shank with timeless focus."
    }), ringOption({
        id: "pave",
        name: "Pave",
        category: "band-style",
        description: "Fine diamond line across the shank.",
        internalPriceAdjustment: 650
    }), ringOption({
        id: "cathedral",
        name: "Cathedral",
        category: "band-style",
        description: "Lifted shoulders leading into the head.",
        internalPriceAdjustment: 500
    }), ringOption({
        id: "split-shank",
        name: "Split Shank",
        category: "band-style",
        description: "Two rails open toward the center stone.",
        internalPriceAdjustment: 850
    }), ringOption({
        id: "twisted",
        name: "Twisted",
        category: "band-style",
        description: "Interwoven movement with a custom feel.",
        internalPriceAdjustment: 750
    }), ringOption({
        id: "floral-inspired",
        name: "Floral-Inspired",
        category: "band-style",
        description: "Original floral detail inspired by hand engraving.",
        internalPriceAdjustment: 950,
        compatibleMetals: [ "14k-white", "14k-yellow", "14k-rose", "18k-yellow", "platinum" ]
    }), ringOption({
        id: "three-stone-side-accents",
        name: "Three-Stone Side Accents",
        category: "band-style",
        description: "Side accent stones framing the center diamond.",
        internalPriceAdjustment: 1250,
        compatibleDiamondShapes: [ "round", "oval", "emerald", "radiant", "cushion", "princess", "asscher" ]
    }) ],
    ringSize: [ "4", "4.5", "5", "5.5", "6", "6.5", "7", "7.5", "8", "8.5", "9", "9.5", "10" ].map(e => ringOption({
        id: e,
        name: `Size ${e}`,
        category: "ring-size",
        description: "Final sizing can be confirmed before production."
    }))
};

function optionById(e, t) {
    const a = ringBuilderOptions[e] || [];
    return a.find(e => e.id === t) || a[0] || {};
}

function getRingBuilderQuery() {
    const e = location.hash && location.hash.includes("?") ? location.hash.split("?")[1] : location.search.replace(/^\?/, "");
    return new URLSearchParams(e || "");
}

function metalPalette(e = "14k-yellow") {
    const t = {
        "14k-yellow": [ "#fff0b7", "#d8a93e", "#7a4d11" ],
        "18k-yellow": [ "#fff2aa", "#e2b43b", "#8a5a0d" ],
        "14k-white": [ "#ffffff", "#cfd5dc", "#737d88" ],
        "18k-white": [ "#ffffff", "#dbe2ea", "#87919c" ],
        "14k-rose": [ "#ffe0d4", "#c98468", "#7c3b2f" ],
        "18k-rose": [ "#ffd7c9", "#d08b72", "#834231" ],
        platinum: [ "#ffffff", "#d6dce2", "#6f7780" ]
    };
    return t[e] || t["14k-yellow"];
}

function ringDiamondShape(e, t, a, n = 1) {
    const i = 34 * n, o = 34 * n, r = {
        round: `<circle cx="${t}" cy="${a}" r="${i}" />`,
        oval: `<ellipse cx="${t}" cy="${a}" rx="${.78 * i}" ry="${1.08 * o}" />`,
        emerald: `<rect x="${t - .78 * i}" y="${a - o}" width="${1.56 * i}" height="${2 * o}" rx="${8 * n}" />`,
        radiant: `<polygon points="${t},${a - o} ${t + .76 * i},${a - .56 * o} ${t + .86 * i},${a + .66 * o} ${t},${a + o} ${t - .86 * i},${a + .66 * o} ${t - .76 * i},${a - .56 * o}" />`,
        marquise: `<path d="M${t - 1.15 * i} ${a} C${t - .48 * i} ${a - 1.2 * o} ${t + .48 * i} ${a - 1.2 * o} ${t + 1.15 * i} ${a} C${t + .48 * i} ${a + 1.2 * o} ${t - .48 * i} ${a + 1.2 * o} ${t - 1.15 * i} ${a}Z" />`,
        pear: `<path d="M${t} ${a - 1.2 * o} C${t + i} ${a - .38 * o} ${t + .76 * i} ${a + .92 * o} ${t} ${a + 1.08 * o} C${t - .76 * i} ${a + .92 * o} ${t - i} ${a - .38 * o} ${t} ${a - 1.2 * o}Z" />`,
        cushion: `<rect x="${t - i}" y="${a - o}" width="${2 * i}" height="${2 * o}" rx="${18 * n}" />`,
        princess: `<rect x="${t - .88 * i}" y="${a - .88 * o}" width="${1.76 * i}" height="${1.76 * o}" rx="${4 * n}" transform="rotate(45 ${t} ${a})" />`,
        asscher: `<rect x="${t - .9 * i}" y="${a - .9 * o}" width="${1.8 * i}" height="${1.8 * o}" rx="${8 * n}" /><rect x="${t - .56 * i}" y="${a - .56 * o}" width="${1.12 * i}" height="${1.12 * o}" rx="${3 * n}" fill="none" stroke="rgba(255,255,255,.48)" stroke-width="${2 * n}" />`,
        heart: `<path d="M${t} ${a + .9 * o} C${t - 1.45 * i} ${a - .1 * o} ${t - .9 * i} ${a - 1.18 * o} ${t} ${a - .45 * o} C${t + .9 * i} ${a - 1.18 * o} ${t + 1.45 * i} ${a - .1 * o} ${t} ${a + .9 * o}Z" />`
    };
    return r[e] || r.round;
}

function ringPreviewSvg(e = {}, t = "large") {
    const a = e.metal || "14k-yellow", n = e.centerStoneShape || "round", i = e.bandStyle || "plain", o = e.settingStyle || "solitaire", r = e.headStyle || "four-prong", s = r, d = "three-stone-side-accents" === i || "three-stone" === o ? "side-accents" : "none", l = "vintage" === o || "floral-inspired" === i ? "floral-engraving" : "none", c = "thumb" === t ? 360 : 760, m = "thumb" === t ? 220 : 520, [u, g, p] = metalPalette(a), h = `${t}-${Object.entries(e).map(([e, t]) => `${e}-${t}`).join("-") || "default"}`.replace(/[^a-z0-9-]/gi, "-"), y = /split-shank|cathedral/.test(i) ? 18 : /twisted|pave/.test(i) ? 14 : 16, b = c / 2, w = "thumb" === t ? 94 : 210, f = "thumb" === t ? .72 : 1.24, v = /cathedral|split-shank/.test(`${i} ${o}`) ? 16 * f : 0, C = (e, t, a = 7 * f) => `<circle cx="${e}" cy="${t}" r="${a}" fill="url(#diamond-${h})" stroke="rgba(150,160,170,.55)" stroke-width="${Math.max(1, f)}" />`, S = "none" === d ? "" : [ C(b - 58 * f, w + 13 * f, "tapered-baguette" === d ? 8 * f : 6 * f), C(b + 58 * f, w + 13 * f, "tapered-baguette" === d ? 8 * f : 6 * f), "none" !== d ? `<ellipse cx="${b - 83 * f}" cy="${w + 28 * f}" rx="${12 * f}" ry="${5 * f}" fill="url(#diamond-${h})" transform="rotate(-24 ${b - 83 * f} ${w + 28 * f})" /><ellipse cx="${b + 83 * f}" cy="${w + 28 * f}" rx="${12 * f}" ry="${5 * f}" fill="url(#diamond-${h})" transform="rotate(24 ${b + 83 * f} ${w + 28 * f})" />` : "" ].join(""), D = /pave|floral|twisted|three-stone/.test(`${i} ${o}`) ? Array.from({
        length: "thumb" === t ? 14 : 24
    }, (e, a) => {
        const n = 14 * (a - ("thumb" === t ? 6.5 : 11.5)) * f;
        return Math.abs(n) < 54 * f ? "" : C(b + n, w + 77 * f + .02 * Math.abs(n), 3.2 * f);
    }).join("") : "", P = "split-shank" === i ? `<path d="M${b - 224 * f} ${w + 96 * f} C${b - 116 * f} ${w + 52 * f} ${b - 54 * f} ${w + 50 * f} ${b - 21 * f} ${w + 34 * f}" fill="none" stroke="url(#metal-${h})" stroke-width="${.68 * y}" stroke-linecap="round" /><path d="M${b + 224 * f} ${w + 96 * f} C${b + 116 * f} ${w + 52 * f} ${b + 54 * f} ${w + 50 * f} ${b + 21 * f} ${w + 34 * f}" fill="none" stroke="url(#metal-${h})" stroke-width="${.68 * y}" stroke-linecap="round" />` : "twisted" === i ? `<path d="M${b - 224 * f} ${w + 97 * f} C${b - 98 * f} ${w + 42 * f} ${b + 98 * f} ${w + 150 * f} ${b + 224 * f} ${w + 97 * f}" fill="none" stroke="url(#metal-${h})" stroke-width="${.75 * y}" stroke-linecap="round" /><path d="M${b - 224 * f} ${w + 118 * f} C${b - 98 * f} ${w + 166 * f} ${b + 98 * f} ${w + 46 * f} ${b + 224 * f} ${w + 118 * f}" fill="none" stroke="url(#metal-${h})" stroke-width="${.58 * y}" stroke-linecap="round" />` : `<path d="M${b - 232 * f} ${w + 106 * f} C${b - 116 * f} ${w + 144 * f} ${b + 116 * f} ${w + 144 * f} ${b + 232 * f} ${w + 106 * f}" fill="none" stroke="url(#metal-${h})" stroke-width="${y}" stroke-linecap="round" />`, q = ("halo" === o && Array.from({
        length: 18
    }, (e, t) => {
        const a = t / 18 * Math.PI * 2;
        return C(b + 42 * Math.cos(a) * f, w - v + 39 * Math.sin(a) * f, 3.4 * f);
    }).join(""), /hidden-halo/.test(`${o} ${r}`) ? Array.from({
        length: 11
    }, (e, t) => C(b - 34 * f + 6.8 * t * f, w + 43 * f, 2.6 * f)).join("") : ""), $ = /six/.test(r) ? 6 : 4, k = Array.from({
        length: $
    }, (e, t) => {
        const a = t / $ * Math.PI * 2 - Math.PI / 2;
        return `<circle cx="${b + 38 * Math.cos(a) * f}" cy="${w - v + 36 * Math.sin(a) * f}" r="${/eagle/.test(s) ? 3.2 * f : 4.6 * f}" fill="${u}" stroke="${p}" stroke-width="${1.2 * f}" />`;
    }).join("");
    return ` <svg class="ring-render-svg" viewBox="0 0 ${c} ${m}" role="img" aria-label="Custom engagement ring preview" xmlns="http://www.w3.org/2000/svg"> <defs> <linearGradient id="metal-${h}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${u}"/><stop offset=".45" stop-color="${g}"/><stop offset=".72" stop-color="${u}"/><stop offset="1" stop-color="${p}"/></linearGradient> <radialGradient id="diamond-${h}" cx=".35" cy=".25" r=".78"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#f4fbff"/><stop offset=".72" stop-color="#b9d1e5"/><stop offset="1" stop-color="#7893aa"/></radialGradient> <filter id="soft-shadow-${h}" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="${8 * f}" stdDeviation="${8 * f}" flood-color="#000" flood-opacity=".28"/></filter> </defs> <g filter="url(#soft-shadow-${h})">  ${P} ${D} ${S} ${"floral-engraving" === l || "floral-engraved" === i ? `<path d="M${b - 154 * f} ${w + 87 * f} q${16 * f} -${18 * f} ${32 * f} 0 q-${16 * f} ${18 * f} -${32 * f} 0Z M${b + 122 * f} ${w + 87 * f} q${16 * f} -${18 * f} ${32 * f} 0 q-${16 * f} ${18 * f} -${32 * f} 0Z" fill="rgba(255,255,255,.3)" stroke="${u}" stroke-width="${1.1 * f}" />` : ""} <path d="M${b - 32 * f} ${w + 45 * f} C${b - 22 * f} ${w + 18 * f} ${b + 22 * f} ${w + 18 * f} ${b + 32 * f} ${w + 45 * f}" fill="none" stroke="url(#metal-${h})" stroke-width="${8 * f}" stroke-linecap="round" /> ${q} <g fill="url(#diamond-${h})" stroke="#edf7ff" stroke-width="${2 * f}">${ringDiamondShape(n, b, w - v, f)}</g> <path d="M${b - 20 * f} ${w - v - 18 * f} L${b} ${w - v + 26 * f} L${b + 21 * f} ${w - v - 18 * f}" fill="none" stroke="rgba(255,255,255,.62)" stroke-width="${1.5 * f}" /> ${k}  </g> </svg> `;
}

function ringPreviewCandidatePaths(e = {}) {
    const t = e.centerStoneShape || "round", a = e.settingStyle || "solitaire", n = e.metal || "14k-yellow", i = e.headStyle || "four-prong", o = e.bandStyle || "plain";
    return [ ringPreviewSlot(t, a, n, i, o), ringPreviewSlot(t, a, n), ringPreviewSlot(t, a), ringPreviewSlot(t), "/assets/ring-builder/previews/luxury-preview-sheet-catalog.webp", "/assets/ring-builder/previews/default-luxury-ring.svg" ];
}

function advanceRingBuilderImage(e, t) {
    let a = [];
    try {
        a = JSON.parse(e.dataset.ringPreviewCandidates || "[]");
    } catch {
        a = [];
    }
    const n = a.shift();
    if (e.dataset.ringPreviewCandidates = JSON.stringify(a), n) return void (e.src = n);
    e.hidden = !0;
    const i = document.getElementById(t);
    i && (i.hidden = !1);
}

function ringImageFallbackAttrs(e) {
    return `onerror="advanceRingBuilderImage(this,'${e}')"`;
}

function ringImagePreview(e = {}, t = "large", a = "") {
    const n = ringPreviewCandidatePaths(e), i = a || `ring-fallback-${t}-${Math.random().toString(36).slice(2)}`;
    return ` <div class="ring-image-preview-shell"> <img class="ring-preview-photo" src="${n[0]}" alt="Custom engagement ring render" data-ring-preview-candidates="${htmlSafe(JSON.stringify(n.slice(1)))}" ${ringImageFallbackAttrs(i)}> <div class="ring-preview-svg-fallback" id="${i}" hidden>${ringPreviewSvg(e, t)}</div> </div> `;
}

function ringOptionThumbnail(e, t) {
    const a = {
        [t]: e.id
    }, n = `ring-thumb-fallback-${t}-${e.id}`.replace(/[^a-z0-9-]/gi, "-");
    return ` <span class="ring-option-media"> <img src="${htmlSafe(e.previewImagePath)}" alt="${htmlSafe(e.name)}" data-ring-preview-candidates="[]" ${ringImageFallbackAttrs(n)}> <span class="ring-preview-svg-fallback" id="${n}" hidden>${ringPreviewSvg(a, "thumb")}</span> </span> `;
}

function currentBuilderSelection(e) {
    const t = {};
    return Object.keys(ringBuilderOptions).forEach(a => {
        t[a] = e ? selectedFormValue(e, a) : optionById(a).id;
    }), t;
}

window.advanceRingBuilderImage = advanceRingBuilderImage;

const ringBuilderSteps = [ {
    id: "start",
    title: "Start",
    name: "startPath",
    kicker: "Choose your path",
    helper: "Begin with the setting or diamond direction. You can still change everything before submission."
}, {
    id: "diamond-type",
    title: "Diamond",
    name: "diamondType",
    kicker: "Diamond type",
    helper: "Choose lab-grown or natural. Final sourcing and quote are handled personally."
}, {
    id: "shape",
    title: "Shape",
    name: "centerStoneShape",
    kicker: "Center diamond",
    helper: "Every shape updates the live preview immediately."
}, {
    id: "setting",
    title: "Setting",
    name: "settingStyle",
    kicker: "Setting style",
    helper: "Pick the overall ring architecture and visual direction."
}, {
    id: "metal",
    title: "Metal",
    name: "metal",
    kicker: "Precious metal",
    helper: "Choose the metal color and grade for the final build."
}, {
    id: "head",
    title: "Head",
    name: "headStyle",
    kicker: "Head / basket",
    helper: "Select how the diamond is held and shown from the side."
}, {
    id: "band",
    title: "Band",
    name: "bandStyle",
    kicker: "Shank / band",
    helper: "Choose the ring's band structure and accent style."
}, {
    id: "size",
    title: "Size",
    name: "ringSize",
    kicker: "Ring size",
    helper: "Choose the closest size now. Exact sizing can be confirmed before production."
}, {
    id: "review",
    title: "Review",
    name: "",
    kicker: "Final review",
    helper: "Review the finished build and submit it for a personalized quote."
} ];

function RingPreview() {
    return ` <section class="ring-preview-panel" aria-label="Live engagement ring preview"> <div class="ring-preview-heading"> <p class="eyebrow">Live Luxury Preview</p> <h3 id="ring-preview-title">Your custom engagement ring</h3> </div> <div class="ring-preview-stage" id="ring-preview-stage"> <div id="ring-preview-render">${ringImagePreview({}, "large", "ring-main-preview-fallback")}</div> </div> <p class="ring-builder-save-note" id="ring-builder-save-note" hidden></p> </section> `;
}

function OptionSelector({label: e, name: t, options: a, compact: n = !1, stepIndex: i = 0}) {
    return ` <fieldset class="ring-option-group ${n ? "compact" : ""}" data-option-group="${t}"> <legend><span>${e}</span></legend> <div class="ring-option-grid"> ${a.map((e, a) => ` <label class="ring-option-card" data-option-card="${t}" data-option-id="${htmlSafe(e.id)}"> <input type="radio" name="${t}" value="${htmlSafe(e.id)}" ${0 === a ? "checked" : ""}> ${ringOptionThumbnail(e, t)} <span class="ring-option-copy"> <strong>${htmlSafe(e.name)}</strong> <small>${htmlSafe(e.description)}</small> <em>${htmlSafe(e.category.replace(/-/g, " "))}</em> </span> </label> `).join("")} </div> </fieldset> `;
}

function RingBuilderStepper() {
    return `<nav class="ring-builder-stepper" aria-label="Engagement ring builder steps"> ${ringBuilderSteps.map((e, t) => `<button type="button" data-step-jump="${t}" class="${0 === t ? "is-active" : ""}"><span>${t + 1}</span><strong>${htmlSafe(e.title)}</strong></button>`).join("")} </nav>`;
}

function RingBuilderStepPanels() {
    return ringBuilderSteps.map((e, t) => "review" === e.id ? `<section class="ring-builder-review" data-builder-step="${t}" hidden> <p class="eyebrow">${htmlSafe(e.kicker)}</p> <h3>Submit your finished design</h3> <p>${htmlSafe(e.helper)}</p> ${CustomQuoteForm()} </section>` : `<section class="ring-builder-step-panel" data-builder-step="${t}" ${0 === t ? "" : "hidden"}> <p class="eyebrow">${htmlSafe(e.kicker)}</p> <h3>${htmlSafe("Start" === e.title ? "How would you like to begin?" : e.kicker)}</h3> <p>${htmlSafe(e.helper)}</p> ${OptionSelector({
        label: e.kicker,
        name: e.name,
        options: ringBuilderOptions[e.name],
        compact: "diamondType" === e.name || "metal" === e.name || "ringSize" === e.name,
        stepIndex: t
    })} </section>`).join("");
}

function BuilderSummary() {
    return '<section class="builder-summary-panel"><p class="eyebrow">Review Build</p><h3>Your selected design</h3><dl id="engagement-build-summary" class="builder-summary-list"></dl></section>';
}

function CustomQuoteForm() {
    return ' <section class="custom-quote-panel"> <h3>Submit Design Request</h3> <label>Timeline needed<input name="timeline" placeholder="Example: 2 weeks, 30 days, proposal date"></label> <label>Ideal budget<input name="idealBudget" placeholder="Example: $3,500"></label> <label>Maximum budget<input name="maximumBudget" placeholder="Example: $5,000 max"></label> <label class="form-wide">Anything custom?<textarea name="customDesignRequest" rows="4" placeholder="Tell us about engraving text, hidden details, inspiration links, custom flower/leaf ideas, or special stones."></textarea></label> <label class="form-wide">Upload Inspiration Photos<input type="file" name="inspiration" multiple accept="image/*"></label> <label>Full Name<input name="fullName" autocomplete="name" required></label> <label>Email<input name="email" type="email" autocomplete="email" required></label> <label>Phone number<input name="phone" type="tel" autocomplete="tel" required></label> <div class="deposit-note form-wide"> <strong>Quote-first custom review</strong> <span>Your completed build goes directly to The Don Jewelers & Jewelry for a personalized quote, stone review, and next-step consultation.</span> </div> <div class="ring-submit-actions form-wide"> <button class="button button-gold" type="submit" name="requestIntent" value="quote">Submit Design Request</button> <button class="button button-dark" type="submit" name="requestIntent" value="custom-design">Submit Custom Design Request</button> </div> <p class="form-success" hidden></p> <p class="form-error" hidden></p> </section> ';
}

function RingBuilderPage() {
    setSeo("Start Your Custom Ring Design | The Don Jewelers", "Request a custom engagement ring with The Don Jewelers & Jewelry. Share diamond direction, metal, ring size, budget, timeline, and inspiration photos for a private quote.", {
        path: "start-custom-ring-design",
        image: "engagement-ring-feature-catalog.webp",
        breadcrumbs: [ [ "Engagement Rings", "category/engagement-rings" ], [ "Start Your Custom Ring Design", "start-custom-ring-design" ] ],
        faqs: [ [ "Can I choose my own diamond?", "Yes. You can start with the live diamond selection, choose a lab-grown or natural diamond direction, or submit the exact stone specifications you want sourced." ], [ "Can The Don Jewelers make a custom setting?", "Yes. The process can include a private consultation, CAD design, stone sourcing, approval, production, and insured delivery." ], [ "Do I need my ring size before starting?", "No. You can submit an estimated size and confirm exact sizing before final approval." ] ]
    }), shell(` <main> ${pageHero("Engagement Ring Builder", "Build your own engagement ring", "Start with a diamond or setting, customize every detail, then submit the finished design for a personalized quote from The Don Jewelers & Jewelry.", ' <div class="hero-actions"> <a class="button button-gold" href="#engagement-build-form">Start Building</a> <a class="button button-light" href="#/select-diamond?return=engagement-ring-builder">Choose Live Diamond</a> </div> ')} <section class="engagement-builder-section"> <form class="custom-order-form engagement-build-form" id="engagement-build-form" data-request-type="Custom Engagement Ring Request" data-product-category="Engagement Rings"> <input type="hidden" name="selectedLiveDiamond"> <input type="hidden" name="selectedLiveDiamondStock"> <textarea name="buildSummary" hidden></textarea> <input type="hidden" name="builderUrl"> <input type="hidden" name="internalAdjustmentTotal"> <input type="hidden" name="priceEstimate" value="Personal quote requested"> <input type="hidden" name="renderReference"> <div class="ring-builder-shell form-wide"> <div class="ring-builder-left"> ${RingPreview()} </div> <div class="ring-builder-controls"> ${RingBuilderStepper()} <div class="ring-builder-step-card"> ${RingBuilderStepPanels()} <div class="ring-builder-nav"> <button class="button button-light" type="button" data-builder-prev disabled>Back</button> <button class="button button-gold" type="button" data-builder-next>Continue</button> </div> </div> </div> </div> <div class="ring-builder-bottom form-wide"> ${BuilderSummary()} <div class="ring-preview-actions"> <button class="button button-gold" type="button" data-save-ring-design>Save Design</button> <a class="button button-light" href="#/select-diamond?return=engagement-ring-builder">Start With Live Diamond</a> </div> </div> </form> </section> ${trustBlockSection()} ${officialGoogleProfileSection()} ${aboutUs()} </main> `), 
    wireEngagementRingBuilder(), wireRequestForm("engagement-build-form", "Thank you for your submission. Your request has been received and is currently under review. We will contact you regarding pricing, design details, and next steps.");
}

function engagementRingBuilder() {
    return RingBuilderPage();
}

function selectedDiamondSummary(e) {
    return e ? [ e.shape && `${e.shape} shape`, e.carat && `${e.carat}ct`, e.color && `${e.color} color`, e.clarity, e.certificate && `${e.certificate} certified`, e.reportNumber && `Report ${e.reportNumber}`, e.stockNumber && `Stock ${e.stockNumber}` ].filter(Boolean).join(" | ") : "";
}

function wireEngagementRingBuilder() {
    const e = document.getElementById("engagement-build-form");
    if (!e) return;
    const t = document.getElementById("engagement-build-summary"), a = getRingBuilderQuery();
    let n = null;
    try {
        n = JSON.parse(localStorage.getItem("donEngagementBuilderDiamond") || "null");
    } catch {
        n = null;
    }
    n && (e.elements.selectedLiveDiamond.value = selectedDiamondSummary(n), e.elements.selectedLiveDiamondStock.value = n.stockNumber || n.id || ""), 
    [ ...a.entries() ].forEach(([t, a]) => {
        const n = e.querySelector(`[name="${CSS.escape(t)}"][value="${CSS.escape(a)}"]`);
        n && !n.disabled && (n.checked = !0);
    });
    const i = Object.keys(ringBuilderOptions), o = [ [ "startPath", "Builder path" ], [ "diamondType", "Diamond type" ], [ "centerStoneShape", "Center stone" ], [ "settingStyle", "Setting" ], [ "headStyle", "Basket/head" ], [ "metal", "Metal" ], [ "bandStyle", "Band" ], [ "ringSize", "Ring size" ] ], r = [ ...o, [ "timeline", "Timeline" ], [ "idealBudget", "Ideal budget" ], [ "maximumBudget", "Max budget" ], [ "selectedLiveDiamond", "Live diamond" ] ], s = t => optionById(t, selectedFormValue(e, t)), d = t => {
        const a = selectedFormValue(e, "metal"), n = selectedFormValue(e, "centerStoneShape"), i = !t.compatibleMetals?.length || t.compatibleMetals.includes(a), o = !t.compatibleDiamondShapes?.length || t.compatibleDiamondShapes.includes(n);
        return i && o;
    }, l = () => {
        i.forEach(t => {
            ringBuilderOptions[t].forEach(a => {
                const n = e.querySelector(`[name="${t}"][value="${a.id}"]`), i = e.querySelector(`[data-option-card="${t}"][data-option-id="${a.id}"]`), o = d(a);
                n && (n.disabled = !o), i?.classList.toggle("is-incompatible", !o), i?.setAttribute("aria-disabled", o ? "false" : "true");
            });
            const a = s(t);
            if (a?.id && !d(a)) {
                const a = ringBuilderOptions[t].find(d), n = a && e.querySelector(`[name="${t}"][value="${a.id}"]`);
                n && (n.checked = !0);
            }
        });
        const a = (() => {
            const t = currentBuilderSelection(e), a = document.getElementById("ring-preview-render"), n = ringPreviewCandidatePaths(t);
            a && (a.innerHTML = ringImagePreview(t, "large", "ring-main-preview-fallback")), 
            e.elements.renderReference && (e.elements.renderReference.value = JSON.stringify({
                selection: t,
                previewCandidates: n
            })), e.elements.priceEstimate && (e.elements.priceEstimate.value = "Personal quote requested");
            const o = i.reduce((e, t) => e + Number(s(t).internalPriceAdjustment || 0), 0);
            e.elements.internalAdjustmentTotal && (e.elements.internalAdjustmentTotal.value = String(o));
            const r = document.getElementById("ring-preview-title");
            return r && (r.textContent = `${s("centerStoneShape").name || "Center"} ${s("settingStyle").name || "Custom"} in ${s("metal").name || "gold"}`), 
            {
                selection: t,
                previewCandidates: n
            };
        })();
        (() => {
            const t = new URLSearchParams;
            o.map(([e]) => e).forEach(a => {
                const n = selectedFormValue(e, a);
                n && t.set(a, n);
            });
            const a = t.toString(), n = "#/start-custom-ring-design" + (a ? `?${a}` : "");
            location.hash !== n && history.replaceState(null, "", `${location.pathname}${location.search}${n}`), 
            e.elements.builderUrl && (e.elements.builderUrl.value = `${siteUrl}/${n}`);
        })();
        const n = r.map(([t, a]) => {
            const n = ringBuilderOptions[t] ? s(t) : null;
            return [ a, n?.name || selectedFormValue(e, t) ];
        }).filter(([, e]) => e);
        t && (t.innerHTML = n.map(([e, t]) => `<div><dt>${htmlSafe(e)}</dt><dd>${htmlSafe(t)}</dd></div>`).join(""));
        const l = o.map(([e, t]) => {
            const a = s(e);
            return `${t}: ${a.name} | id=${a.id} | category=${a.category} | preview=${a.previewImagePath} | internalAdjustment=${a.internalPriceAdjustment}`;
        }), c = [ ...n, [ "Quote status", "Personal quote requested" ], [ "Admin option model", l.join("\n") ], [ "Render reference", JSON.stringify(a) ] ].map(([e, t]) => `${e}: ${t}`).join("\n");
        e.elements.buildSummary && (e.elements.buildSummary.value = c);
    };
    let c = 0;
    const m = t => {
        c = Math.max(0, Math.min(ringBuilderSteps.length - 1, t)), e.querySelectorAll("[data-builder-step]").forEach(e => {
            e.hidden = Number(e.dataset.builderStep) !== c;
        }), e.querySelectorAll("[data-step-jump]").forEach(e => {
            const t = Number(e.dataset.stepJump);
            e.classList.toggle("is-active", t === c), e.classList.toggle("is-complete", t < c);
        });
        const a = e.querySelector("[data-builder-prev]"), n = e.querySelector("[data-builder-next]");
        a && (a.disabled = 0 === c), n && (n.textContent = c === ringBuilderSteps.length - 1 ? "Review Submitted Below" : c === ringBuilderSteps.length - 2 ? "Review Design" : "Continue", 
        n.hidden = c === ringBuilderSteps.length - 1);
    };
    e.querySelector("[data-builder-next]")?.addEventListener("click", () => m(c + 1)), 
    e.querySelector("[data-builder-prev]")?.addEventListener("click", () => m(c - 1)), 
    e.querySelectorAll("[data-step-jump]").forEach(e => {
        e.addEventListener("click", () => m(Number(e.dataset.stepJump)));
    }), e.querySelectorAll('input[name="startPath"]').forEach(e => {
        e.addEventListener("change", () => {
            m("diamond-first" === e.value ? 1 : 3), l();
        });
    }), e.addEventListener("change", l), e.addEventListener("input", l), e.querySelector("[data-save-ring-design]")?.addEventListener("click", () => {
        const t = {
            savedAt: (new Date).toISOString(),
            url: e.elements.builderUrl?.value || location.href,
            summary: e.elements.buildSummary?.value || ""
        };
        localStorage.setItem("donSavedEngagementRingDesign", JSON.stringify(t));
        const a = document.getElementById("ring-builder-save-note");
        a && (a.hidden = !1, a.textContent = "Design saved in this browser. You can return to this device and keep building.");
    }), l(), m(0);
}

function requestTypeToCategory(e) {
    return e.includes("Engagement") ? "Engagement Rings" : e.includes("Tennis Bracelet") ? "Bracelets" : e.includes("Pendant") ? "Pendants / Charms" : e.includes("Chain") ? "Chains" : e.includes("Grillz") ? "Grillz" : e.includes("CAD") ? "Custom Jewelry" : e.includes("Product Inquiry") ? "Product Inquiry" : "Custom Jewelry";
}

function customRequestForm({formId: e, requestType: t = "Request Custom Design Form", productCategory: a = "", productName: n = ""}) {
    const i = a || requestTypeToCategory(t);
    return ` <form class="custom-order-form engagement-build-form" id="${e}" data-request-type="${htmlSafe(t)}" data-product-category="${htmlSafe(i)}" data-product-name="${htmlSafe(n)}"> <label>Full Name<input name="fullName" autocomplete="name" required></label> <label>Email Address<input name="email" type="email" autocomplete="email" required></label> <label>Phone Number<input name="phone" type="tel" autocomplete="tel" required></label> <input type="hidden" name="selectedLiveDiamond"> <input type="hidden" name="selectedLiveDiamondStock"> ${n ? `<label class="form-wide">Product<input name="productName" value="${htmlSafe(n)}" readonly></label>` : ""} <label>Product Category <select name="productCategory"> ${quoteCategories.map(e => `<option ${e === t ? "selected" : ""}>${e}</option>`).join("")} </select> </label> <label>Metal Type <select name="metalType"> ${quoteMetals.map(e => `<option>${e}</option>`).join("")} </select> </label> <label>Diamond Shape<input name="diamondShape" placeholder="Round, oval, emerald, radiant, custom"></label> <label>Stone Type<input name="stoneType" placeholder="Diamond, ruby, sapphire, emerald, gemstone"></label> <label>Carat Weight<input name="caratWeight" placeholder="Example: 1 carat, 2.5 carat, custom"></label> <label>Ring Size<input name="ringSize" placeholder="For rings or grillz notes"></label> <label>Bracelet Size<input name="braceletSize" placeholder="Example: 7 in, 7.5 in"></label> <label>Chain Length<input name="chainLength" placeholder="Example: 18 in, 20 in, 24 in"></label> <label>Diamond Quality Selection <select name="diamondQuality"> ${quoteQualityOptions.map(e => `<option>${e}</option>`).join("")} </select> </label> <label>Budget<input name="budget" placeholder="Example: $1,500 - $5,000"></label> <label>Timeline Needed<input name="timeline" placeholder="Example: 2 weeks, 30 days, event date"></label> <label class="form-wide">Notes / Custom Details<textarea name="notes" rows="6" placeholder="Describe the piece, design details, sizing, stones, inspiration, and any custom CAD direction."></textarea></label> <label class="form-wide">Unique custom design request<textarea name="customDesignRequest" rows="5" placeholder="Use this if the normal options do not cover the design. Add links, sketches, inspiration, engraving, special stones, or exact custom details."></textarea></label> <label class="form-wide">Upload Inspiration Photos<input type="file" name="inspiration" multiple accept="image/*"></label> <button class="button button-gold form-wide" type="submit">Submit Custom Request</button> <p class="form-success" hidden></p> <p class="form-error" hidden></p> </form> `;
}

const customRingSelects = {
    diamondType: [ "Lab-grown diamond", "Natural diamond", "Not sure yet" ],
    diamondShape: [ "Round", "Oval", "Emerald", "Radiant", "Cushion", "Pear", "Marquise", "Princess", "Asscher", "Heart", "Not sure yet" ],
    caratWeight: [ "0.75 ct", "1 ct", "1.5 ct", "2 ct", "2.5 ct", "3 ct", "4 ct+", "Not sure yet" ],
    settingStyle: [ "Solitaire", "Hidden halo", "Halo", "Three-stone", "Pave", "Cathedral", "Vintage-inspired", "Custom" ],
    headStyle: [ "4-prong", "6-prong", "Eagle claw", "Bezel", "Hidden halo basket", "Not sure yet" ],
    bandStyle: [ "Plain", "Pave", "Cathedral", "Split shank", "Twisted", "Floral-inspired", "Three-stone side accents", "Not sure yet" ],
    bandProfile: [ "Thin delicate", "Classic medium", "Wide statement", "Tapered", "Knife edge", "Comfort fit", "Not sure yet" ],
    metalType: [ "14K White Gold", "14K Yellow Gold", "14K Rose Gold", "18K White Gold", "18K Yellow Gold", "Platinum", "Not sure yet" ],
    ringSize: [ "Not sure yet", "4", "4.5", "5", "5.5", "6", "6.5", "7", "7.5", "8", "8.5", "9", "9.5", "10", "Custom / needs sizing" ],
    matchingWeddingBand: [ "No matching band yet", "Yes, design matching wedding band", "Maybe, show me options" ]
};

function selectField(e, t, a, {required: n = !1} = {}) {
    return ` <label>${t} <select name="${e}" ${n ? "required" : ""}> ${a.map(e => `<option>${e}</option>`).join("")} </select> </label> `;
}

function customRingRequestForm(e = "custom-ring-request-form") {
    return ` <form class="custom-order-form engagement-build-form ring-request-form" id="${e}" data-request-type="Custom Engagement Ring Request" data-product-category="Engagement Rings" data-product-name="Custom engagement ring design request"> <input type="hidden" name="productName" value="Custom engagement ring design request"> <input type="hidden" name="selectedLiveDiamond"> <input type="hidden" name="selectedLiveDiamondStock"> <div class="form-wide ring-request-heading"> <p class="eyebrow">Custom engagement ring request</p> <h2>Tell us the ring direction</h2> <p>Pick what you know. Leave the rest as "not sure yet" and The Don Jewelers & Jewelry will help refine the design.</p> </div> <label>Full Name<input name="fullName" autocomplete="name" required></label> <label>Email Address<input name="email" type="email" autocomplete="email" required></label> <label>Phone Number<input name="phone" type="tel" autocomplete="tel" required></label> ${selectField("diamondType", "Diamond Type", customRingSelects.diamondType, {
        required: !0
    })} ${selectField("diamondShape", "Center Diamond Shape", customRingSelects.diamondShape, {
        required: !0
    })} ${selectField("caratWeight", "Diamond Size", customRingSelects.caratWeight)} ${selectField("metalType", "Metal", customRingSelects.metalType, {
        required: !0
    })} ${selectField("settingStyle", "Setting Style", customRingSelects.settingStyle, {
        required: !0
    })} ${selectField("headStyle", "Basket / Head / Prongs", customRingSelects.headStyle)} ${selectField("bandStyle", "Band / Shank Style", customRingSelects.bandStyle, {
        required: !0
    })} ${selectField("bandProfile", "Band Profile", customRingSelects.bandProfile)} ${selectField("ringSize", "Ring Size", customRingSelects.ringSize)} ${selectField("matchingWeddingBand", "Matching Wedding Band", customRingSelects.matchingWeddingBand)} <label>Budget Range<input name="budget" placeholder="Example: $3,000 - $7,000"></label> <label>Timeline Needed<input name="timeline" placeholder="Example: 4-6 weeks, proposal date, not urgent"></label> <label class="form-wide">Design Notes<textarea name="notes" rows="5" placeholder="Example: oval lab diamond, hidden halo, thin yellow gold pave band, low basket, elegant and simple. Add any inspiration links or special details."></textarea></label> <label class="form-wide">Upload Inspiration Photos<input type="file" name="inspiration" multiple accept="image/*"></label> <button class="button button-gold form-wide" type="submit">Submit Engagement Ring Request</button> <p class="form-success" hidden></p> <p class="form-error" hidden></p> </form> `;
}

function customOrders() {
    shell(` <main> ${pageHero("Custom Design", "Message us for a custom design", "Send your name, phone number, email, and a clear description of what you are looking for. We will contact you to discuss the design, budget, timeline, and next steps.")} ${firstCustomOrderCreditSection()} <section class="custom-form-section"> ${customRequestForm({
        formId: "custom-form",
        requestType: "Request Custom Design Form"
    })} </section> ${trustBlockSection()} ${aboutUs()} </main> `), wireRequestForm("custom-form", "Thank you for your submission. Your request has been received and is currently under review. We will contact you regarding pricing, design details, and next steps.");
}

function customRingDesignPage() {
    setSeo("Start Your Custom Engagement Ring Design | The Don Jewelers", "Request a custom diamond engagement ring with The Don Jewelers & Jewelry. Choose diamond shape, diamond size, setting, basket, prongs, metal, band, shank, ring size, budget, and inspiration photos.", {
        path: "start-custom-ring-design",
        image: "engagement-ring-feature-catalog.webp",
        breadcrumbs: [ [ "Engagement Rings", "category/engagement-rings" ], [ "Start Your Custom Ring Design", "start-custom-ring-design" ] ],
        faqs: [ [ "Can I request a custom engagement ring without using the builder?", "Yes. Select the diamond shape, size, setting, basket, metal, band, shank, ring size, and budget, then submit the request for personal follow-up." ], [ "Can I still start with a live diamond?", "Yes. You can browse live diamonds separately and include the stock number or diamond details in your engagement ring request." ], [ "Will I receive a quote immediately?", "The Don Jewelers & Jewelry reviews the engagement ring details personally and follows up with a custom quote, sourcing options, and next steps." ] ]
    }), shell(` <main> ${pageHero("Start Your Custom Ring Design", "Design a diamond engagement ring", "Choose the diamond shape, size, setting, basket, prongs, metal, band, shank, ring size, budget, and inspiration. Your request goes directly to The Don Jewelers & Jewelry for a personal quote.", ` <div class="hero-actions"> <a class="button button-gold" href="#custom-ring-request-form">Start Engagement Ring Request</a> <a class="button button-light" href="${internalLink("select-diamond")}">Start With Live Diamond</a> </div> `)} ${firstCustomOrderCreditSection()} <section class="builder-choice-section"> <div class="builder-choice-grid"> <article class="builder-choice-card"><strong>Diamond</strong><p>Choose lab-grown or natural, shape, size, and any live diamond stock number you already like.</p></article> <article class="builder-choice-card"><strong>Ring design</strong><p>Select setting, basket, prongs, metal, band style, shank profile, ring size, and matching band direction.</p></article> <article class="builder-choice-card"><strong>Quote details</strong><p>Add budget, timeline, notes, and inspiration photos so the quote can match the ring you want.</p></article> </div> </section> <section class="custom-form-section"> ${customRingRequestForm("custom-ring-request-form")} </section> ${trustBlockSection()} ${officialGoogleProfileSection()} </main> `);
    const e = document.querySelector("#custom-ring-request-form textarea[name='notes']");
    e && (e.placeholder = "Example: oval lab diamond, yellow gold hidden halo, thin pave band, low basket, size 6.5, matching wedding band, $4,000-$7,000 budget, needed in 4-6 weeks.");
    let t = null;
    try {
        t = JSON.parse(localStorage.getItem("donEngagementBuilderDiamond") || "null");
    } catch {
        t = null;
    }
    const a = document.getElementById("custom-ring-request-form");
    if (t && a) {
        const n = selectedDiamondSummary(t);
        a.elements.selectedLiveDiamond && (a.elements.selectedLiveDiamond.value = n), a.elements.selectedLiveDiamondStock && (a.elements.selectedLiveDiamondStock.value = t.stockNumber || t.id || ""), 
        e && !e.value && (e.value = `Selected live inventory diamond: ${n}`);
    }
    wireRequestForm("custom-ring-request-form", "Thank you. Your custom ring request was received and sent to The Don Jewelers & Jewelry for personal review.");
}

function ringSizeGuidePage() {
    setSeo("Ring Size Guide | Engagement Ring Sizing | The Don Jewelers", "Use The Don Jewelers ring size guide to plan engagement ring sizing, comfort fit, resizing questions, measuring tips, and final approval before custom ring production.", {
        path: "ring-size-guide",
        image: "engagement-ring-feature-catalog.webp",
        breadcrumbs: [ [ "Guides", "diamond-education" ], [ "Ring Size Guide", "ring-size-guide" ] ]
    }), shell(` <main> ${pageHero("Ring Size Guide", "Measure before you build", "Use this as a planning guide before your final consultation. Exact ring size should be confirmed before CAD approval, casting, setting, or shipment.", ` <div class="hero-actions"> <a class="button button-gold" href="#/start-custom-ring-design">Start Custom Ring Design</a> <a class="button button-light" href="${appointmentUrl}">Book Appointment</a> </div> `)} <section class="guide-table-section"> <div class="section-heading"> <p class="eyebrow">Quick Sizing</p> <h2>Common US ring size reference</h2> </div> <div class="guide-table"> ${[ [ "US 4", "46.8 mm", "Small finger / pinky range" ], [ "US 5", "49.3 mm", "Common smaller engagement size" ], [ "US 6", "51.9 mm", "Common engagement ring range" ], [ "US 7", "54.4 mm", "Common engagement ring range" ], [ "US 8", "57.0 mm", "Larger engagement / smaller men's range" ], [ "US 9", "59.5 mm", "Common men's ring range" ], [ "US 10", "62.1 mm", "Common men's ring range" ], [ "US 11", "64.6 mm", "Larger men's ring range" ] ].map(([e, t, a]) => `<div><strong>${e}</strong><span>${t}</span><p>${a}</p></div>`).join("")} </div> </section> <section class="builder-choice-section"> <div class="builder-choice-grid"> <article class="builder-choice-card"><strong>Best method</strong><p>Have the finger sized professionally, especially for engagement rings, wide bands, eternity bands, and expensive custom settings.</p></article> <article class="builder-choice-card"><strong>Measure at the right time</strong><p>Finger size changes with heat, cold, salt, and time of day. Measure when hands are normal, not swollen or cold.</p></article> <article class="builder-choice-card"><strong>Account for width</strong><p>Wider bands often feel tighter. Thin solitaire bands and wide men's bands may not fit the same at the same size.</p></article> <article class="builder-choice-card"><strong>Confirm before production</strong><p>Custom work should not move to final approval until spelling, stone, metal, and ring size are confirmed.</p></article> </div> </section> ${trustBlockSection()} </main> `);
}

function diamondShapeGuidePage() {
    setSeo("Diamond Shape Guide | Oval Round Emerald Radiant Marquise | The Don Jewelers", "Compare diamond shapes for engagement rings including round, oval, emerald, radiant, marquise, pear, cushion, princess, and Asscher diamonds.", {
        path: "diamond-shape-guide",
        image: "queen-aurelia-oval-marquise-ring-catalog.webp",
        breadcrumbs: [ [ "Guides", "diamond-education" ], [ "Diamond Shape Guide", "diamond-shape-guide" ] ]
    }), shell(` <main> ${pageHero("Diamond Shape Guide", "Choose the shape before the setting", "Shape controls the personality of the ring. Use this guide to narrow the look, then choose from live diamonds or request sourcing.", ' <div class="hero-actions"> <a class="button button-gold" href="#/select-diamond?return=shape-guide">Choose Live Diamond</a> <a class="button button-light" href="#/start-custom-ring-design">Start Custom Ring Design</a> </div> ')} <section class="shape-guide-grid"> ${[ [ "Round", "Maximum classic sparkle; easiest shape for strict cut-grade comparison.", "Best for timeless solitaires, pave bands, and buyers who want the brightest traditional look." ], [ "Oval", "Elongated shape that looks large for its carat weight.", "Best for finger coverage, modern bridal looks, hidden halos, and yellow gold settings." ], [ "Emerald", "Step-cut shape with clean flashes instead of crushed sparkle.", "Best for elegant, quiet luxury settings; clarity should be higher because inclusions show more." ], [ "Radiant", "Brilliant faceting with rectangular or square outline.", "Best for buyers who like emerald shape but want more sparkle." ], [ "Marquise", "Long pointed shape with dramatic finger presence.", "Best for statement rings, vintage influence, and maximum visual size." ], [ "Pear", "Teardrop shape that can face up large and feel romantic.", "Best for solitaire, halo, and east-west custom designs." ], [ "Cushion", "Soft square/rectangular shape with romantic corners.", "Best for vintage, halo, and soft modern settings." ], [ "Princess", "Square brilliant style with sharp corners.", "Best for clean geometric settings and modern solitaire designs." ], [ "Asscher", "Square step-cut with a hall-of-mirrors look.", "Best for Art Deco, vintage, and high-clarity stones." ] ].map(([e, t, a]) => ` <article> <strong>${e}</strong> <p>${t}</p> <span>${a}</span> <a href="#/select-diamond?shape=${encodeURIComponent(e)}&return=shape-guide">Shop ${e} Diamonds</a> </article> `).join("")} </section> ${trustBlockSection()} </main> `);
}

function labNaturalComparisonPage() {
    setSeo("Lab Diamonds vs Natural Diamonds | Engagement Ring Comparison", "Compare lab grown diamonds and natural diamonds by appearance, origin, budget, certification, resale considerations, and engagement ring use.", {
        path: "lab-diamonds-vs-natural-diamonds",
        image: "yellow-gold-oval-pave-engagement-ring-catalog.webp",
        breadcrumbs: [ [ "Guides", "diamond-education" ], [ "Lab Diamonds vs Natural Diamonds", "lab-diamonds-vs-natural-diamonds" ] ]
    }), shell(` <main> ${pageHero("Diamond Comparison", "Lab diamonds vs natural diamonds", "Both can look beautiful in an engagement ring. The right choice depends on budget, origin preference, size goals, certification, and the story you want behind the piece.", ' <div class="hero-actions"> <a class="button button-gold" href="#/select-diamond?type=lab&return=lab-natural-guide">Shop Lab Diamonds</a> <a class="button button-light" href="#/request/contact?intent=natural-diamond-search">Request Natural Diamond Search</a> </div> ')} <section class="comparison-table-section"> <div class="comparison-table"> ${[ [ "Origin", "Grown in a controlled lab environment", "Formed naturally underground" ], [ "Appearance", "Can look identical to natural at comparable quality", "Can look identical to lab at comparable quality" ], [ "Budget", "Usually allows larger size, color, or clarity for the money", "Usually costs more at the same specs" ], [ "Certification", "Often IGI; some GIA options available", "Often GIA or IGI" ], [ "Best For", "Maximum size, modern value, visual impact", "Natural rarity, tradition, origin story" ], [ "Resale", "Typically weaker resale market", "Typically stronger but still not guaranteed" ] ].map(([e, t, a]) => ` <div class="comparison-row"> <strong>${e}</strong> <p><b>Lab:</b> ${t}</p> <p><b>Natural:</b> ${a}</p> </div> `).join("")} </div> </section> ${trustBlockSection()} </main> `);
}

const requestPageTypes = {
    "tennis-bracelet": "Custom Tennis Bracelet Request",
    pendant: "Custom Pendant Request",
    chain: "Custom Chain Request",
    grillz: "Custom Grillz Request",
    cad: "Custom CAD Project Request",
    contact: "General Contact Form",
    product: "Product Inquiry Form",
    design: "Request Custom Design Form",
    ring: "Custom Engagement Ring Request",
    engagement: "Custom Engagement Ring Request",
    appointment: "Appointment Request"
};

function appointmentRequestForm(e = "appointment-request-form") {
    return ` <form class="custom-order-form engagement-build-form ring-request-form" id="${e}" data-request-type="Appointment Request" data-product-category="Appointment" data-product-name="Private jewelry appointment"> <input type="hidden" name="productName" value="Private jewelry appointment"> <div class="form-wide ring-request-heading"> <p class="eyebrow">Private appointment</p> <h2>Book a jewelry consultation</h2> <p>Send your contact information, what you want to discuss, and the best time to reach you.</p> </div> <label>Full Name<input name="fullName" autocomplete="name" required></label> <label>Email Address<input name="email" type="email" autocomplete="email" required></label> <label>Phone Number<input name="phone" type="tel" autocomplete="tel" required></label> <label>Appointment Type <select name="settingStyle" required> <option>Engagement ring consultation</option> <option>Live diamond sourcing</option> <option>Custom jewelry consultation</option> <option>Product or checkout help</option> <option>Repair / sizing question</option> </select> </label> <label>Preferred Day / Time<input name="timeline" placeholder="Example: Tuesday afternoon, Thursday morning"></label> <label>Budget Range<input name="budget" placeholder="Optional: $3,000 - $7,000"></label> <label class="form-wide">Appointment Notes<textarea name="notes" rows="5" placeholder="Tell us what you want to look at or discuss. Add ring style, diamond shape, product names, order questions, or any urgent timing."></textarea></label> <label class="form-wide">Upload Inspiration Photos<input type="file" name="inspiration" multiple accept="image/*"></label> <button class="button button-gold form-wide" type="submit">Submit Appointment Request</button> <p class="form-success" hidden></p> <p class="form-error" hidden></p> </form> `;
}

function quickInquirySection() { return "<section id=\"quick-inquiry\" class=\"seo-section custom-form-section\" aria-labelledby=\"quick-inquiry-title\"><div class=\"section-heading\"><h2 id=\"quick-inquiry-title\">Speak with your private jeweler</h2><p>Ask about engagement rings, certified diamonds or a custom jewelry project. We follow up during business hours.</p></div><form id=\"quick-inquiry-form\" class=\"custom-order-form engagement-build-form\" method=\"post\" action=\"/api/send-request\" data-quick-inquiry><label>Full name<input name=\"fullName\" autocomplete=\"name\" maxlength=\"120\" required></label><label>Email<input name=\"email\" type=\"email\" autocomplete=\"email\" maxlength=\"254\" required></label><label>Phone<input name=\"phone\" type=\"tel\" autocomplete=\"tel\" maxlength=\"40\" required></label><label class=\"form-wide\">Tell us what you are looking for<textarea name=\"notes\" rows=\"3\" maxlength=\"2000\" required></textarea></label><label class=\"form-wide\"><span><input type=\"checkbox\" name=\"contactConsent\" value=\"yes\" required> I agree to be contacted about this inquiry.</span></label><button class=\"button button-gold form-wide\" type=\"submit\" disabled>Send Jewelry Inquiry</button><p class=\"form-success\" role=\"status\" hidden></p><p class=\"form-error\" role=\"alert\" hidden></p><noscript><p>Call <a href=\"tel:+14847612008\">(484) 761-2008</a> or <a href=\"mailto:thedonjewelersandjewelry@gmail.com\">email us</a> to submit your inquiry.</p></noscript></form></section>"; }

function customRequestPage(e, t = new URLSearchParams) {
    if (!e || e === "contact") { setSeo("Contact The Don Jewelers | Private Jewelry Inquiries","Contact The Don Jewelers & Jewelry for certified diamonds, custom jewelry, or an engagement ring consultation.",{path:"request/contact",noindex:true,breadcrumbs:[["Contact","request/contact"]]}); shell(`<main>${pageHero("Contact","Speak with your private jeweler","Send a short inquiry or call (484) 761-2008.")}${quickInquirySection()}</main>`); return; }

    const a = requestPageTypes[e] || "General Contact Form", n = t.get("product") || "", i = t.get("category") || "", o = t.get("intent") || "";
    if ("appointment" === e) return setSeo(`Book Appointment | ${businessName}`, "Book a private jewelry appointment for engagement rings, live diamonds, custom jewelry, product questions, checkout help, and private jeweler consultation.", {
        path: "request/appointment",
        image: defaultSeoImage,
        noindex: !0,
        breadcrumbs: [ [ "Appointment", "request/appointment" ] ]
    }), shell(` <main> ${pageHero("Book Appointment", "Private jewelry appointment", "Send your preferred time and what you want to discuss. Your appointment request is emailed directly to The Don Jewelers & Jewelry.")} <section class="custom-form-section"> ${appointmentRequestForm("appointment-request-form")} </section> ${officialGoogleProfileSection()} </main> `), 
    void wireRequestForm("appointment-request-form", "Thank you. Your appointment request was received and sent to The Don Jewelers & Jewelry.");
    const r = n ? `Request for ${n}${o ? ` (${o.replace(/-/g, " ")})` : ""}.` : "Submit your details and inspiration photos.";
    setSeo(`${a} | ${businessName}`, `${r} Every request is routed to The Don Jewelers & Jewelry for follow-up.`, {
        path: `request/${e || "contact"}`,
        image: defaultSeoImage,
        noindex: !0,
        breadcrumbs: [ [ a, `request/${e || "contact"}` ] ]
    }), shell(` <main> ${pageHero("Custom Quote", a, `${r} Every request is routed to The Don Jewelers & Jewelry for follow-up.`)} <section class="custom-form-section"> ${customRequestForm({
        formId: "request-form",
        requestType: a,
        productCategory: i,
        productName: n
    })} </section> ${officialGoogleProfileSection()} ${aboutUs()} </main> `);
    const s = document.querySelector("#request-form textarea[name='notes']");
    s && n && (s.value = `I am requesting ${o ? o.replace(/-/g, " ") : "information"} for ${n}.`), 
    s && "tennis-builder" === o && t.get("notes") && (s.value = t.get("notes").slice(0, 8e3)), 
    wireRequestForm("request-form", "Thank you for your submission. Your request has been received and is currently under review. We will contact you regarding pricing, design details, and next steps.");
}

function adminDashboard() {
    shell(` <main> ${pageHero("Admin Dashboard", "Customer request notifications", "New quote requests, customer names, categories, and submission dates appear here after customers submit forms.")} <section class="admin-dashboard-section"> <div class="admin-toolbar"> <strong>Website request system</strong> <button class="button button-dark" id="refresh-admin-requests" type="button">Refresh</button> </div> <div id="admin-request-list" class="admin-request-list"> <div class="empty-state">Loading requests...</div> </div> </section> <section class="admin-dashboard-section"> <div class="admin-toolbar"> <strong>Official profile and conversion settings</strong> <button class="button button-dark" id="refresh-site-system-status" type="button">Check Status</button> </div> <div class="admin-request-list"> <article class="admin-request-card"> <div> <p class="eyebrow">Google Business Profile</p> <h2>One official profile link</h2> <p class="lede">${googleBusinessProfileUrl}</p> </div> <div class="builder-actions"> <a class="button button-gold" href="${googleBusinessProfileUrl}" target="_blank" rel="noopener noreferrer">Find us on Google</a> <a class="button button-light" href="${googleReviewUrl}" target="_blank" rel="noopener noreferrer">Open Reviews</a> <a class="button button-dark" href="/api/merchant-feed" target="_blank" rel="noopener noreferrer">Merchant Feed</a> </div> </article> </div> <div id="site-system-status" class="admin-request-list"> <div class="empty-state">Checking email, checkout, database, and sync readiness...</div> </div> </section> <section class="admin-dashboard-section"> <div class="admin-toolbar"> <strong>Lead Recovery</strong> <div class="builder-actions"> <button class="button button-dark" id="refresh-lead-recovery" type="button">Refresh Leads</button> </div> </div> <label class="admin-secret-field">Admin recovery key <input id="admin-lead-key" type="password" autocomplete="current-password" placeholder="Enter ADMIN_SYNC_SECRET or CRON_SECRET"> </label> <div id="admin-lead-recovery-list" class="admin-request-list"> <div class="empty-state">Enter admin key, then refresh lead recovery.</div> </div> </section> <section class="admin-dashboard-section"> <div class="admin-toolbar"> <strong>SEO & Analytics</strong> <button class="button button-dark" id="refresh-seo-dashboard" type="button">Refresh SEO Status</button> </div> <div id="admin-seo-dashboard" class="admin-request-list"> <div class="empty-state">Enter the admin recovery key to load secure SEO and conversion status.</div> </div> </section> <section class="admin-dashboard-section"> <div class="admin-toolbar"> <strong>Diamond API readiness</strong> <button class="button button-dark" id="refresh-diamond-api-status" type="button">Check Diamond API</button> </div> <div id="diamond-api-status" class="admin-request-list"> <div class="empty-state">Checking diamond API status...</div> </div> </section> <section class="admin-dashboard-section"> <div class="admin-toolbar"> <strong>Saved jewelry database sync</strong> <button class="button button-gold" id="run-jewelry-sync" type="button">Refresh API Products Now</button> </div> <label class="admin-secret-field">Admin sync key <input id="admin-sync-key" type="password" autocomplete="current-password" placeholder="Enter the configured admin sync key"> </label> <div id="jewelry-sync-status" class="admin-request-list"> <div class="empty-state">Loading latest sync status...</div> </div> </section> <section class="admin-dashboard-section"> <div class="admin-toolbar"> <strong>Product photo import drafts</strong> <div class="builder-actions"> <button class="button button-gold" id="scan-product-photos" type="button">Scan Product Photos</button> <button class="button button-dark" id="refresh-product-drafts" type="button">Refresh Drafts</button> </div> </div> <p class="lede admin-helper">Add product photos to the project root, then scan. Drafts stay private until approved.</p> <div id="admin-product-drafts" class="admin-product-grid"> <div class="empty-state">Loading product drafts...</div> </div> </section> <section class="admin-dashboard-section"> <div class="admin-toolbar"> <strong>Approved imported products</strong> <button class="button button-dark" id="refresh-approved-products" type="button">Refresh Products</button> </div> <div id="admin-approved-products" class="admin-product-grid"> <div class="empty-state">Loading approved products...</div> </div> </section> ${aboutUs()} </main> `);
    const e = e => String(e || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;"), t = (t, a, n) => ` <article class="admin-product-card" data-id="${t.id}"> <img src="${productImageSrc(t)}" alt="${t.alt || t.name}"> <div class="admin-product-fields"> <label>Product title<input data-field="name" value="${e(t.name)}"></label> <label>Category<select data-field="category">${importCategories.map(e => `<option ${e === t.category ? "selected" : ""}>${e}</option>`).join("")}</select></label> <label>Short luxury description<textarea data-field="shortDescription" rows="3">${e(t.shortDescription)}</textarea></label> <label>Specs / options<textarea data-field="specs" rows="4">${e(t.specs)}</textarea></label> <label>Tags<input data-field="tags" value="${e((t.tags || []).join(", "))}"></label> <label>Price table or Request Pricing<input data-field="priceLabel" value="${e(t.priceLabel || "Request Pricing")}"></label> <div class="builder-actions"> <button class="button button-gold" type="button" data-action="${a}">${n}</button> <button class="button button-light" type="button" data-action="${"approve" === a ? "delete-draft" : "delete-product"}">Delete</button> </div> </div> </article> `, a = async () => {
        const e = document.getElementById("admin-request-list"), t = JSON.parse(localStorage.getItem("donPendingCustomRequests") || "[]");
        e.innerHTML = t.length ? t.map(e => ` <article class="admin-request-card"> <div> <p class="eyebrow">New request alert</p> <h2>${e.customer.fullName || "Unknown customer"}</h2> <p class="lede">${e.jewelry.productCategory || e.jewelry.requestType}</p> </div> <dl class="summary-list"> <div><dt>Date submitted</dt><dd>${new Date(e.createdAt).toLocaleString()}</dd></div> <div><dt>Email</dt><dd>${e.customer.email}</dd></div> <div><dt>Phone</dt><dd>${e.customer.phone}</dd></div> <div><dt>Budget</dt><dd>${e.jewelry.budget || "Not provided"}</dd></div> <div><dt>Status</dt><dd>Saved in browser preview</dd></div> </dl> <p class="quote-note">${e.jewelry.notes || "No notes provided."}</p> </article> `).join("") : '<div class="empty-state">No customer requests saved yet.</div>';
    }, n = async () => {
        const e = document.getElementById("site-system-status");
        if (e) {
            e.innerHTML = '<div class="empty-state">Checking live system status...</div>';
            try {
                const t = await fetchWithTimeout("/api/system-status", {}, 15e3), a = await t.json();
                if (!t.ok || !a.ok) throw new Error(a.message || "Could not load system status.");
                const n = [ [ "Resend email", a.resendConfigured ? "Configured" : "Missing RESEND_API_KEY" ], [ "Business inbox", a.resendBusinessEmail || contactEmail ], [ "Checkout API", a.stripeConfigured ? "Dynamic Stripe Checkout configured" : "Payment link fallback active" ], [ "Stripe webhook", a.stripeWebhookConfigured ? "Configured" : "Not configured" ], [ "Lead recovery database", a.leadRecoveryConfigured ? "Configured" : "Not configured" ], [ "Admin recovery key", a.adminSyncConfigured || a.cronConfigured ? "Configured" : "Not configured" ], [ "Live diamond API", a.lgdConfigured ? "Configured" : "Not configured" ] ];
                e.innerHTML = ` <article class="admin-request-card"> <div> <p class="eyebrow">Production readiness</p> <h2>${a.resendConfigured ? "Email is active" : "Email needs attention"}</h2> <p class="lede">Checkout currently uses ${a.stripeConfigured ? "dynamic Stripe Checkout" : "the Stripe payment-link fallback"}.</p> </div> <dl class="summary-list"> ${n.map(([e, t]) => `<div><dt>${htmlSafe(e)}</dt><dd>${htmlSafe(t)}</dd></div>`).join("")} </dl> </article> `;
            } catch (t) {
                e.innerHTML = `<div class="empty-state">${htmlSafe(t.message || "Could not load system status.")}</div>`;
            }
        }
    }, i = () => {
        const e = document.getElementById("admin-lead-key"), t = e?.value.trim() || sessionStorage.getItem("donAdminLeadKey") || "";
        return t && sessionStorage.setItem("donAdminLeadKey", t), t;
    }, o = async () => {
        const e = document.getElementById("admin-lead-recovery-list"), t = i();
        if (t) {
            e.innerHTML = '<div class="empty-state">Loading saved leads...</div>';
            try {
                const a = await fetchWithTimeout("/api/admin/lead-recovery?limit=75", {
                    headers: {
                        "x-admin-key": t
                    }
                }, 2e4), n = await a.json();
                if (!a.ok || !n.ok) throw new Error(n.message || "Could not load lead recovery.");
                e.innerHTML = n.leads.length ? n.leads.map(e => ` <article class="admin-request-card" data-lead-id="${htmlSafe(e.publicId)}"> <div> <p class="eyebrow">${htmlSafe(e.type || "Website Lead")}</p> <h2>${htmlSafe(e.customer?.fullName || e.customer?.name || "Unknown customer")}</h2> <p class="lede">${htmlSafe(e.source || e.jewelry?.productCategory || "Website submission")}</p> </div> <dl class="summary-list"> <div><dt>Submitted</dt><dd>${new Date(e.createdAt).toLocaleString()}</dd></div> <div><dt>Email</dt><dd>${htmlSafe(e.customer?.email || "Not provided")}</dd></div> <div><dt>Phone</dt><dd>${htmlSafe(e.customer?.phone || "Not provided")}</dd></div> <div><dt>Business email</dt><dd>${htmlSafe(e.businessEmailStatus)}</dd></div> <div><dt>Customer email</dt><dd>${htmlSafe(e.customerEmailStatus)}</dd></div> <div><dt>Status</dt><dd>${htmlSafe(e.status)}</dd></div> <div><dt>Stripe</dt><dd>${htmlSafe(e.stripeStatus || e.checkout?.status || "N/A")}</dd></div> </dl> ${e.lastError ? `<p class="form-error">${htmlSafe(e.lastError)}</p>` : ""} <p class="quote-note">${htmlSafe(e.jewelry?.notes || e.jewelry?.productName || "No notes provided.")}</p> <div class="builder-actions"> <button class="button button-gold" type="button" data-retry-lead="${htmlSafe(e.publicId)}">Retry Email</button> </div> </article> `).join("") : '<div class="empty-state">No saved leads found.</div>';
            } catch (t) {
                e.innerHTML = `<div class="empty-state">${htmlSafe(t.message || "Could not load lead recovery.")}</div>`;
            }
        } else e.innerHTML = '<div class="empty-state">Enter the admin recovery key to view saved leads and retry failed emails.</div>';
    }, r = e => {
        const t = {
            id: e.dataset.id
        };
        return e.querySelectorAll("[data-field]").forEach(e => {
            t[e.dataset.field] = e.value;
        }), t.tags = String(t.tags || "").split(",").map(e => e.trim()).filter(Boolean), 
        t.price = "Request Pricing" === t.priceLabel ? "Request Pricing" : Number(String(t.priceLabel).replace(/[^\d]/g, "")), 
        t;
    }, s = async () => {
        const e = document.getElementById("admin-product-drafts"), a = JSON.parse(localStorage.getItem("donProductDrafts") || "[]");
        e.innerHTML = a.length ? a.map(e => t(e, "approve", "Approve Product")).join("") : '<div class="empty-state">No product drafts are currently saved in this browser.</div>';
    }, d = async () => {
        const e = document.getElementById("admin-approved-products"), a = JSON.parse(localStorage.getItem("donApprovedProducts") || "[]");
        e.innerHTML = a.length ? a.map(e => t(e, "save-product", "Approved")).join("") : '<div class="empty-state">No approved imported products are currently saved in this browser.</div>';
    }, l = async () => {
        document.getElementById("diamond-api-status").innerHTML = ` <article class="admin-request-card"> <div> <p class="eyebrow">Website Status</p> <h2>Inventory display ready</h2> <p class="lede">The website is ready for production data and policy-supported checkout review.</p> </div> <dl class="summary-list"> <div><dt>Status</dt><dd>Visual preview active</dd></div> <div><dt>Products</dt><dd>${allProducts().length}</dd></div> <div><dt>Diamond records</dt><dd>${liveDiamondInventory.length}</dd></div> </dl> <p class="quote-note">Confirm live inventory and payment processor settings before going live.</p> </article> `;
    }, c = async () => {
        const e = document.getElementById("jewelry-sync-status");
        try {
            const t = await fetchWithTimeout("/api/admin/jewelry-sync"), a = await t.json(), n = a.latest;
            e.innerHTML = n ? ` <article class="admin-request-card"> <div><p class="eyebrow">Latest supplier jewelry sync</p><h2>${htmlSafe(n.status)}</h2></div> <dl class="summary-list"> <div><dt>Last sync</dt><dd>${new Date(n.completed_at || n.started_at).toLocaleString()}</dd></div> <div><dt>Added</dt><dd>${n.added_count}</dd></div> <div><dt>Updated</dt><dd>${n.updated_count}</dd></div> <div><dt>Hidden / unavailable</dt><dd>${n.hidden_count}</dd></div> <div><dt>Failed</dt><dd>${n.failed_count}</dd></div> </dl> ${(n.errors || []).length ? `<pre class="admin-sync-errors">${htmlSafe(JSON.stringify(n.errors, null, 2))}</pre>` : '<p class="quote-note">No sync errors recorded.</p>'} </article> ` : `<div class="empty-state">${!1 === a.configured ? "DATABASE_URL must be configured before the first sync." : "No jewelry sync has run yet."}</div>`;
        } catch (t) {
            e.innerHTML = `<div class="empty-state">${htmlSafe(t.message || "Could not load sync status.")}</div>`;
        }
    };
    document.getElementById("refresh-admin-requests").addEventListener("click", a), 
    document.getElementById("refresh-site-system-status").addEventListener("click", n), 
    document.getElementById("refresh-lead-recovery").addEventListener("click", o), document.getElementById("refresh-seo-dashboard").addEventListener("click", async () => {
        const e = document.getElementById("admin-seo-dashboard"), t = i();
        if (t) {
            e.innerHTML = '<div class="empty-state">Loading secure SEO status...</div>';
            try {
                const a = await fetchWithTimeout("/api/admin/seo-dashboard", {
                    headers: {
                        "x-admin-key": t
                    }
                }, 2e4), n = await a.json();
                if (!a.ok || !n.ok) throw new Error(n.message || "Could not load SEO status.");
                const i = n.integrations || {}, o = n.conversions || {}, r = n.googleData || {}, s = r.analytics || {}, d = r.searchConsole || {}, l = (e, t) => t ? `${((e - t) / t * 100).toFixed(1)}%` : "No prior baseline";
                e.innerHTML = ` <article class="admin-request-card"> <div><p class="eyebrow">Tracking readiness</p><h2>${i.ga4Configured ? "GA4 configured" : "GA4 setup required"}</h2><p class="lede">${htmlSafe(n.googleDataMessage)}</p></div> <dl class="summary-list"> <div><dt>Search Console verification</dt><dd>${i.searchConsoleVerificationConfigured ? "Configured" : "Use existing verification or add env token"}</dd></div> <div><dt>Google reporting APIs</dt><dd>${i.analyticsApiConfigured || i.searchConsoleApiConfigured ? "Connected" : "Not connected"}</dd></div> <div><dt>Lead records sampled</dt><dd>${Number(o.availableLeadSample || 0)}</dd></div> <div><dt>Quote/custom requests</dt><dd>${Number(o.quoteSubmissions || 0)}</dd></div> <div><dt>Appointment requests</dt><dd>${Number(o.appointmentRequests || 0)}</dd></div> <div><dt>Checkout starts</dt><dd>${Number(o.checkoutStarts || 0)}</dd></div> <div><dt>Completed purchases</dt><dd>${Number(o.purchases || 0)}</dd></div> <div><dt>Organic search clicks (28 days)</dt><dd>${void 0 === d.clicks ? "API not connected" : Number(d.clicks)}</dd></div> <div><dt>Search impressions (28 days)</dt><dd>${void 0 === d.impressions ? "API not connected" : Number(d.impressions)}</dd></div> <div><dt>Average search position</dt><dd>${void 0 === d.position ? "API not connected" : Number(d.position).toFixed(1)}</dd></div> <div><dt>GA4 sessions (28 days)</dt><dd>${s.current ? Number(s.current.sessions || 0) : "API not connected"}</dd></div> <div><dt>Session change vs prior 28 days</dt><dd>${s.current ? l(Number(s.current.sessions || 0), Number(s.previous?.sessions || 0)) : "API not connected"}</dd></div> <div><dt>GA4 key events (28 days)</dt><dd>${s.current ? Number(s.current.keyEvents || 0) : "API not connected"}</dd></div> </dl> ${Array.isArray(d.topQueries) && d.topQueries.length ? `<div class="admin-query-list"><strong>Top Search Queries</strong>${d.topQueries.map(e => `<p>${htmlSafe(e.key)}: ${Number(e.clicks)} clicks, ${Number(e.impressions)} impressions, position ${Number(e.position).toFixed(1)}</p>`).join("")}</div>` : ""} <div class="builder-actions"><a class="button button-light" href="${n.sitemapUrl}" target="_blank" rel="noopener">Open Sitemap</a><a class="button button-light" href="${n.robotsUrl}" target="_blank" rel="noopener">Open Robots</a></div> </article>`;
            } catch (t) {
                e.innerHTML = `<div class="empty-state">${htmlSafe(t.message || "Could not load SEO status.")}</div>`;
            }
        } else e.innerHTML = '<div class="empty-state">Enter the admin recovery key above, then refresh SEO status.</div>';
    }), document.getElementById("admin-lead-recovery-list").addEventListener("click", async e => {
        const t = e.target.closest("[data-retry-lead]");
        if (!t) return;
        const a = i();
        if (a) {
            t.disabled = !0, t.textContent = "Retrying...";
            try {
                const e = await fetchWithTimeout("/api/admin/lead-recovery", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "x-admin-key": a
                    },
                    body: JSON.stringify({
                        leadId: t.dataset.retryLead
                    })
                }, 3e4), n = await e.json();
                if (!e.ok || !n.ok) throw new Error(n.message || "Retry failed.");
                await o();
            } catch (e) {
                window.alert(e.message || "Retry failed.");
            } finally {
                t.disabled = !1, t.textContent = "Retry Email";
            }
        } else window.alert("Enter the admin recovery key first.");
    }), document.getElementById("refresh-diamond-api-status").addEventListener("click", l), 
    document.getElementById("run-jewelry-sync").addEventListener("click", async e => {
        const t = e.currentTarget, a = document.getElementById("admin-sync-key").value.trim() || sessionStorage.getItem("donAdminSyncKey") || "";
        if (a) {
            sessionStorage.setItem("donAdminSyncKey", a), t.disabled = !0, t.textContent = "Syncing all API jewelry...";
            try {
                const e = await fetchWithTimeout("/api/admin/jewelry-sync", {
                    method: "POST",
                    headers: {
                        "x-admin-key": a
                    }
                }, 12e4), t = await e.json();
                if (!e.ok || !t.ok) throw new Error(t.message || t.error || "Sync failed.");
                await c();
            } catch (e) {
                window.alert(e.message || "Jewelry sync failed.");
            } finally {
                t.disabled = !1, t.textContent = "Refresh API Products Now";
            }
        } else window.alert("Enter the admin sync key first.");
    }), document.getElementById("refresh-product-drafts").addEventListener("click", s), 
    document.getElementById("refresh-approved-products").addEventListener("click", d), 
    document.getElementById("scan-product-photos").addEventListener("click", async () => {
        await s();
    }), document.getElementById("admin-product-drafts").addEventListener("click", async e => {
        const t = e.target.closest("[data-action]");
        if (!t) return;
        const a = t.closest(".admin-product-card");
        if ("approve" === t.dataset.action) {
            const e = JSON.parse(localStorage.getItem("donProductDrafts") || "[]"), t = JSON.parse(localStorage.getItem("donApprovedProducts") || "[]");
            localStorage.setItem("donProductDrafts", JSON.stringify(e.filter(e => e.id !== a.dataset.id))), 
            localStorage.setItem("donApprovedProducts", JSON.stringify([ r(a), ...t ])), await loadApprovedProducts(), 
            await s(), await d();
        }
        if ("delete-draft" === t.dataset.action) {
            const e = JSON.parse(localStorage.getItem("donProductDrafts") || "[]");
            localStorage.setItem("donProductDrafts", JSON.stringify(e.filter(e => e.id !== a.dataset.id))), 
            await s();
        }
    }), document.getElementById("admin-approved-products").addEventListener("click", async e => {
        const t = e.target.closest("[data-action]");
        if (!t) return;
        const a = t.closest(".admin-product-card");
        if ("delete-product" === t.dataset.action) {
            const e = JSON.parse(localStorage.getItem("donApprovedProducts") || "[]");
            localStorage.setItem("donApprovedProducts", JSON.stringify(e.filter(e => e.id !== a.dataset.id))), 
            await loadApprovedProducts(), await d();
        }
    }), a(), n(), o(), l(), c(), s(), d();
}

function cartPage() {
    trackEvent('view_cart',{currency:'USD',value:cartTotal(),items:commerceItems(cart)});
    setSeo(`Cart | ${businessName}`, "Review saved jewelry selections before checkout or requesting support.", {
        path: "cart",
        noindex: !0
    });
    const e = cartTotal(), t = payableCartItems(), a = cartTotal(t);
    shell(` <main> ${pageHero("Cart", "Your saved custom jewelry")} <section class="cart-layout"> <div class="cart-list"> ${cart.length ? cart.map((e, t) => ` <article class="cart-item"> <img src="${cartImageSrc(e)}" alt=""> <div><h3>${e.name}</h3><p class="muted">${Object.entries(e.selections).map(([e, t]) => `${e}: ${t}`).join(" | ")}</p></div> <strong>${e.pricingNote || money.format(numericPrice(e.price) * Math.max(1, Number(e.quantity || 1)))}</strong> <div class="quantity-controls" aria-label="Quantity controls"> <button class="icon-button" type="button" data-quantity="${t}" data-step="-1">-</button> <span>Qty ${Math.max(1, Number(e.quantity || 1))}</span> <button class="icon-button" type="button" data-quantity="${t}" data-step="1">+</button> </div> <button class="icon-button" type="button" data-remove="${t}">Remove</button> </article>`).join("") : '<div class="empty-state">Your cart is empty. Start with a custom jewelry piece.</div>'} </div> <aside class="summary-panel"> <p class="eyebrow">Cart Summary</p> <div class="price-row"><span>Total</span><strong>${money.format(e)}</strong></div> ${t.length ? stripePayButton(a) : ""} <a class="button button-gold" href="${cart.length ? "#/checkout" : "#/products"}">${cart.length ? "Checkout" : "Shop Now"}</a> </aside> </section> ${aboutUs()} </main> `), 
    document.querySelectorAll("[data-remove]").forEach(e => {
        e.addEventListener("click", () => {
            cart.splice(Number(e.dataset.remove), 1), localStorage.setItem("donCart", JSON.stringify(cart)), 
            cartPage();
        });
    }), document.querySelectorAll("[data-quantity]").forEach(e => {
        e.addEventListener("click", () => {
            const t = Number(e.dataset.quantity), a = Number(e.dataset.step);
            cart[t].quantity = Math.max(1, Number(cart[t].quantity || 1) + a), localStorage.setItem("donCart", JSON.stringify(cart)), 
            cartPage();
        });
    });
}

function checkout() {
    setSeo(`Checkout | ${businessName}`, "Submit saved jewelry details or continue to secure Stripe checkout.", {
        path: "checkout",
        noindex: !0
    });
    const e = cartTotal(), t = payableCartItems(), a = cartTotal(t), n = cart.length ? cart.map(e => `${e.name} - ${e.pricingNote || money.format(e.price)} - ${Object.entries(e.selections || {}).map(([e, t]) => `${e}: ${t}`).join(" | ")}`).join("\n") : "No saved cart items. Customer is requesting checkout/contact support.";
    shell(` <main> ${pageHero("Checkout", "Submit your jewelry inquiry", "Send your saved items and contact details so The Don Jewelers & Jewelry can confirm pricing, availability, deposit, and next steps.")} <section class="cart-layout"> <div class="cart-list"> ${cart.length ? cart.map(e => ` <article class="cart-item"> <img src="${cartImageSrc(e)}" alt=""> <div><h3>${e.name}</h3><p class="muted">${Object.entries(e.selections || {}).map(([e, t]) => `${e}: ${t}`).join(" | ")}</p></div> <strong>${e.pricingNote || money.format(e.price)}</strong> </article> `).join("") : '<div class="empty-state">No saved items yet. Submit the form below for direct checkout and quote support.</div>'} </div> <aside class="summary-panel"> <p class="eyebrow">Checkout Summary</p> <div class="price-row"><span>Estimated total</span><strong>${cart.length ? money.format(e) : "Request Pricing"}</strong></div> ${t.length ? stripePayButton(a) : ""} <p class="quote-note">Final pricing is confirmed after review of metal, stone availability, sizing, and custom details.</p> <div class="checkout-policy-support"> <strong>Before payment or deposit</strong> <p>Review the policies below for returns, custom orders, shipping, payments, financing, warranty, privacy, and terms.</p> ${policyLinksHtml()} </div> </aside> </section> <section class="custom-form-section"> ${customRequestForm({
        formId: "checkout-form",
        requestType: "Product Inquiry Form",
        productCategory: "Checkout / Cart Inquiry",
        productName: "Website checkout inquiry"
    })} </section> ${aboutUs()} </main> `);
    const i = document.getElementById("checkout-form");
    if (i) {
        i.dataset.cartSummary = n;
        const e = i.elements.notes;
        e && cart.length && (e.value = `I would like to move forward with these saved items:\n${n}`);
    }
    wireRequestForm("checkout-form", "Thank you for your checkout inquiry. Your request has been received and is currently under review. We will contact you regarding pricing, payment, and next steps.");
}

const purchaseTrackingInFlight = new Set, purchaseTrackingQueued = new Set;

async function verifyAndTrackPurchase() {
    if (!analyticsEnabled || "1" === navigator.doNotTrack || !0 === navigator.globalPrivacyControl) return;
    const e = new URLSearchParams(location.hash.split("?")[1] || "").get("session_id");
    if (!e) return;
    const t = `donGa4Purchase:${e}`;
    if (!purchaseTrackingInFlight.has(e) && !purchaseTrackingQueued.has(e)) {
        try {
            if (sessionStorage.getItem(t)) return;
        } catch {}
        purchaseTrackingInFlight.add(e);
        try {
            const a = await fetchWithTimeout(`/api/checkout-session-status?session_id=${encodeURIComponent(e)}`, {
                headers: {
                    Accept: "application/json"
                }
            }, 1e4), n = await a.json();
            if (!a.ok || !n.paid) return;
            if (trackEvent("purchase", {
                transaction_id: n.transactionId,
                value: Number(n.value || 0),
                tax: Number(n.tax || 0),
                shipping: Number(n.shipping || 0),
                currency: String(n.currency || "USD").toUpperCase(),
                coupon: n.coupon || "",
                items: commerceItems(n.items)
            })) {
                purchaseTrackingQueued.add(e);
                try {
                    sessionStorage.setItem(t, (new Date).toISOString());
                } catch {}
            }
        } catch (e) {
            console.warn("Purchase analytics verification failed", {
                message: e?.message || String(e)
            });
        } finally {
            purchaseTrackingInFlight.delete(e);
        }
    }
}

function paymentStatusPage(e) {
    const t = "success" === e;
    setSeo(`${t ? "Payment Status" : "Checkout Canceled"} | ${businessName}`, "Private checkout status for The Don Jewelers & Jewelry.", {
        path: t ? "checkout-success" : "checkout-cancel",
        noindex: !0
    }), shell(` <main> ${pageHero(t ? "Payment Status" : "Checkout Canceled", t ? "Checking your payment" : "Your checkout was not completed", t ? "Returning from checkout does not confirm payment. Your order is confirmed only after Stripe verifies payment completion. Contact us if you need help with the status." : "Checkout was canceled. If you already submitted a payment, contact us to verify its status before trying again. Your saved cart is still available.", ' <div class="hero-actions"> <a class="button button-gold" href="#/cart">Return to Cart</a> <a class="button button-dark" href="#/checkout">Checkout Details</a> <a class="button button-light" href="#/request/contact?intent=order-payment-support">Email Support</a> </div> ')} ${aboutUs()} </main> `), 
    t && verifyAndTrackPurchase();
}

const policyPages = {
    "refund-return-policy": {
        title: "Refund & Return Policy",
        seo: "Refund and return policy for The Don Jewelers & Jewelry ready-made jewelry, custom jewelry, diamonds, watches, deposits, and approved returns.",
        intro: "This policy is designed to be clear for customers and protective of custom jewelry work. Please contact us before sending any item back.",
        sections: [ [ "Ready-Made Jewelry", "Ready-made, non-custom jewelry may be eligible for an approved return when it is unworn, undamaged, unaltered, and returned with its original packaging and documentation. Contact The Don Jewelers & Jewelry within 7 calendar days of delivery for authorization. Eligibility is confirmed in writing before anything is shipped back." ], [ "Custom and Final Sale Items", "Custom jewelry, made-to-order items, resized items, engraved items, special orders, loose diamonds, watches, and any item identified as final sale are not returnable or exchangeable unless The Don Jewelers & Jewelry explicitly agrees otherwise in writing or a remedy is required by law." ], [ "Damage, Incorrect Items, and Workmanship", "Report a damaged shipment, incorrect item, or suspected workmanship issue promptly and no later than 48 hours after delivery when reasonably possible. Include the order number, packaging photos, and clear item photos. After inspection, an approved remedy may be repair, replacement, store credit, or refund, depending on the issue and applicable law." ], [ "Deposits", "Deposits may be non-refundable once sourcing, CAD design, production, consultation work, or other custom work has started. Deposits may be applied toward the approved order according to the order agreement." ], [ "Refund Method and Timing", "Approved refunds are issued back to the original payment method only. Refund processing may take 5 to 10 business days after approval, and additional timing may depend on the card issuer or payment processor." ], [ "Non-Refundable Fees", "Shipping fees, rush fees, CAD fees, appraisal fees, sizing fees, and financing fees are non-refundable unless otherwise required by applicable law." ], [ "Return Approval Required", "Customers must contact us before sending anything back. Returns without approval may be refused, returned to sender, or delayed. Chargebacks made without contacting us first may delay resolution because we need order records, photos, and communication history to review the issue." ] ]
    },
    "payment-policy": {
        title: "Payment Policy",
        seo: "Payment policy for The Don Jewelers & Jewelry including deposits, cleared payments, fraud prevention, custom balances, and processor verification.",
        intro: "Payments are handled carefully because fine jewelry and custom work involve high-value materials, private sourcing, and fraud-prevention review.",
        sections: [ [ "Accepted Payments", "We accept major credit and debit cards and approved payment processors. Available payment methods may depend on order type, location, payment amount, and processor approval." ], [ "Payment Before Release", "Full payment is required before shipping, pickup, delivery, or release of any jewelry. Custom orders may require a deposit before work begins, and the remaining balance must be paid before delivery or pickup." ], [ "Cleared Payments", "Orders are not confirmed until payment clears. Payment verification may be required for high-value jewelry, custom work, diamonds, watches, or suspicious transactions." ], [ "Billing Verification", "Billing and shipping information must match when required by the payment processor, fraud tools, or our internal review. Fraud prevention checks may delay processing." ], [ "Order Review", "The Don Jewelers & Jewelry reserves the right to cancel suspicious, unverifiable, high-risk, abusive, or policy-violating orders. If an order is canceled, eligible payments will be handled through the original payment method." ] ]
    },
    "shipping-policy": {
        title: "Shipping Policy",
        seo: "Shipping policy for insured jewelry shipments, signature delivery, processing timelines, carrier delays, and delivery issue reporting.",
        intro: `The Don Jewelers & Jewelry serves ${serviceArea}. Shipping timing depends on the item, payment status, and production status.`,
        sections: [ [ "Insured and Tracked Shipping", "Every shipment is insured and includes tracking. Adult signature or direct signature may be required for high-value jewelry, diamonds, watches, and custom pieces." ], [ "When Custom Orders Ship", "Custom and made-to-order pieces ship only after production is complete, final quality control is passed, the delivery information is verified, and the remaining balance has cleared." ], [ "Delivery Service Options", "Customers may choose ground, two-day, expedited, or overnight shipping when the destination and carrier permit it. Available services, estimated delivery timing, and the shipping price are confirmed before shipment. Rush shipping changes transit time only and does not shorten production unless a separate rush-production agreement is approved." ], [ "Carrier Delays", "We are not responsible for delays caused by shipping carriers, weather, incorrect addresses, security holds, customs processes when applicable, or missed delivery attempts." ], [ "Address Accuracy", "Customers are responsible for providing a complete and accurate shipping address. Address changes may require identity or payment verification before shipment." ], [ "Delivery Inspection", "Customers must inspect the package upon delivery. Any shipping issue, damaged package, missing package, or delivery concern must be reported immediately so we can review the shipment and insurance process." ] ]
    },
    "custom-order-policy": {
        title: "Custom Order Policy",
        seo: "Custom order policy for The Don Jewelers & Jewelry CAD approvals, design changes, production timelines, final sale terms, and client responsibilities.",
        intro: "Custom orders are created specifically for the client and require careful approval before production.",
        sections: [ [ "Made for the Client", "Custom orders are made specifically for the client. They may include engagement rings, diamond jewelry, pendants, bracelets, earrings, watches, nameplates, grillz, or other private jeweler projects." ], [ "CAD and Design Approval", "CAD or design approval is required before production when applicable. Once the client approves CAD, design direction, stone details, spelling, sizing, or layout, changes may cost extra and may extend the timeline." ], [ "Timeline", "Production timeline is usually 7 to 21 business days depending on complexity. Delays may happen due to diamond sourcing, casting, setting, polishing, certification, shipping, holidays, vendor schedules, or requested changes." ], [ "Final Sale", "Custom orders are final sale once production starts, except for a verified workmanship issue. Deposits may be non-refundable once design, sourcing, or production work has started." ], [ "Client Responsibility", "The client is responsible for confirming spelling, ring size, metal color, stone size, stone type, design details, and delivery information before approval. The Don Jewelers & Jewelry is not responsible for errors approved by the client." ] ]
    },
    "warranty-policy": {
        title: "Warranty Policy",
        seo: "Warranty policy for The Don Jewelers & Jewelry manufacturing defects, jewelry care, excluded damage, inspections, and paid repairs.",
        intro: "Fine jewelry should be worn and cared for responsibly. Our warranty is limited to manufacturing defects only.",
        sections: [ [ "Covered Issues", "Warranty coverage applies to verified manufacturing defects only. Warranty review may require photos, inspection, order records, and reasonable time to evaluate the piece." ], [ "Not Covered", "Warranty does not cover normal wear, accidental damage, missing stones from impact, bent prongs, broken chains, resizing by another jeweler, unauthorized repairs, loss, theft, misuse, neglect, or damage from improper wear." ], [ "Jewelry Care", "Jewelry should be inspected regularly. Customers should avoid chemicals, hard impact, heavy lifting, sports, sleeping with fine jewelry, showering with fine jewelry, and activities that can bend prongs, weaken chains, or loosen stones." ], [ "Repairs", "Repairs outside warranty may be available for a fee. Any repair by another jeweler or unauthorized service provider may void warranty review for the affected area." ] ]
    },
    terms: {
        title: "Terms & Conditions",
        seo: "Terms and conditions for The Don Jewelers & Jewelry purchases, custom orders, photos, pricing, disputes, fraud prevention, and policy agreement.",
        intro: "By purchasing, placing a deposit, approving a design, submitting an order request, or using this website, the customer agrees to these terms and all posted policies.",
        sections: [ [ "Policy Agreement", "Customers agree to all policies before purchasing, placing a deposit, approving CAD, requesting shipping, or submitting custom order details." ], [ "Product Photos and Natural Variation", "Product photos may vary slightly due to lighting, screen settings, photography, and natural variations. Diamond and gemstone weights may be approximate unless certified by a grading report or written order document." ], [ "Appraisals and Market Values", "Appraisals are estimates and may vary by market, appraiser, date, metal market, gemstone availability, and resale conditions. Appraisals are not a guarantee of resale value." ], [ "Pricing and Availability", "Prices may change based on metal market, diamond availability, gemstone availability, labor, custom requirements, vendor pricing, and order complexity. Errors in pricing, product information, or availability may be corrected." ], [ "Order Refusal or Cancellation", "The Don Jewelers & Jewelry may refuse or cancel orders for fraud, abuse, payment issues, unverifiable identity, chargeback risk, policy violations, or unavailable materials." ], [ "Dispute Resolution", "Any disputes should first be handled by contacting The Don Jewelers & Jewelry directly at the phone number or email listed on this website. Direct communication helps resolve order questions, shipping issues, payment concerns, and misunderstandings faster than third-party disputes." ], [ "Protective Purpose", "These policies are written to help protect customers and the business against fraud, chargebacks, payment abuse, shipping issues, unclear custom approvals, and misunderstandings." ] ]
    },
    "privacy-policy": {
        title: "Privacy Policy",
        seo: "How The Don Jewelers & Jewelry handles customer contact details, checkout inquiries, consent, orders and privacy requests.",
        intro: "We use customer information to handle jewelry inquiries, prepare orders and provide customer service. Please contact us with questions about your information.",
        sections: [
            [ "Information collected before checkout", "Before opening Stripe Checkout, we request your full name, email address and phone number and save your selected jewelry, customization or cart details with a lead reference. Available traffic source and campaign attribution, your follow-up consent choice and its timestamp may also be recorded. Contact details are required to continue to checkout; you can browse without submitting them." ],
            [ "Checkout and payment processing", "Stripe processes payment details under its own privacy terms. We may pass your email and an order or lead reference to Stripe to connect checkout with your request. A started checkout is not proof of payment. Checkout status and verified payment events may update your order record. Do not send card numbers or security codes through an inquiry form." ],
            [ "Inquiries and unfinished checkouts", "We use submitted details to respond to your request, clarify specifications, support checkout and manage orders, including inquiries where payment was not completed. A checkout lead record is separate from a completed purchase." ],
            [ "Optional follow-up consent", "The separate follow-up checkbox is optional and starts unchecked. Declining follow-up consent does not prevent purchasing. We record your choice and respect opt-outs. Optional follow-up calls, emails and text messages about your selection, order or inquiry depend on your consent and applicable requirements; submitting contact details is not blanket permission for unrelated marketing." ],
            [ "Service providers and access", "Information may be used by authorized business administrators and service providers needed for payment processing, hosting, order support, financing, shipping, fraud prevention or legally required services. We do not sell customer personal information. Administrative access is restricted; no online system can guarantee absolute security." ],
            [ "Analytics", "We use website usage and event information to understand the shopping experience. Customer names, email addresses, phone numbers, payment details and private design notes must not be sent as analytics event parameters. Third-party analytics may use cookies or similar technology, subject to available consent settings." ],
            [ "Retention and privacy requests", "Information is retained as needed to handle inquiries and orders, maintain necessary business records, resolve disputes and meet legal obligations. Contact us using the business email or phone shown on this site to request access, correction or deletion, ask about retention, or withdraw optional follow-up consent. Some records may need to be retained for legal or transaction requirements. We may verify the requester before disclosing or changing personal information." ]
        ]
    },
    "financing-policy": {
        title: "Financing Policy",
        seo: "Financing policy for The Don Jewelers & Jewelry third-party financing, approvals, payment schedules, refunds, and customer responsibility.",
        intro: "Financing options, when available, are offered through third-party providers and are subject to their approval process and terms.",
        sections: [ [ "Third-Party Providers", "Financing is handled by third-party providers such as Affirm, Klarna, Afterpay, or other approved partners when available. The providers control application review, approval, terms, interest, payment schedule, fees, and account servicing." ], [ "No Guaranteed Approval", "The Don Jewelers & Jewelry does not guarantee financing approval. Financing availability may depend on provider rules, customer eligibility, purchase amount, location, and order type." ], [ "Customer Responsibility", "Customers remain responsible for any financing agreement they enter with a provider. Questions about payments, late fees, interest, credit reporting, or financing account terms should be directed to the financing provider." ], [ "Refunds on Financed Orders", "Refunds on financed orders are handled according to the financing provider's rules and timeline. Approval of a return or refund by The Don Jewelers & Jewelry does not automatically cancel a customer's financing obligations unless processed and confirmed through the provider." ] ]
    }
};

function policyPage(e) {
    const t = policyPages[e] || policyPages.terms;
    setSeo(`${t.title} | ${businessName}`, t.seo), shell(` <main> ${pageHero("Policy", t.title, t.intro, '<button class="button button-gold" id="print-terms" type="button">Print / Save Policy</button>')} <section class="terms-viewer-section"> <article class="terms-document policy-document"> <p class="terms-intro">${t.intro}</p> <dl class="summary-list policy-business-card"> <div><dt>Business</dt><dd>${businessName}</dd></div> <div><dt>Phone</dt><dd><a href="${phoneHref}">${phoneDisplay}</a></dd></div> <div><dt>Email</dt><dd><a href="mailto:${contactEmail}">${contactEmail}</a></dd></div> <div><dt>Service Area</dt><dd>${serviceArea}</dd></div> </dl> ${t.sections.map(([e, t]) => `<h2>${e}</h2><p>${t}</p>`).join("")} <h2>Questions Before Purchase</h2> <p>Please contact ${businessName} before purchasing, returning, disputing, or approving a custom order if anything is unclear. We want every customer to understand the order, payment, delivery, and custom approval process before moving forward.</p> ${policyLinksHtml()} </article> </section> </main> `), 
    document.getElementById("print-terms")?.addEventListener("click", () => window.print());
}

const wholesaleDocument = document.querySelector("main[data-wholesale-page]")?.outerHTML;
const wholesaleDocumentPath = location.pathname;

function router() {
    const e = location.hash && location.hash.startsWith("#/") ? location.hash.slice(2) : "", t = `${location.pathname.replace(/^\/+/, "")}${location.search || ""}`, a = e || t || "", [n, i = ""] = a.split("?"), o = n.split("/"), r = new URLSearchParams(i);
    if (!e && /^wholesale\/(catalog\.html|items\/TD-(?:ND|LG)-\d{3})$/.test(n)) {
        if (location.pathname !== wholesaleDocumentPath || !wholesaleDocument) return location.reload();
        return shell(wholesaleDocument);
    }
    if (/tennis/i.test(n) && /builder|chain|bracelet|necklace/i.test(n) || r.get("type") === "tennis") return location.replace("/wholesale/catalog.html");
    return  "" === n || "/" === n || "index.html" === n ? home() : "search" === n ? searchPage(r) : "blog" === n ? blogIndex() : "blog" === o[0] ? blogArticlePage(o[1]) : "ring-size-guide" === n ? ringSizeGuidePage() : "diamond-shape-guide" === n ? diamondShapeGuidePage() : "lab-diamonds-vs-natural-diamonds" === n ? labNaturalComparisonPage() : "diamond-education" === n ? educationResourcePage("diamond-education", "diamond-education") : "education" === o[0] ? educationResourcePage(o[1]) : "faq" === o[0] ? faqDetailPage(o[1]) : servicePages.some(([e]) => e === n) ? servicePage(n) : "build-engagement-ring" === n || "start-custom-ring-design" === n ? customRingDesignPage() : "select-diamond" === n ? diamondInventoryPage(r) : "products" === n && r.get("q") ? searchPage(r) : "products" === n ? databaseCategoryPage("all", "All Luxury Jewelry") : "products" === o[0] && o[1] || "engagement-rings" === o[0] && o[1] ? productDetailFromCleanSlug(o[1]) : "diamonds" === o[0] && "lab-grown" === o[1] && o[2] ? productDetailFromCleanSlug(o[2]) : "diamonds" === o[0] && o[1] ? diamondInventoryPage(new URLSearchParams({
        search: decodeURIComponent(o[1])
    })) : "admin" === n ? adminDashboard() : "request" === o[0] ? customRequestPage(o[1], r) : "category" === o[0] ? category(o[1]) : "catalog-jewelry" === o[0] ? catalogJewelryDetail(o[1]) : "product" === o[0] ? productDetail(o[1]) : "custom-orders" === n ? customOrders() : "cart" === n ? cartPage() : "checkout" === n ? checkout() : "checkout-success" === n ? paymentStatusPage("success") : "checkout-cancel" === n ? paymentStatusPage("cancel") : policyPages[n] ? policyPage(n) : void clientNotFoundPage();
}

function scrollRouteToTop() {
    if (document.querySelector("main[data-wholesale-page]") && location.hash && !location.hash.startsWith("#/")) {
        requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
        return;
    }
    requestAnimationFrame(() => window.scrollTo({
        top: 0,
        left: 0,
        behavior: "auto"
    }));
}

function navigate() {
    router(), trackPageView();
    const e = currentRoutePath();
    "/start-custom-ring-design" !== e && "/build-engagement-ring" !== e || "1" === sessionStorage.getItem(`tracked:${e}`) || (sessionStorage.setItem(`tracked:${e}`, "1"), 
    trackEvent("ring_builder_start", {
        builder_path: e
    })), scrollRouteToTop();
}

function clientNotFoundPage() {
    const e = document.querySelector('meta[name="robots"]')?.content || "";
    /noindex/i.test(e) && "Page not found" === document.querySelector("h1")?.textContent || (setSeo(`Page Not Found | ${businessName}`, "The requested page could not be found.", {
        path: currentRoutePath()
    }), upsertMeta('meta[name="robots"]', "name", "robots", "noindex,follow"), shell(` <main> ${pageHero("404", "Page not found", "The page may have moved or the address may be incorrect.", '<div class="hero-actions"><a class="button button-gold" href="/products">Browse Jewelry</a><a class="button button-dark" href="/start-custom-ring-design">Start Custom Ring Design</a><a class="button button-light" href="/">Return Home</a></div>')} </main> `));
}

window.addEventListener("hashchange", navigate), window.addEventListener("popstate", () => {
    "/" !== location.pathname || location.search || location.hash ? navigate() : location.reload();
}), document.addEventListener("click", e => {
    const t = e.target.closest("a[href]");
    if (!t) return;
    const a = t.getAttribute("href") || "";
    if ("true" === t.dataset.hardNavigation) return;
    if (a.split("?")[0] === "/request/appointment" && trackEvent("appointment_click", {
        link_location: currentRoutePath()
    }), a.startsWith("tel:") && trackEvent("phone_click", {
        link_location: currentRoutePath()
    }), a.startsWith("mailto:") && trackEvent("email_click", {
        link_location: currentRoutePath()
    }), /instagram\.com|facebook\.com|share\.google/i.test(a) && trackEvent("social_click", {
        social_network: /instagram/i.test(a) ? "instagram" : /facebook/i.test(a) ? "facebook" : "google_business_profile"
    }), /financ|klarna|affirm|afterpay|acima/i.test(a + " " + (t.textContent || "")) && trackEvent("financing_click", {
        option_name: (t.textContent || "financing").trim().slice(0, 60)
    }), !a.startsWith("/") || t.target || t.hasAttribute("download")) return;
    const n = new URL(a, location.origin);
    n.origin === location.origin && ("/" !== n.pathname || n.search || n.hash) && (e.preventDefault(), 
    history.pushState({}, "", `${n.pathname}${n.search}${n.hash}`), navigate());
}), navigate(), hideSplashScreen();

const runWhenIdle = e => {
    "requestIdleCallback" in window ? window.requestIdleCallback(e, {
        timeout: 1500
    }) : window.setTimeout(e, 400);
};

runWhenIdle(() => loadAnalyticsConfig()), runWhenIdle(() => {
    loadApprovedProducts().then(() => {
        const e = currentRoutePath();
        /^\/(products|product|engagement-rings|diamonds|category|catalog-jewelry|admin)(\/|$)/.test(e) && navigate();
    }).catch(() => {});
}), servicePages.push([ "engagement-rings-nyc", "Engagement Rings NYC", "Design an engagement ring in NYC with private guidance on certified lab-grown or natural diamonds, custom settings, CAD approval, sizing, financing, and insured delivery.", "engagement-ring-feature-catalog.webp", [ "engagement rings NYC", "custom engagement rings NYC", "NYC diamond jeweler" ], [ "custom-engagement-rings-nyc", "nyc-diamond-district-jeweler", "start-custom-ring-design" ], "NYC engagement ring clients" ], [ "engagement-rings-tri-state", "Engagement Rings Tri-State", "Custom engagement rings for clients across New York, New Jersey, Connecticut, and Pennsylvania with certified diamonds, CAD design, private consultation, and insured delivery.", "queen-aurelia-oval-marquise-ring-catalog.webp", [ "engagement rings Tri-State", "custom engagement rings New York New Jersey Connecticut", "private diamond jeweler" ], [ "tri-state-custom-jeweler", "custom-engagement-rings", "free-engagement-ring-consultation" ], "Tri-State engagement ring clients" ], [ "custom-jewelry-allentown-pa", "Custom Jewelry Allentown PA", "Create custom jewelry for Allentown PA with private design guidance, CAD approval, certified diamonds, pendants, rings, bracelets, earrings, and insured delivery.", "custom-dejaun-diamond-name-pendant-catalog.webp", [ "custom jewelry Allentown PA", "custom jeweler Allentown", "diamond jewelry Lehigh Valley" ], [ "private-jeweler-allentown", "custom-jewelry-lehigh-valley", "custom-orders" ], "Allentown custom jewelry clients" ], [ "custom-jewelry-lehigh-valley", "Custom Jewelry Lehigh Valley", "Design custom jewelry in the Lehigh Valley with private consultation, CAD planning, certified diamonds, clear quote support, and insured delivery.", "custom-dejaun-diamond-name-pendant-catalog.webp", [ "custom jewelry Lehigh Valley", "custom jeweler Lehigh Valley", "diamond jewelry Pennsylvania" ], [ "custom-jewelry-allentown-pa", "engagement-rings-lehigh-valley", "custom-orders" ], "Lehigh Valley custom jewelry clients" ], [ "diamond-pendants-allentown-pa", "Diamond Pendants Allentown PA", "Shop or design diamond pendants for Allentown PA with custom initials, names, crosses, meaningful designs, lab-grown or natural diamonds, and private quote guidance.", "saint-michael-diamond-angel-pendant-catalog.webp", [ "diamond pendants Allentown PA", "custom diamond pendant Allentown", "diamond jewelry Lehigh Valley" ], [ "diamond-pendants", "custom-jewelry-allentown-pa", "custom-cad-design" ], "Allentown diamond pendant clients" ]), 
[ "/engagement-rings-nyc", "/engagement-rings-tri-state", "/custom-jewelry-allentown-pa", "/custom-jewelry-lehigh-valley", "/diamond-pendants-allentown-pa" ].includes(currentRoutePath()) && navigate();

function serviceSeoTitle(e, t) {
    const a = {
        "custom-engagement-rings": "Custom Engagement Rings in Lehigh Valley & NYC | The Don",
        "custom-jewelry": "Custom Jewelry Design | The Don Jewelers"
    };
    if (a[e]) return a[e];
    const n = `${t} | The Don Jewelers & Jewelry`;
    return n.length <= 60 ? n : `${t} | The Don`.length <= 60 ? `${t} | The Don` : t;
}

function serviceGuideSection(e) {
    if ("custom-engagement-rings" !== e) return "";
    const t = (e, t) => `<a href="${internalLink(e)}">${t}</a>`;
    return ` <section class="seo-section don-ring-guide" aria-labelledby="ring-guide-title"> <div class="section-heading"> <p class="eyebrow">The Custom Ring Guide</p> <h2 id="ring-guide-title">How a custom engagement ring is made with The Don</h2> <p>A custom engagement ring should look like it was always meant for one person. The Don Jewelers &amp; Jewelry designs custom engagement rings for clients in New York City, Manhattan and the Lehigh Valley, and for couples nationwide, one to one with the jeweler from the first sketch to the finished ring.</p> </div> <div class="policy-link-grid don-ring-steps"> <div><strong style="display:block;margin-bottom:6px">1. Consultation</strong><span>Share your style, budget, ring size and timing by private appointment, phone or video call. Photos, sketches and screenshots all help.</span></div> <div><strong style="display:block;margin-bottom:6px">2. Choose the diamond</strong><span>Compare lab-grown and natural diamonds by shape, carat, cut, color and clarity, with GIA or IGI certification where appropriate.</span></div> <div><strong style="display:block;margin-bottom:6px">3. CAD and 3D review</strong><span>Your ring is modelled in precise CAD. You review every angle, stone and proportion in 3D and approve it before anything is cast.</span></div> <div><strong style="display:block;margin-bottom:6px">4. Cast, set and polish</strong><span>The ring is cast in solid gold or platinum, the stones are set and the piece is hand-finished, then delivered with insured shipping or in person.</span></div> </div> </section> <section class="seo-section"> <div class="section-heading"> <h2>Lab-grown or natural diamonds?</h2> <p>Both are real diamonds. Lab-grown diamonds give you more size and quality for the budget; natural diamonds offer rarity. The right choice depends on what matters most to you, and the certificate details are reviewed with you before you approve a center stone. Browse ${t("select-diamond", "live certified diamonds")} or read ${t("lab-diamonds-vs-natural-diamonds", "lab vs natural diamonds")}.</p> <h2>Shapes, settings and metals</h2> <p>Oval, round, emerald, radiant, pear, cushion and marquise centers can be set as a solitaire, hidden halo, pavé band, three-stone or cluster design, in 14K or 18K yellow, white or rose gold, with platinum for suitable designs. See finished work in ${t("category/engagement-rings", "our engagement rings")} or start with the ${t("diamond-shape-guide", "diamond shape guide")}.</p> <h2>Pricing and financing</h2> <p>Every quote is built from your exact diamond, metal, size and design, so you see the full price before you approve the order. Eligible clients can pay over time with Affirm, Klarna or Afterpay at checkout, subject to approval, and qualifying custom jewelry purchases of $2,500 or more may receive a $500 credit when financed, subject to applicable terms. Learn more about ${t("jewelry-financing", "jewelry financing")}.</p> <h2>Serving NYC, the Lehigh Valley and nationwide</h2> <p>NYC and Manhattan clients can begin online, by phone or with a private appointment; Lehigh Valley clients in Easton, Allentown and Bethlehem can do the same. Clients anywhere in the country can design remotely by phone, email or video, and receive the finished ring by insured shipping. ${t("engagement-rings-easton-pa", "Explore engagement-ring consultations in Easton, PA")}. ${t("start-custom-ring-design", "Start your custom ring design")} or ${t("request/appointment", "book a private appointment")}.</p> </div> </section> `;
}