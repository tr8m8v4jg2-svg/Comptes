// Réseau d'abord (les mises à jour s'appliquent dès l'ouverture avec du réseau), copie de l'appareil en secours : sans réseau, ou réseau trop lent.
const CACHE = "comptes-beta-0.26122909";
const FILES = ["./", "index.html", "style.css", "comicrelief-bold.woff", "app.js", "i18n.js", "content.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png", "favicon-32.png", "mascot-accueil.png", "mascot-operations.png", "mascot-recurrents.png", "mascot-outils.png", "mascot-budgets.png", "emo.js", "news.js", "ratsay.js", "rates.js", "tools.js", "portrait.js", "calc.js", "ticket.js", "ticket-worker.js", "extras.js", "emo/account.png", "emo/android.png", "emo/bank.png", "emo/book.png", "emo/bug.png", "emo/calendar.png", "emo/camera.png", "emo/card.png", "emo/chart.png", "emo/cloud.png", "emo/dates.png", "emo/dev.png", "emo/display.png", "emo/encrypt.png", "emo/euro.png", "emo/help.png", "emo/import.png", "emo/info.png", "emo/install.png", "emo/invite.png", "emo/key.png", "emo/lock.png", "emo/notrack.png", "emo/ok.png", "emo/party.png", "emo/phone.png", "emo/piggy.png", "emo/plus.png", "emo/prefs.png", "emo/recur.png", "emo/rocket.png", "emo/save.png", "emo/select.png", "emo/share.png", "emo/sms.png", "emo/switch.png", "emo/t-bill.png", "emo/t-brut.png", "emo/t-conv.png", "emo/t-credit.png", "emo/t-due.png", "emo/t-early.png", "emo/t-flat.png", "emo/t-km.png", "emo/t-loan.png", "emo/t-price.png", "emo/t-rule.png", "emo/t-trip.png", "emo/tag.png", "emo/target.png", "emo/trend.png", "emo/wait.png", "emo/warn.png"];

const FAMILLE = CACHE.replace(/[\d.]+$/, "");   // « comptes- » (publique) ou « comptes-beta- »
const LENT = 1000;                             // réseau trop lent à l'ouverture : on ouvre la copie de l'appareil, sinon l'écran reste blanc jusqu'à la réponse
const DEV = "rat-dev";                         // cache repère, posé par index.html sur un appareil du développeur : la page publique n'y sert qu'à envoyer vers la bêta
const surCopie = new Set();                    // pages ouvertes depuis la copie : tous leurs fichiers en viennent, pour ne jamais mélanger deux versions
const frais = f => new Request(f, { cache: "no-cache" });

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(frais))).then(() => self.skipWaiting()));
});
// La bêta et la version publique partagent la même adresse : chacune n'efface que ses propres anciennes copies, jamais celle de l'autre.
const perimee = k => k !== CACHE && k.startsWith(FAMILLE) && /^[\d.]+$/.test(k.slice(FAMILLE.length));
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(perimee).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
async function copie(req) {
  const o = { ignoreSearch: true };
  return await (await caches.open(CACHE)).match(req, o) || caches.match(req, o);
}
// L'appli du développeur s'ouvre par la page publique, qui envoie vers la bêta : la bêta garde aussi une copie de cette page,
// car une version publique d'avant la correction peut avoir perdu la sienne.
const ENTREE = FAMILLE === "comptes-beta-" ? ["../", "../index.html"] : [];
// Copie incomplète (effacée par l'appareil ou par une ancienne version) : remise en état dès qu'il y a du réseau
let encours = false;
async function completer() {
  if (encours) return; encours = true;
  try {
    const c = await caches.open(CACHE), la = new Set((await c.keys()).map(r => r.url));
    await c.addAll([...FILES, ...ENTREE].filter(f => !la.has(new URL(f, location.href).href)).map(frais));
  } catch (x) {}
  encours = false;
}
self.addEventListener("message", e => { if (e.data === "completer") e.waitUntil(completer()); });
// Aucune copie et pas de réseau : une page claire, à la place de l'erreur du navigateur
const absente = () => new Response(`<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Rat d'Or</title>
<body style="margin:0;min-height:100vh;display:grid;place-content:center;gap:16px;padding:24px;box-sizing:border-box;text-align:center;font:17px system-ui,sans-serif;color:#fff;background:#00614f">
<b style="font-size:22px">Pas de connexion internet</b><span>Ouvrez Rat d'Or une fois avec du réseau. Ensuite, l'appli s'ouvrira aussi sans internet.</span>
<button onclick="location.reload()" style="justify-self:center;font:inherit;font-weight:700;padding:12px 22px;border:0;border-radius:12px;color:#00614f;background:#fff">Réessayer</button>`, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
async function page(e) {
  const local = await copie(e.request), relais = local && FAMILLE === "comptes-" && !/[?&]public\b/.test(e.request.url) && await caches.has(DEV), net = fetch(e.request, { cache: "no-cache" }).catch(() => null);
  const r = await (local ? Promise.race([net, new Promise(ok => setTimeout(ok, relais ? 0 : LENT))]) : net);
  if (r && (r.ok || !local)) { e.waitUntil(completer()); return r; }
  if (e.resultingClientId) surCopie.add(e.resultingClientId);
  return local || await copie("index.html") || absente();
}
async function fichier(e) {
  if (surCopie.has(e.clientId)) { const local = await copie(e.request); if (local) return local; }
  try { return await fetch(e.request, { cache: "no-cache" }); } catch (x) { return await copie(e.request) || Response.error(); }
}
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;   // Google, Dropbox… : jamais interceptés
  if (u.pathname.includes("/video/")) return;   // vidéos : lues en ligne, jamais mises en cache
  if (u.pathname.includes("/lecteur/")) return;   // lecteur de tickets : 25 Mo, gardé à part par ticket-worker.js
  e.respondWith(e.request.mode === "navigate" ? page(e) : fichier(e));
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
