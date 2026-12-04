// Réseau d'abord (les mises à jour s'appliquent dès l'ouverture avec du réseau), cache en secours hors ligne.
const CACHE = "comptes-0.26120413";
const FILES = ["./", "index.html", "style.css", "app.js", "i18n.js", "i18n-data.js", "content.js", "content-en.js", "content-de.js", "content-it.js", "content-es.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "favicon-32.png", "mascot-accueil.png", "mascot-operations.png", "mascot-recurrents.png", "mascot-budgets.png", "emo.js", "extras.js", "emo/account.png", "emo/android.png", "emo/bank.png", "emo/book.png", "emo/calendar.png", "emo/camera.png", "emo/chart.png", "emo/cloud.png", "emo/dates.png", "emo/display.png", "emo/encrypt.png", "emo/euro.png", "emo/help.png", "emo/import.png", "emo/info.png", "emo/install.png", "emo/invite.png", "emo/key.png", "emo/lock.png", "emo/notrack.png", "emo/ok.png", "emo/party.png", "emo/phone.png", "emo/plus.png", "emo/prefs.png", "emo/recur.png", "emo/rocket.png", "emo/save.png", "emo/select.png", "emo/share.png", "emo/tag.png", "emo/target.png", "emo/trend.png", "emo/wait.png", "emo/warn.png"];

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
