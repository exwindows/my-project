const cacheName = "fortoefl-v9";
const assets = ["./", "index.html", "styles.css?v=9", "library.js?v=1", "app.js?v=9", "training.js?v=2",
  "dictionary.js?v=1", "papaparse.min.js", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith("fortoefl-") && k !== cacheName).map(k => caches.delete(k)))));
});
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (url.origin !== location.origin || event.request.method !== "GET") return;
  event.respondWith(fetch(event.request).catch(async () => {
    const cache = await caches.open(cacheName);
    return await cache.match(event.request.mode === "navigate" ? "./" : event.request) || Response.error();
  }));
});
