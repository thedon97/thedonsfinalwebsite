const {isTennisPiece,tennisProduct}=require('./_tennis-pricing');
const manualCatalog = require("./data/manual-products.json");
const customerCatalog = require("./data/customer-products-20260819.json");
const customCollectionCatalog = require("./data/custom-collection-products.json");
const jewelrySnapshot = require("./data/jewelry.json");
const wholesaleCatalog = require("./data/wholesale-products.json");
const { databaseConfigured, query } = require("./_db");
const {storefrontVisible, displayRank, matchesCollection, matchesCatalogSearch} = require('./_merchandising');

const HIDDEN_MANUAL_IDS = new Set([
  "marquise-surround-engagement-ring",
  "marquise-diamond-surround-engagement-ring",
]);
const BRACELET_FEATURED_IDS = [
  "ever-band",
  "lgd-jewelry-TJ6417TBC",
  "lgd-jewelry-LGD3645BFC",
  "lgd-jewelry-LGD3624BFC",
  "lgd-jewelry-LGD3602BFC",
];
let manualSeedPromise;
let snapshotSeedPromise;
const LGD_RETAIL_MULTIPLIER = 1.6;

function wholesaleProducts() {
  return [];
}

function applyRetailPricing(product) {
  if(isTennisPiece(product))return tennisProduct(product);
  if (!product || product.source !== "lgd-jewelry" || !Number(product.priceCents)) return product;
  const basePriceCents = Number(product.priceCents);
  const priceCents = Math.round(basePriceCents * LGD_RETAIL_MULTIPLIER);
  return {
    ...product,
    priceCents,
    price: priceCents / 100,
    metadata: { ...(product.metadata || {}), supplierBasePriceCents: basePriceCents, retailMarkupPercent: 60 },
  };
}

function normalizeCategory(value) {
  const text = String(value || "").trim();
  if (text === "Pendants / Charms") return "Pendants & Charms";
  return text;
}

function manualProducts() {
  return [...manualCatalog.items, ...customerCatalog.items, ...customCollectionCatalog.items]
    .filter((item) => !HIDDEN_MANUAL_IDS.has(item.id) && !/marquise surround/i.test(item.name))
    .map((item) => ({
      ...item,
      requiresQuote: Boolean(item.requiresQuote || item.tennisChain || ((item.fields||[]).some(([label])=>label==='Chain Length') && (item.fields||[]).some(([label])=>label==='Diamond Size'))),
      category: normalizeCategory(item.category),
      priceCents: Math.round(Number(item.price ?? item.estimate ?? 0) * 100) || null,
      imageUrl: item.imageUrl || (item.image ? `/${item.image}` : ""),
      availability: item.available === false ? "Unavailable" : item.madeToOrder ? "Made to order" : "Available",
    }));
}

function snapshotProducts() {
  return jewelrySnapshot.items.map((item) => ({
    id: item.id,
    externalId: item.stockNumber,
    source: "lgd-jewelry",
    name: item.name,
    category: normalizeCategory(item.category),
    priceCents: Math.round(Number(item.price || 0) * 100) || null,
    imageUrl: item.imageUrl,
    gallery: item.gallery || [],
    description: item.remarks || "",
    specs: {
      metal: item.metal,
      diamondType: "CVD Lab-Grown Diamond",
      caratWeight: item.diamondWeight,
      color: item.color,
      clarity: item.clarity,
      size: item.size,
      availability: item.availability,
      stockNumber: item.stockNumber,
      shape: item.shape,
    },
    available: !/unavailable|sold out/i.test(item.availability || ""),
    hidden: false,
    madeToOrder: false,
    metadata: item,
  }));
}

