const jewelryFilters = (() => {
  function origin(item, known = {}) {
    if (/^TD-ND-/.test(item.id) || known[item.id] === "N") return "natural";
    if (/^TD-LG-/.test(item.id) || known[item.id] === "LGD" || item.source === "lgd-jewelry") return "lab-grown";
    const text = [item.name, item.diamondType, item.specs?.diamondType, item.metadata?.diamondType].filter(Boolean).join(" ");
    const natural = /\bnatural\b/i.test(text);
    const grown = /\b(?:lab[ -]?(?:grown|created|diamond)|cvd|lgd)\b/i.test(text);
    return natural === grown ? "" : natural ? "natural" : "lab-grown";
  }
  function select(items, params, known) {
    const requested = params.get("origin");
    const rows = ["natural", "lab-grown"].includes(requested) ? items.filter(item => origin(item, known) === requested) : [...items];
    const sort = params.get("sort");
    if (["price-asc", "price-desc"].includes(sort)) {
      const cents = item => Number(item.unitAmount || item.priceCents || Number(item.price || item.estimate) * 100) || 0;
      rows.sort((a,b) => Number(!cents(a)) - Number(!cents(b)) || (sort === "price-asc" ? cents(a)-cents(b) : cents(b)-cents(a)));
    }
    return rows;
  }
  function controls(path, params, extra = "") {
    function link(key, value, label) {
      const next = new URLSearchParams();
      for (const field of ["type","audience","origin","sort","q","search"]) if (params.get(field)) next.set(field,params.get(field));
      if (value) next.set(key,value); else next.delete(key);
      const active = (params.get(key) || "") === value;
      const query = next.toString().replace(/&/g,"&amp;");
      return '<a data-hard-navigation="true" class="collection-choice" '+(active ? 'aria-current="true" ' : '')+'href="'+path+(query ? "?"+query : "")+'">'+label+'</a>';
    }
    const origins = link("origin","natural","Natural") + link("origin","lab-grown","Lab-Grown") + link("origin","","All jewelry");
    const sorts = link("sort","price-asc","Price: Low to High") + link("sort","price-desc","Price: High to Low") + link("sort","","Featured");
    return '<div class="collection-tools"><details class="collection-filters"><summary>Filters &amp; sort</summary><div class="collection-options"><fieldset><legend>Diamond origin</legend>'+origins+'</fieldset><fieldset><legend>Sort by</legend>'+sorts+'</fieldset>'+extra+'</div></details></div>';
  }
  return {origin, select, controls};
})();
if (typeof module !== "undefined" && module.exports) module.exports = jewelryFilters;
