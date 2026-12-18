// Service worker: ưu tiên mạng (luôn có bản mới), mất mạng thì dùng bản đã lưu
const V = "toeic-hero-v2";
const FILES = ["./", "index.html", "manifest.webmanifest", "css/style.css",
  "js/data.js", "js/utils.js", "js/storage.js", "js/rewards.js", "js/quiz.js", "js/words.js", "js/app.js",
  "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then(r => {
    const copy = r.clone(); caches.open(V).then(c => c.put(e.request, copy)); return r;
  }).catch(() => caches.match(e.request)));
});