function rowToProduct(row) {
  return applyRetailPricing({
    id: row.id,
    externalId: row.external_id,
    source: row.source,
    name: row.name,
    category: row.category,
    priceCents: row.price_cents,
    price: row.price_cents ? row.price_cents / 100 : null,
    currency: row.currency,
    imageUrl: row.image_url,
    gallery: row.gallery || [],
    description: row.description || "",
    specs: row.specs || {},
    available: row.available,
    hidden: row.hidden,
    madeToOrder: row.made_to_order,
    metadata: row.metadata || {},
    availability: row.available ? (row.made_to_order ? "Made to order" : "Available") : "Unavailable",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    sourceUpdatedAt: row.source_updated_at,
  });
}

async function seedManualProducts() {
  if (!databaseConfigured()) return { seeded: 0 };
  if (manualSeedPromise) return manualSeedPromise;
  manualSeedPromise = (async () => {
  const items = manualProducts().map((item) => ({
    ...item,
    specsJson: { fields: item.fields || [], specs: item.specs || "" },
  }));
  await query(`
    INSERT INTO products (
      id, source, name, category, price_cents, image_url, gallery, description,
      specs, available, hidden, made_to_order, metadata, updated_at
    )
    SELECT x.id, 'manual', x.name, x.category, x.price_cents, x.image_url,
      x.gallery, x.description, x.specs, x.available, FALSE, x.made_to_order,
      x.metadata, NOW()
    FROM jsonb_to_recordset($1::jsonb) AS x(
      id text, name text, category text, price_cents integer, image_url text,
      gallery jsonb, description text, specs jsonb, available boolean,
      made_to_order boolean, metadata jsonb
    )
    ON CONFLICT (id) DO UPDATE SET
      name=EXCLUDED.name, category=EXCLUDED.category, price_cents=EXCLUDED.price_cents,
      image_url=EXCLUDED.image_url, gallery=EXCLUDED.gallery, description=EXCLUDED.description,
      specs=EXCLUDED.specs, available=EXCLUDED.available, made_to_order=EXCLUDED.made_to_order,
      metadata=EXCLUDED.metadata, updated_at=NOW()
    WHERE products.source='manual'
  `, [JSON.stringify(items.map((item) => ({
    id: item.id, name: item.name, category: item.category, price_cents: item.priceCents,
    image_url: item.imageUrl, gallery: item.gallery || [], description: item.description || "",
    specs: item.specsJson, available: item.available !== false,
    made_to_order: item.madeToOrder !== false, metadata: item,
  })))]);
  return { seeded: items.length };
  })().catch((error) => {
    manualSeedPromise = null;
    console.warn("Manual product database seed failed; continuing with local catalog:", error?.message || error);
    return { seeded: 0, fallback: true };
  });
  return manualSeedPromise;
}

async function seedSnapshotProducts() {
  if (!databaseConfigured()) return { seeded: 0 };
  if (snapshotSeedPromise) return snapshotSeedPromise;
  snapshotSeedPromise = (async () => {
  const count = await query("SELECT COUNT(*)::int AS count FROM products WHERE source='lgd-jewelry'");
  if (count.rows[0].count > 0) return { seeded: 0 };
  const items = snapshotProducts();
  await query(`
    INSERT INTO products (
      id, external_id, source, name, category, price_cents, image_url, gallery,
      description, specs, available, hidden, made_to_order, metadata,
      source_updated_at, updated_at
    )
    SELECT x.id, x.external_id, 'lgd-jewelry', x.name, x.category, x.price_cents,
      x.image_url, x.gallery, x.description, x.specs, x.available, FALSE, FALSE,
      x.metadata, NOW(), NOW()
    FROM jsonb_to_recordset($1::jsonb) AS x(
      id text, external_id text, name text, category text, price_cents integer,
      image_url text, gallery jsonb, description text, specs jsonb,
      available boolean, metadata jsonb
    )
    ON CONFLICT (id) DO NOTHING
  `, [JSON.stringify(items.map((item) => ({
    id: item.id, external_id: item.externalId, name: item.name, category: item.category,
    price_cents: item.priceCents, image_url: item.imageUrl, gallery: item.gallery,
    description: item.description, specs: item.specs, available: item.available,
    metadata: item.metadata,
  })))]);
  return { seeded: items.length };
  })().catch((error) => {
    snapshotSeedPromise = null;
    console.warn("Snapshot product database seed failed; continuing with local catalog:", error?.message || error);
    return { seeded: 0, fallback: true };
  });
  return snapshotSeedPromise;
}

