// Cache d'abord : l'appli démarre sans réseau. Incrémentez CACHE à chaque modification des fichiers.
const CACHE = "comptes-v4";
const FILES = ["./", "index.html", "style.css", "app.js", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => {
      if (hit) {
        // met à jour le cache en arrière-plan quand le réseau est là
        fetch(e.request).then(r => r.ok && caches.open(CACHE).then(c => c.put(e.request, r))).catch(() => {});
        return hit;
      }
      return fetch(e.request).catch(() => caches.match("index.html"));
    })
  );
});
