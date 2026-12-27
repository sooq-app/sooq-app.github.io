/* سوق — بيشتغل من غير نت بعد أول فتح */
var V = "sooq-v5";
var ASSETS = ["./", "index.html", "style.css", "app.js", "content.js", "manifest.webmanifest",
  "icons/icon.svg", "fonts/baloo-arabic-700.woff2", "fonts/cairo-arabic-400.woff2"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET" || req.url.indexOf(self.location.origin) !== 0) return;
  e.respondWith(caches.open(V).then(function (cache) {
    return fetch(req).then(function (res) {
      if (res && res.status === 200) cache.put(req, res.clone());
      return res;
    }).catch(function (err) {
      return cache.match(req, { ignoreSearch: true }).then(function (hit) {
        if (hit) return hit;
        if (req.mode === "navigate") return cache.match("index.html");
        throw err;
      });
    });
  }));
});
