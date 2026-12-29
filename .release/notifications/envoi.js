/* Envoi des notifications de Rat d'Or, lancé toutes les 15 minutes par .github/workflows/notifications.yml.
   Quatre messages seulement : le rappel « noter ses dépenses », « compte partagé modifié », « dépense récurrente demain » et « budgets à ajuster ».
   Le journal des actions GitHub est public : n'y écrire que des nombres, jamais d'identifiant ni d'adresse. */
const crypto = require("crypto");
const MSG = {
  note: { t: "Rat d'Or", b: "Pense à noter tes dépenses", tag: "note" },
  shared: { t: "Rat d'Or", b: "Ton compte partagé a été modifié", tag: "shared" },
  rec: { t: "Rat d'Or", b: "Dépense récurrente prévue demain : ouvre l'appli pour voir le détail", tag: "rec" },
  bud: { t: "Rat d'Or", b: "Des budgets peuvent être ajustés : ouvre l'appli pour choisir", tag: "bud" },
  essai: { t: "Rat d'Or", b: "Notification de test : tout fonctionne !", tag: "essai" },
};
const H = 3600e3, NOTE_H = 19, NOTE_END = 23, DAY_START = 8, DAY_END = 22, REC_H = 10;
// Services d'envoi des navigateurs. L'adresse vient de l'appareil : on n'appelle rien d'autre.
const HOSTS = [/^fcm\.googleapis\.com$/, /\.push\.apple\.com$/, /\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/];
function hostOk(ep) { try { const u = new URL(ep); return u.protocol === "https:" && !u.port && HOSTS.some(h => h.test(u.hostname)); } catch (e) { return false; } }

function local(ms, tz) {                       // jour, heure et jour de la semaine chez la personne
  const f = z => Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: z, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23", weekday: "short" }).formatToParts(ms).map(p => [p.type, p.value]));
  let p; try { p = f(tz); } catch (e) { p = f("Europe/Paris"); }
  return { day: `${p.year}-${p.month}-${p.day}`, h: +p.hour, wd: p.weekday };
}
const lendemain = day => new Date(Date.parse(day + "T12:00:00Z") + 24 * H).toISOString().slice(0, 10);
const pairs = s => Object.fromEntries(String(s || "").split(",").filter(Boolean).map(x => { const i = x.indexOf("="); return [x.slice(0, i), x.slice(i + 1)]; }));

/* Décide quoi envoyer à un appareil. d : son document ; lastSync : dernière écriture des données de la personne (ms) ;
   shares : [{ sid, by, updateTime }] ; vu : versions déjà vues sur l'un de ses appareils. Renvoie { kinds, patch }. */
function decide(d, { uid, now, lastSync, shares, vu, saisi, budOk = new Set() }) {
  const l = local(now, d.tz), kinds = [], patch = {};
  if ((d.note === "day" || d.note === "week" && l.wd === "Sun") && l.h >= NOTE_H && l.h < NOTE_END && d.lastNote !== l.day) {
    // déjà noté aujourd'hui : jour écrit par l'appli ; avant la version qui l'écrit, à défaut, dernière écriture des données
    const done = d.note === "day" && (saisi ? saisi === l.day : lastSync && local(lastSync, d.tz).day === l.day);
    if (!done) { kinds.push("note"); patch.lastNote = l.day; }
  }
  // la veille d'une dépense récurrente : d.rec liste les jours prévus, écrits par l'appli
  if (d.rec && l.h >= REC_H && l.h < DAY_END && d.lastRec !== l.day && String(d.rec).split(",").includes(lendemain(l.day))) { kinds.push("rec"); patch.lastRec = l.day; }
  // budgets à ajuster : d.bud = « période:jour », une fois par période, sauf si la personne a déjà répondu sur l'un de ses appareils
  const [bk, bj] = String(d.bud || "").split(":");
  if (/^\d{4}-\d\d-\d\d$/.test(bj || "") && l.h >= REC_H && l.h < DAY_END && l.day >= bj && Date.parse(l.day) - Date.parse(bj) <= 10 * 24 * H && d.lastBud !== bk && !budOk.has(bk)) { kinds.push("bud"); patch.lastBud = bk; }
  if (d.shared && l.h >= DAY_START && l.h < DAY_END && now - (+d.lastShared || 0) >= H) {
    const sent = pairs(d.sent), fresh = shares.filter(s => s.by && s.by !== uid && s.updateTime !== sent[s.sid] && !vu.has(s.sid + "=" + s.updateTime));
    if (fresh.length) {
      kinds.push("shared"); patch.lastShared = String(now);
      patch.sent = shares.map(s => s.sid + "=" + (fresh.includes(s) ? s.updateTime : sent[s.sid] || "")).filter(x => !x.endsWith("=")).join(",");
    }
  }
  return { kinds, patch };
}

