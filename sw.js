const VERSION = "v3";
const SHELL_CACHE = `siteguard-shell-${VERSION}`, RUNTIME_CACHE = `siteguard-runtime-${VERSION}`;
const SHELL = ["./", "./index.html", "./style.css", "./manifest.json", "./icons/icon.svg", "./icons/icon-192.png", "./icons/icon-512.png",
  "./vendor/ort.wasm.min.mjs", "./vendor/ort-wasm-simd-threaded.mjs", "./vendor/ort-wasm-simd-threaded.wasm", "./js/app.js", "./js/yolo.js", "./js/camera.js", "./js/i18n.js", "./js/onnxmeta.js", "./js/classnames.js", "./models/yolov8n.onnx", "./models/coco-classes.json",
  "./fonts/geologica-cyrillic-wght-normal.woff2", "./fonts/geologica-cyrillic-ext-wght-normal.woff2", "./fonts/geologica-latin-wght-normal.woff2", "./fonts/geologica-latin-ext-wght-normal.woff2"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(SHELL_CACHE).then((c) => c.addAll(SHELL.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => ![SHELL_CACHE, RUNTIME_CACHE].includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.hostname === "cdn.jsdelivr.net") { // onnxruntime-web (js + wasm): cache-first
    e.respondWith(caches.open(RUNTIME_CACHE).then(async (c) => { const hit = await c.match(req); if (hit) return hit; const res = await fetch(req); if (res.ok) c.put(req, res.clone()); return res; }));
    return;
  }
  if (url.origin === self.location.origin) { // network-first, cache when offline
    e.respondWith(fetch(req, { cache: "no-cache" }).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(SHELL_CACHE).then((c) => c.put(req, cp)); } return res; }).catch(() => caches.match(req, { ignoreSearch: true })));
  }
});
