const { databaseConfigured, query } = require("./_db");
const { gzipSync, gunzipSync } = require("node:zlib");
let runtime;
function runtimeCache() {
  if (!process.env.VERCEL) return null;
  if (!runtime) runtime = require("@vercel/functions").getCache({ namespace: "thedonjewelers-inventory-v1" });
  return runtime;
}
async function getInventoryCache(cacheKey, { allowStale = false } = {}) {
  try {
    const encoded = await runtimeCache()?.get(cacheKey);
    if (encoded) {
      const entry = JSON.parse(gunzipSync(Buffer.from(encoded, "base64")).toString("utf8"));
      entry.stale = new Date(entry.expiresAt).getTime() <= Date.now();
      if (allowStale || !entry.stale) return entry;
    }
  } catch (error) { console.warn("[inventory-cache] runtime read failed:", error.message); }
  if (!databaseConfigured()) return null;
  try {
    const result = await query(`SELECT payload, fetched_at, expires_at FROM inventory_cache WHERE cache_key=$1 ${allowStale ? "" : "AND expires_at > NOW()"} LIMIT 1`, [cacheKey]);
    if (!result.rows[0]) return null;
    return { payload:result.rows[0].payload, fetchedAt:result.rows[0].fetched_at, expiresAt:result.rows[0].expires_at, stale:new Date(result.rows[0].expires_at).getTime() <= Date.now() };
  } catch (error) { console.warn("[inventory-cache] database read unavailable", {cacheKey,error:error.message}); return null; }
}
async function setInventoryCache(cacheKey, payload, ttlSeconds = 900) {
  const now=Date.now();
  try {
    const cache=runtimeCache();
    if (cache) {
      const entry={payload,fetchedAt:new Date(now).toISOString(),expiresAt:new Date(now+ttlSeconds*1000).toISOString()};
      const compressed=gzipSync(JSON.stringify(entry)).toString("base64");
      if (Buffer.byteLength(compressed)<1900000) {
        await cache.set(cacheKey,compressed,{ttl:Math.max(ttlSeconds,7*24*3600),tags:["diamond-inventory"],name:"supplier-inventory"});
        return true;
      }
    }
  } catch (error) { console.warn("[inventory-cache] runtime write failed:", error.message); }
  if (!databaseConfigured()) return false;
  try {
    await query(`INSERT INTO inventory_cache(cache_key,payload,fetched_at,expires_at,updated_at) VALUES($1,$2::jsonb,NOW(),NOW()+($3::text || ' seconds')::interval,NOW()) ON CONFLICT(cache_key) DO UPDATE SET payload=EXCLUDED.payload, fetched_at=NOW(), expires_at=EXCLUDED.expires_at, updated_at=NOW()`,[cacheKey,JSON.stringify(payload),String(ttlSeconds)]);
    return true;
  } catch(error) { console.warn("[inventory-cache] database write unavailable",{cacheKey,error:error.message}); return false; }
}
module.exports={getInventoryCache,setInventoryCache};