/* ---- Firestore (REST, compte de service) ---- */
const b64u = x => Buffer.from(x).toString("base64url");
async function token(sa, fetch) {
  const now = Math.floor(Date.now() / 1000), body = b64u(JSON.stringify({ alg: "RS256", typ: "JWT" })) + "." + b64u(JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/datastore", aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600 }));
  const jwt = body + "." + crypto.sign("RSA-SHA256", Buffer.from(body), sa.private_key).toString("base64url");
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: jwt }) });
  if (!r.ok) throw new Error("Clé Firebase refusée (" + r.status + ")"); return (await r.json()).access_token;
}
const plain = d => { const o = {}; for (const [k, v] of Object.entries(d.fields || {})) o[k] = v.stringValue ?? v.booleanValue ?? v.integerValue; return { name: d.name, updateTime: d.updateTime, ...o }; };
function store(project, tok, fetch) {
  const root = "projects/" + project + "/databases/(default)/documents", base = "https://firestore.googleapis.com/v1/" + root;
  const call = async (path, body) => {
    const r = await fetch(base + path, { method: body ? "POST" : "GET", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: body && JSON.stringify(body) });
    if (r.status === 404 && !body) return null; if (!r.ok) throw new Error("Firestore " + r.status); return r.json();
  };
  const str = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { stringValue: String(v) }]));
  return {
    get: async p => { const d = await call("/" + p); return d && plain(d); },
    devices: async () => (await call(":runQuery", { structuredQuery: { from: [{ collectionId: "push", allDescendants: true }] } })).filter(x => x.document).map(x => plain(x.document)),
    list: async p => (((await call("/" + p + "?pageSize=300")) || {}).documents || []).map(plain),
    create: (p, o) => call(":commit", { writes: [{ update: { name: root + "/" + p, fields: str(o) }, currentDocument: { exists: false } }] }),
    put: (p, o) => call(":commit", { writes: [{ update: { name: root + "/" + p, fields: str(o) } }] }),
    patch: (name, o) => call(":commit", { writes: [{ update: { name, fields: str(o) }, updateMask: { fieldPaths: Object.keys(o) }, currentDocument: { exists: true } }] }),
    del: name => call(":commit", { writes: [{ delete: name }] }),
  };
}

// Clés d'envoi : créées au premier lancement. La privée reste dans server/ (fermé par les règles), la publique est lue par l'appli dans stats/push.
async function vapid(db, webpush) {
  let k = await db.get("server/push");
  if (!k) { const g = webpush.generateVAPIDKeys(); await db.create("server/push", { pub: g.publicKey, priv: g.privateKey }); k = { pub: g.publicKey, priv: g.privateKey }; }
  const p = await db.get("stats/push"); if (!p || p.k !== k.pub) await db.put("stats/push", { k: k.pub });
  return k;
}

// topic : du base64url. Une longueur de 5 (« essai ») n'en est pas et le service d'Android répond 400 : on complète à un multiple de 4.
const sujet = k => k.padEnd(Math.ceil(k.length / 4) * 4, "0");
// Raison donnée par le service, sans adresse ni identifiant (journal public)
const cause = e => (e.statusCode || "réseau") + " " + String(e.body || "").replace(/<[^>]*>/g, " ").replace(/\S{25,}|https?:\S+/g, "…").replace(/\s+/g, " ").trim().slice(0, 160);
const options = (k, keys) => ({ TTL: 3 * 3600, topic: sujet(k), urgency: "normal", timeout: 15000, vapidDetails: { subject: "https://tr8m8v4jg2-svg.github.io/Comptes/", publicKey: keys.pub, privateKey: keys.priv } });
const envoyer = (webpush, d, k, keys) => webpush.sendNotification({ endpoint: d.endpoint, keys: { p256dh: d.p256dh, auth: d.auth } }, JSON.stringify(MSG[k]), options(k, keys));

/* Essai demandé à la main (case « essai » de l'action). Refusé dès que plusieurs personnes ont un appareil inscrit :
   il ne doit partir que chez le développeur, seul à avoir la bêta. */
async function essai({ db, webpush, log }) {
  const keys = await vapid(db, webpush), devs = (await db.devices()).filter(d => hostOk(d.endpoint)), qui = new Set(devs.map(d => d.name.split("/push/")[0]));
  if (!devs.length) { log("essai : aucun appareil inscrit"); return 0; }
  if (qui.size > 1) throw new Error("Essai refusé : plusieurs personnes ont un appareil inscrit");
  let n = 0; for (const d of devs) try { await envoyer(webpush, d, "note", keys); n++; } catch (e) { log("échec d'envoi : " + cause(e)); }
  log("essai : appareils " + devs.length + ", envoyes " + n); return n;
}