function productSearchText(product) {
  return [
    product.id,
    product.externalId,
    product.name,
    product.category,
    product.description,
    product.lede,
    product.specs,
    product.metadata,
    product.badges,
    product.fields,
  ].map((value) => {
    if (Array.isArray(value)) return value.map((item) => JSON.stringify(item)).join(" ");
    if (value && typeof value === "object") return JSON.stringify(value);
    return String(value || "");
  }).join(" ").toLowerCase();
}

const diamondCatalog = require("./data/diamond-wholesale-checkout.json");
const diamondAudiences = require("./data/diamond-wholesale-audiences.json");
const diamondCategories = {
  "Diamond ring": "Rings", "Diamond stud earrings": "Earrings", "Diamond hoop earrings": "Earrings",
  "Diamond pendant": "Pendants & Charms", "Diamond bracelet": "Bracelets", "Diamond necklace": "Necklaces"
};
const diamondListings = Object.entries(diamondCatalog).map(([id, item]) => {
  const category = diamondCategories[item.title];
  const audience = diamondAudiences[id];
  const edits = audience === "unisex" ? ["Men's", "Women's"] : [audience === "men" ? "Men's" : "Women's"];
  return {
    id, name: item.name, category, audience, collection: "wholesale", source: "diamond-wholesale",
    secondaryCategories: edits.map(edit => edit + " " + category),
    priceCents: item.unitAmount, description: item.spec, imageUrl: "/wholesale/images/" + id + ".webp", available: true
  };
});

const jewelryFilters = require("./jewelry-filters");
const knownDiamondOrigins = require("./data/known-diamond-origins.json");

async function listProducts({ origin = "", category = "", page = 1, limit = 24, sort = "recommended", source = "", search = "", type = "", audience = "", section = "" } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(48, Math.max(1, Number(limit) || 24));
  const cleanSearch = String(search || "").trim().toLowerCase();
  // Apply presentation exclusions before sorting and pagination, including
  // database-backed records, so page totals and category filters stay correct.
  let curated = (await listVisibleProducts({source})).filter(storefrontVisible);
  if (!source) curated.push(...diamondListings);
  if (source === "lgd-jewelry") curated.push(...diamondListings.filter(item => item.id.startsWith("TD-LG-")));
  if (["natural", "lab-grown"].includes(origin)) curated = curated.filter(item => jewelryFilters.origin(item, knownDiamondOrigins) === origin);
  if (category) curated = curated.filter(item => item.category === normalizeCategory(category) || (item.secondaryCategories || item.metadata?.secondaryCategories || []).includes(normalizeCategory(category)));
  curated = curated.filter(item => matchesCatalogSearch(item, search, audience, type));
  if (section && type==='wholesale') curated=curated.filter(item=>item.metadata?.wholesaleSection===section);

  curated.sort((a,b) => (sort === 'recommended' ? displayRank(a)-displayRank(b) || a.name.localeCompare(b.name) : (!a.priceCents)-(!b.priceCents) || (sort === 'price-desc' ? (b.priceCents||0)-(a.priceCents||0) : (a.priceCents||0)-(b.priceCents||0))) || String(a.id).localeCompare(String(b.id)));
  return {items:curated.slice((safePage-1)*safeLimit,safePage*safeLimit),total:curated.length,page:safePage,limit:safeLimit,fallback:!databaseConfigured()};
}

