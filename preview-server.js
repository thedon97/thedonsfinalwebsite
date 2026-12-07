const http = require("http");
const fs = require("fs");
const path = require("path");
const apiRouter = require("./api/index");

const root = path.resolve(__dirname);
const preferredPort = Number(process.env.PORT || 4173);
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".mp4": "video/mp4",
  ".glb": "model/gltf-binary",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml; charset=utf-8",
};

function send(res, status, body, type = "text/plain; charset=utf-8") {
  res.writeHead(status, {
    "Content-Type": type,
    "Cache-Control": "no-store, no-cache, must-revalidate",
    Pragma: "no-cache",
    Expires: "0",
  });
  res.end(body);
}

function routeApi(pathname, req, res) {
  if (pathname === "/sitemap.xml") {
    req.url = "/api/seo?action=sitemap";
    apiRouter(req, res);
    return true;
  }
  if (pathname === "/robots.txt") {
    req.url = "/api/seo?action=robots";
    apiRouter(req, res);
    return true;
  }
  const seoPagePaths = new Set([
    "/products",
    "/select-diamond",
    "/custom-orders",
    "/custom-engagement-rings",
    "/lab-diamond-rings",
    "/natural-diamond-rings",
    "/diamond-tennis-chains",
    "/diamond-tennis-bracelets",
    "/diamond-pendants",
    "/diamond-crosses",
    "/custom-jewelry",
    "/jewelry-financing",
    "/diamond-education",
    "/lab-diamonds-vs-natural-diamonds",
    "/jewelry-care",
    "/custom-cad-design",
    "/nyc-diamond-district-jeweler",
    "/private-jeweler",
    "/appointment-only-jeweler",
    "/engagement-rings-nyc",
    "/engagement-rings-tri-state",
    "/custom-jewelry-allentown-pa",
    "/custom-jewelry-lehigh-valley",
    "/diamond-pendants-allentown-pa",
    "/lab-diamond-engagement-rings-nyc",
    "/custom-diamond-pendants-nyc",
    "/tennis-bracelets-allentown-pa",
    "/cvd-lab-grown-diamond-jewelry",
    "/refund-return-policy",
    "/payment-policy",
    "/shipping-policy",
    "/custom-order-policy",
    "/warranty-policy",
    "/terms",
    "/privacy-policy",
    "/financing-policy",
    "/blog",
  ]);
  if (seoPagePaths.has(pathname) || /^\/category\/[^/]+$/.test(pathname)) {
    req.url = `/api/seo?action=page&path=${encodeURIComponent(pathname.replace(/^\/+/, "") || "/")}`;
    apiRouter(req, res);
    return true;
  }
  if (["/search", "/cart", "/checkout", "/checkout-success", "/checkout-cancel"].includes(pathname) || /^\/request\/[^/]+$/.test(pathname)) {
    req.url = `/api/seo?action=utility&path=${encodeURIComponent(pathname.replace(/^\/+/, ""))}`;
    apiRouter(req, res);
    return true;
  }
  const productMatch = pathname.match(/^\/products\/([^/]+)$/);
  if (productMatch) {
    req.url = `/api/seo?action=product&slug=${encodeURIComponent(productMatch[1])}`;
    apiRouter(req, res);
    return true;
  }
  const engagementMatch = pathname.match(/^\/engagement-rings\/([^/]+)$/);
  if (engagementMatch) {
    req.url = `/api/seo?action=product&slug=${encodeURIComponent(engagementMatch[1])}`;
    apiRouter(req, res);
    return true;
  }
  const labProductMatch = pathname.match(/^\/diamonds\/lab-grown\/([^/]+)$/);
  if (labProductMatch) {
    req.url = `/api/seo?action=product&slug=${encodeURIComponent(labProductMatch[1])}`;
    apiRouter(req, res);
    return true;
  }
  const diamondMatch = pathname.match(/^\/diamonds\/([^/]+)$/);
  if (diamondMatch) {
    req.url = `/api/seo?action=diamond&cert=${encodeURIComponent(diamondMatch[1])}`;
    apiRouter(req, res);
    return true;
  }
  return false;
}

function resolveFile(req) {
  let pathname;try{pathname=decodeURIComponent(req.url.split('?')[0]);}catch{return {forbidden:true};}
  if(pathname==='/' )pathname='/index.html';
  if(pathname==='/custom-tennis-builder')pathname='/custom-tennis-builder.html';
  const parts=pathname.replaceAll('\\','/').split('/').filter(Boolean);
  if(parts.some(p=>p.startsWith('.')||['server','scripts','node_modules','private','source','static','.git'].includes(p.toLowerCase())))return {forbidden:true};
  // Never serve project source, credentials, dependency manifests or arbitrary root files.
  for(const directory of ['dist','public']){
    const base=path.join(root,directory),file=path.resolve(base,'.'+pathname);
    if(!file.startsWith(base+path.sep))return {forbidden:true};
    if(fs.existsSync(file)&&fs.statSync(file).isFile())return {file};
  }
  return {missing:true};
}

const server = http.createServer((req, res) => {
  let pathname;try{pathname=decodeURIComponent(req.url.split('?')[0]);}catch{return send(res,400,'Invalid path');}
  if(pathname.replaceAll('\\','/').split('/').some(p=>p.startsWith('.')||['server','scripts','node_modules','private','source','static'].includes(p.toLowerCase())))return send(res,403,'Forbidden');
  // Preview public live inventory without copying supplier credentials onto a
  // developer machine. Transactions and email continue to use local handlers.
  const publicInventory = ['/api/diamonds', '/api/diamonds/certified', '/api/diamonds/certified-color', '/api/diamonds/matching-pair', '/api/diamonds/matching-pair-color'];
  if (req.method === 'GET' && publicInventory.includes(pathname) && !process.env.LGD_API_KEY) {
    fetch(`https://www.thedonjewelersandjewelrynyc.com${req.url}`, {signal: AbortSignal.timeout(30000)})
      .then(async response => {
        res.setHeader('X-Preview-Inventory', 'production-read-only');
        send(res, response.status, await response.text(), response.headers.get('content-type') || types['.json']);
      }).catch(() => send(res, 503, JSON.stringify({ok:false,diamonds:[],items:[],message:'Live inventory is temporarily unavailable. Please retry.'}), types['.json']));
    return;
  }
  if (routeApi(pathname, req, res)) return;
  if (req.url.startsWith("/api/")) {
    apiRouter(req, res);
    return;
  }
  const resolved = resolveFile(req);
  if (resolved.forbidden) return send(res, 403, "Forbidden");
  if (resolved.missing) return send(res,404,"Not found");
  fs.readFile(resolved.file, (error, data) => {
    if (!error) return send(res, 200, data, types[path.extname(resolved.file).toLowerCase()] || "application/octet-stream");
    send(res,404,"Not found");
  });
});

server.on("error", (error) => {
  if (error.code === "EADDRINUSE" && preferredPort !== 0) {
    server.listen(0, "127.0.0.1");
    return;
  }
  throw error;
});

server.listen(preferredPort, "127.0.0.1", () => {
  const address = server.address();
  console.log(`Preview server running at http://127.0.0.1:${address.port}`);
});