/* Contrôle à la demande, en lecture seule : des totaux, sans rien qui désigne une personne (journal public). */
async function controle({ db, log }) {
  const devs = await db.devices(), par = new Map(), oui = (l, f) => l.filter(f).length;
  for (const d of devs) { const u = d.name.split("/push/")[0].split("/").pop(); par.set(u, [...(par.get(u) || []), d]); }
  const part = new Map(); let membres = 0;
  for (const [u] of par) for (const r of await db.list("users/" + u + "/mem")) { const sid = r.name.split("/").pop(); part.set(sid, [...(part.get(sid) || []), u]); membres++; }
  let auteur = 0, deux = 0, invites = 0;
  for (const [sid, us] of part) { const m = await db.get("shares/" + sid + "/sync/meta"); if (m && m.by) auteur++; if (us.length > 1) deux++; if (us.length > 1 && us.every(u => par.get(u).some(d => d.shared))) invites++; }
  log("controle : personnes inscrites " + par.size + ", appareils " + devs.length + ", reglage partages actif " + oui(devs, d => d.shared) + ", appareils ayant deja recu un message de partage " + oui(devs, d => d.lastShared) + ", rappel depense recurrente " + oui(devs, d => d.lastRec) + ", budgets " + oui(devs, d => d.lastBud));
  log("controle : partages connus " + part.size + ", avec auteur de la derniere modification " + auteur + ", dont les deux personnes sont inscrites " + deux + ", et ont le reglage actif " + invites);
}

async function run({ db, webpush, now, log }) {
  const keys = await vapid(db, webpush), users = new Map(), n = { appareils: 0, envoyes: 0, effaces: 0, echecs: 0 };
  for (const d of await db.devices()) { const m = /\/users\/([^/]+)\/push\/[^/]+$/.exec(d.name); if (m) { if (!users.has(m[1])) users.set(m[1], []); users.get(m[1]).push(d); } }
  for (const [uid, devs] of users) try {
    const meta = await db.get("users/" + uid + "/sync/meta"), shares = [];
    if (devs.some(d => d.shared)) for (const r of await db.list("users/" + uid + "/mem")) {
      const sid = r.name.split("/").pop(), s = await db.get("shares/" + sid + "/sync/meta"); if (s) shares.push({ sid, by: s.by, updateTime: s.updateTime });
    }
    const vu = new Set(devs.flatMap(d => String(d.vu || "").split(",")));
    const saisi = devs.map(d => d.saisi || "").sort().pop();                 // « - » (rien noté) passe avant toute date
    const budOk = new Set(devs.map(d => String(d.bud || "")).filter(x => x.endsWith(":ok")).map(x => x.slice(0, -3)));
    for (const d of devs) {
      n.appareils++;
      if (!hostOk(d.endpoint)) { await db.del(d.name); n.effaces++; continue; }
      const { kinds, patch } = decide(d, { uid, now, lastSync: meta ? Date.parse(meta.updateTime) : 0, shares, vu, saisi, budOk });
      if (!kinds.length) continue;
      await db.patch(d.name, patch);                                       // noté AVANT l'envoi : en cas de panne, un message manque plutôt que de se répéter
      for (const k of kinds) try {
        await envoyer(webpush, d, k, keys);
        n.envoyes++;
      } catch (e) { if (e.statusCode === 404 || e.statusCode === 410) { await db.del(d.name); n.effaces++; break; } n.echecs++; log("échec d'envoi : " + cause(e)); }
    }
  } catch (e) { n.echecs++; log("échec pour une personne : " + (/^Firestore \d+$/.test(e.message) ? e.message : "erreur")); }
  log(Object.entries(n).map(([k, v]) => k + " " + v).join(", ")); return n;
}
module.exports = { sujet, cause, decide, essai, hostOk, local, run, store, vapid };

if (require.main === module) (async () => {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT; if (!raw) return console.log("Clé Firebase absente : rien à faire.");
  let sa; try { sa = JSON.parse(raw); } catch (e) { throw new Error("FIREBASE_SERVICE_ACCOUNT n'est pas un fichier JSON complet"); }
  const db = store(sa.project_id, await token(sa, fetch), fetch);
  if (process.env.CONTROLE === "true") return controle({ db, now: Date.now(), log: console.log });
  if (process.env.ESSAI === "true") { if (!await essai({ db, webpush: require("web-push"), log: console.log })) process.exitCode = 1; return; }
  const n = await run({ db, webpush: require("web-push"), now: Date.now(), log: console.log });
  if (n.echecs && !n.envoyes) process.exitCode = 1;
})().catch(e => { console.error(e.message); process.exit(1); });