async function listVisibleProducts({ source = "" } = {}) {
  const localResult = () => {
    let items = [...manualProducts(), ...wholesaleProducts()].filter((item) => item.available !== false && !item.hidden && storefrontVisible(item));
    if (source) items = items.filter((item) => item.source === source);
    return items.map(applyRetailPricing).map((item) => ({
      ...item,
      updatedAt: item.updatedAt || item.metadata?.updatedAt || item.metadata?.lastUpdated || null,
    }));
  };
  if (!databaseConfigured()) return localResult();
  const values = [];
  const where = ["available=TRUE", "hidden=FALSE", "source <> 'lgd-jewelry'"];
  if (source) {
    values.push(source);
    where.push(`source=$${values.length}`);
  }
  try {
    const result = await query(`
      SELECT *
      FROM products
      WHERE ${where.join(" AND ")}
      ORDER BY updated_at DESC NULLS LAST, name ASC, id ASC
    `, values);
    const rows=result.rows.map(rowToProduct).filter(storefrontVisible);
    return [...rows.filter(item=>!wholesaleCatalog.items.some(p=>p.id===item.id)),...wholesaleProducts().filter(item=>!source || item.source===source)];
  } catch (error) {
    console.warn("Visible product database list failed; continuing with local catalog:", error?.message || error);
    return localResult();
  }
}

async function lookupProduct(id) {
  const clean = String(id || "").trim();
  if (!clean) return null;
  const wholesale=wholesaleProducts().find(item=>item.id===clean || item.externalId===clean);
  if (wholesale) return wholesale;
  const localResult = () => applyRetailPricing(manualProducts().find((item) => item.id === clean || item.externalId === clean) || null);
  if (!databaseConfigured()) return localResult();
  try {
    const result = await query("SELECT * FROM products WHERE source <> 'lgd-jewelry' AND (id=$1 OR external_id=$1) LIMIT 1", [clean]);
    return result.rows[0] ? rowToProduct(result.rows[0]) : localResult();
  } catch (error) {
    console.warn("Product database lookup failed; continuing with local catalog:", error?.message || error);
    return localResult();
  }
}

async function getProduct(id) {
  const product = await lookupProduct(id);
  return product && storefrontVisible(product) ? product : null;
}

function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

function productSlug(product) {
  if (product?.slug || product?.metadata?.slug) return product.slug || product.metadata.slug;
  const id = slugify(product?.externalId || product?.id || "");
  const name = slugify(product?.name || "jewelry");
  if (!name) return id;
  if (!id || id === name) return name;
  return `${name}-${id}`;
}

async function getProductBySlug(slug) {
  const clean = String(slug || "").trim();
  if (!clean) return null;
  const direct = await getProduct(clean);
  if (direct) return direct;
  const products = await listVisibleProducts();
  const visible = products.find((product) => productSlug(product) === clean
    || slugify(product.id) === clean
    || slugify(product.externalId) === clean);
  if (visible) return visible;
  // A partially synchronized database must not orphan valid snapshot URLs.
  // Resolve the exact catalog identity, then honor the database's availability.
  const local = manualProducts().find(product =>
    productSlug(product) === clean || slugify(product.id) === clean || slugify(product.externalId) === clean);
  if (!local) return null;
  const resolved = await getProduct(local.id);
  return resolved && resolved.available !== false && !resolved.hidden && storefrontVisible(resolved) ? resolved : null;
}

module.exports = {
  databaseConfigured,
  getProduct,
  getProductBySlug,
  listProducts,
  listVisibleProducts,
  manualProducts,
  normalizeCategory,
  productSlug,
  rowToProduct,
  seedManualProducts,
  seedSnapshotProducts,
  slugify,
  snapshotProducts,
};


async function getProductByExpandedSlug(slug) {
  const clean = String(slug || "").trim().toLowerCase();
  if (!clean) return null;
  const direct = await getProductBySlug(clean);
  if (direct) return direct;
  const products = await listVisibleProducts();
  return products
    .filter((product) => clean.startsWith(`${productSlug(product)}-`))
    .sort((a, b) => productSlug(b).length - productSlug(a).length)[0] || null;
}

module.exports.getProductBySlug = getProductByExpandedSlug;
