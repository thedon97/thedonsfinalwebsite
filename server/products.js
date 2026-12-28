const { sendJson } = require("./_http");
const { databaseConfigured, getProduct, getProductBySlug, listProducts, seedManualProducts } = require("./_product-store");

module.exports = async function handler(req, res) {
  try {
    if (databaseConfigured()) {
      try {
        await seedManualProducts();
      } catch (error) {
        console.warn("Product database seed skipped; serving the local catalog.", error.message);
      }
    }
    const params = new URL(req.url, "http://localhost").searchParams;
    const id = params.get("id") || "";
    const slug = params.get('slug') || '';
    if (id || slug) {
      const product = slug ? await getProductBySlug(slug) : await getProduct(id);
      if (!product || product.hidden) {
        sendJson(res, 404, { ok: false, message: "Product not found." });
        return;
      }
      sendJson(res, 200, { ok: true, product, databaseConfigured: databaseConfigured() }, "public, s-maxage=120, stale-while-revalidate=600");
      return;
    }
    const result = await listProducts({
      origin: params.get("origin") || "",
      category: params.get("category") || "",
      page: params.get("page") || 1,
      limit: params.get("limit") || 24,
      sort: params.get("sort") || "recommended",
      type: params.get("type") || "",
      audience: params.get("audience") || "",
      source: params.get("source") || "",
      search: params.get("search") || params.get("q") || "",
      section: params.get("section") || "",
    });
    sendJson(res, 200, {
      ok: true,
      ...result,
      totalPages: Math.max(1, Math.ceil(result.total / result.limit)),
      databaseConfigured: databaseConfigured(),
    }, "public, s-maxage=120, stale-while-revalidate=600");
  } catch (error) {
    sendJson(res, 500, { ok: false, message: "Products are temporarily unavailable.", error: error.message });
  }
};
