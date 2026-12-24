// Réseau d'abord (les mises à jour s'appliquent dès l'ouverture avec du réseau), cache en secours hors ligne.
const CACHE = "comptes-beta-0.26122407";
const FILES = ["./", "index.html", "style.css", "comicrelief-bold.woff", "app.js", "i18n.js", "content.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "favicon-32.png", "mascot-accueil.png", "mascot-operations.png", "mascot-recurrents.png", "mascot-outils.png", "mascot-budgets.png", "emo.js", "news.js", "ratsay.js", "rates.js", "tools.js", "portrait.js", "calc.js", "ticket.js", "ticket-worker.js", "extras.js", "emo/account.png", "emo/android.png", "emo/bank.png", "emo/book.png", "emo/bug.png", "emo/calendar.png", "emo/camera.png", "emo/card.png", "emo/chart.png", "emo/cloud.png", "emo/dates.png", "emo/dev.png", "emo/display.png", "emo/encrypt.png", "emo/euro.png", "emo/help.png", "emo/import.png", "emo/info.png", "emo/install.png", "emo/invite.png", "emo/key.png", "emo/lock.png", "emo/notrack.png", "emo/ok.png", "emo/party.png", "emo/phone.png", "emo/piggy.png", "emo/plus.png", "emo/prefs.png", "emo/recur.png", "emo/rocket.png", "emo/save.png", "emo/select.png", "emo/share.png", "emo/sms.png", "emo/switch.png", "emo/t-bill.png", "emo/t-brut.png", "emo/t-conv.png", "emo/t-credit.png", "emo/t-due.png", "emo/t-early.png", "emo/t-flat.png", "emo/t-km.png", "emo/t-loan.png", "emo/t-price.png", "emo/t-rule.png", "emo/t-trip.png", "emo/tag.png", "emo/target.png", "emo/trend.png", "emo/wait.png", "emo/warn.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && !k.startsWith("rat-lecteur-")).map(k => caches.delete(k)))).then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;   // Google, Dropbox… : jamais interceptés
  if (new URL(e.request.url).pathname.includes("/video/")) return;   // vidéos : lues en ligne, jamais mises en cache
  if (new URL(e.request.url).pathname.includes("/lecteur/")) return;   // lecteur de tickets : 25 Mo, gardé à part par ticket-worker.js
  e.respondWith(
    fetch(e.request, { cache: "no-cache" })
      .then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(hit => hit || caches.match("index.html")))
  );
});
/* Notifications : le message arrive tout prêt du programme d'envoi (texte général, jamais de montant ni de nom de compte) */
self.addEventListener("push", e => {
  let d = {}; try { d = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.t || "Rat d'Or", { body: d.b || "", tag: d.tag || "rat", icon: "icon-192.png", lang: "fr" }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const scope = self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(l => {
    const w = l.find(c => c.url.startsWith(scope) && !c.url.slice(scope.length).startsWith("beta/"));   // la version publique ne prend pas la fenêtre de la bêta
    return w ? w.focus() : self.clients.openWindow(scope);
  }));
});
