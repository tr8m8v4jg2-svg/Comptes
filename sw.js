// Réseau d'abord (les mises à jour s'appliquent dès l'ouverture avec du réseau), cache en secours hors ligne.
const CACHE = "comptes-0.26.12.03.14";
const FILES = ["./", "index.html", "style.css", "app.js", "i18n.js", "i18n-data.js", "content.js", "content-en.js", "content-de.js", "content-it.js", "content-es.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "favicon-32.png", "mascot-accueil.png", "mascot-operations.png", "mascot-recurrents.png", "mascot-budgets.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;   // Google, Dropbox… : jamais interceptés
  e.respondWith(
    fetch(e.request, { cache: "no-cache" })
      .then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || caches.match("index.html")))
  );
});
