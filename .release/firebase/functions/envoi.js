/* Envoi des notifications de Rat d'Or.
   Trois messages : « noter ses dépenses » (19 h), « dépense récurrente demain » (la veille, dès 10 h) et « compte partagé modifié ».

   Chaque appareil inscrit est un document users/{uid}/push/{appareil}. Son champ `du` est la date du prochain examen (ISO, en UTC) :
   un passage ne lit que les appareils dont `du` est atteint, donc le nombre de lectures suit les messages et non le nombre d'inscrits.
   L'appli écrit du = "0" quand un choix change ; RIEN veut dire « rien de prévu ». `att` : modifications de partages à annoncer, « partage=version ». */
const MSG = {
  note: { t: "Rat d'Or", b: "Pense à noter tes dépenses", tag: "note" },
  shared: { t: "Rat d'Or", b: "Ton compte partagé a été modifié", tag: "shared" },
  rec: { t: "Rat d'Or", b: "Dépense récurrente prévue demain : ouvre l'appli pour voir le détail", tag: "rec" },
};
const H = 3600e3, NOTE_H = 19, NOTE_END = 23, REC_H = 10, DAY_START = 8, DAY_END = 22, RIEN = "9";
const DELAI = 5 * 60e3;                                                          // laisse le temps à une appli ouverte de voir la modification d'elle-même
// Services d'envoi des navigateurs. L'adresse vient de l'appareil : on n'appelle rien d'autre.
const HOSTS = [/^fcm\.googleapis\.com$/, /\.push\.apple\.com$/, /\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/];
function hostOk(ep) { try { const u = new URL(ep); return u.protocol === "https:" && !u.port && HOSTS.some(h => h.test(u.hostname)); } catch (e) { return false; } }

/* ---- Heure locale ---- */
const fmts = new Map();
function fmt(tz) {
  if (!fmts.has(tz)) {
    const mk = z => new Intl.DateTimeFormat("en-CA", { timeZone: z, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
    let f; try { f = mk(tz); } catch (e) { f = mk("Europe/Paris"); } fmts.set(tz, f);
  }
  return fmts.get(tz);
}
function local(ms, tz) {                       // jour et heure chez la personne ; mur : la même heure lue comme si elle était en UTC
  const p = Object.fromEntries(fmt(tz).formatToParts(ms).map(x => [x.type, x.value])), day = `${p.year}-${p.month}-${p.day}`;
  return { day, h: +p.hour, mur: Date.parse(`${day}T${p.hour}:${p.minute}:${p.second}Z`) };
}
const plus = (day, n) => new Date(Date.parse(day + "T12:00:00Z") + n * 24 * H).toISOString().slice(0, 10);
const dimanche = day => new Date(day + "T12:00:00Z").getUTCDay() === 0;
function a(day, h, tz) {                       // instant où il est h heures ce jour-là chez la personne (deux essais : changement d'heure)
  const but = Date.parse(day + "T00:00:00Z") + h * H; let t = but;
  for (let i = 0; i < 2; i++) t += but - local(t, tz).mur;
  return t;
}
const pairs = s => new Map(String(s || "").split(",").filter(Boolean).map(x => { const i = x.indexOf("="); return [x.slice(0, i), x.slice(i + 1)]; }));
const texte = m => [...m].map(x => x.join("=")).join(",");
const jours = d => String(d.rec || "").split(",").filter(x => /^\d{4}-\d\d-\d\d$/.test(x));
const iso = ms => new Date(ms).toISOString();

/* ---- Décisions (fonctions pures) ---- */
const heureNote = (d, l) => (d.note === "day" || d.note === "week" && dimanche(l.day)) && l.h >= NOTE_H && l.h < NOTE_END && d.lastNote !== l.day;
/* d : l'appareil ; lastSync : dernière écriture des données de la personne (ms) ; vu : versions des partages déjà vues sur ses appareils (Map partage -> ms).
   Renvoie { kinds, patch } : les messages à envoyer maintenant et les champs à écrire, dont le prochain examen. */
function decide(d, { now, lastSync, vu }) {
  const l = local(now, d.tz), kinds = [], patch = {};
  if (heureNote(d, l) && !(d.note === "day" && lastSync && local(lastSync, d.tz).day === l.day)) { kinds.push("note"); patch.lastNote = l.day; }
  if (l.h >= REC_H && l.h < DAY_END && d.lastRec !== l.day && jours(d).includes(plus(l.day, 1))) { kinds.push("rec"); patch.lastRec = l.day; }
  let att = new Map(), attDu = 0;
  if (d.att) {
    if (d.shared) for (const [sid, v] of pairs(d.att)) if (!(vu && vu.get(sid) >= +v)) att.set(sid, v);
    if (att.size) {
      const libre = (+d.lastShared || 0) + H;                                    // un message par heure au plus
      if (l.h >= DAY_START && l.h < DAY_END && now >= libre) { kinds.push("shared"); patch.lastShared = String(now); att = new Map(); }
      else { const t = Math.max(now, libre), lt = local(t, d.tz); attDu = lt.h < DAY_START ? a(lt.day, DAY_START, d.tz) : lt.h >= DAY_END ? a(plus(lt.day, 1), DAY_START, d.tz) : t; }
    }
    patch.att = texte(att);
  }
  const suite = attDu ? [attDu] : [];
  if (d.note) for (let i = 0; i < 8; i++) { const j = plus(l.day, i), t = a(j, NOTE_H, d.tz); if (t > now && (d.note === "day" || dimanche(j))) { suite.push(t); break; } }
  for (const j of jours(d)) { const t = a(plus(j, -1), REC_H, d.tz); if (t > now) suite.push(t); }
  patch.du = suite.length ? iso(Math.min(...suite)) : RIEN;
  return { kinds, patch };
}

/* ---- Firestore (REST, avec l'identité de la fonction) ---- */
let jeton = null;
async function token() {
  if (!jeton || jeton.fin < Date.now()) {
    const r = await fetch("http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/token", { headers: { "Metadata-Flavor": "Google" } });
    if (!r.ok) throw new Error("Jeton Google " + r.status); const j = await r.json(); jeton = { v: j.access_token, fin: Date.now() + (j.expires_in - 120) * 1000 };
  }
  return jeton.v;
}
const val = v => v.arrayValue ? (v.arrayValue.values || []).map(val) : v.stringValue ?? v.booleanValue ?? v.integerValue;
const plain = d => ({ ...Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, val(v)])), name: d.name, updateTime: d.updateTime });
function store(project) {
  const root = "projects/" + project + "/databases/(default)/documents", base = "https://firestore.googleapis.com/v1/" + root;
  const call = async (path, body) => {
    const r = await fetch(base + path, { method: body ? "POST" : "GET", headers: { Authorization: "Bearer " + await token(), "Content-Type": "application/json" }, body: body && JSON.stringify(body) });
    if (r.status === 404 && !body) return null;
    if (!r.ok) { const t = await r.text(), e = new Error("Firestore " + r.status); e.perime = /FAILED_PRECONDITION|ABORTED|NOT_FOUND/.test(t) && path === ":commit"; throw e; }
    return r.json();
  };
  const str = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { stringValue: String(v) }]));
  const ecrire = (p, o, x) => call(":commit", { writes: [{ update: { name: root + "/" + p, fields: str(o) }, ...x }] });
  return {
    get: async p => { const d = await call("/" + p); return d && plain(d); },
    list: async p => (((await call("/" + p + "?pageSize=100")) || {}).documents || []).map(plain),
    dus: async (now, n) => (await call(":runQuery", { structuredQuery: { from: [{ collectionId: "push", allDescendants: true }], where: { fieldFilter: { field: { fieldPath: "du" }, op: "LESS_THAN_OR_EQUAL", value: { stringValue: iso(now) } } }, orderBy: [{ field: { fieldPath: "du" } }], limit: n } })).filter(x => x.document).map(x => plain(x.document)),
    create: (p, o) => ecrire(p, o, { currentDocument: { exists: false } }),
    put: (p, o) => ecrire(p, o, {}),
    // Seulement si l'appareil n'a pas changé depuis sa lecture ; renvoie false sinon (il sera relu au passage suivant)
    patch: async (d, o) => { try { await call(":commit", { writes: [{ update: { name: d.name, fields: str(o) }, updateMask: { fieldPaths: Object.keys(o) }, currentDocument: { updateTime: d.updateTime } }] }); return true; } catch (e) { if (e.perime) return false; throw e; } },
    del: name => call(":commit", { writes: [{ delete: name }] }),
  };
}

/* ---- Clés d'envoi ---- La privée reste dans server/ (fermé par les règles), la publique est lue par l'appli dans stats/push. */
async function vapid(db, webpush) {
  let k = await db.get("server/push");
  if (!k) { const g = webpush.generateVAPIDKeys(); await db.create("server/push", { pub: g.publicKey, priv: g.privateKey }); k = { pub: g.publicKey, priv: g.privateKey }; }
  const p = await db.get("stats/push"); if (!p || p.k !== k.pub) await db.put("stats/push", { k: k.pub });
  return k;
}
const sujet = k => k.padEnd(Math.ceil(k.length / 4) * 4, "0");                   // base64url : longueur multiple de 4, sinon Android répond 400
const cause = e => (e.statusCode || "réseau") + " " + String(e.body || "").replace(/<[^>]*>/g, " ").replace(/\S{25,}|https?:\S+/g, "…").replace(/\s+/g, " ").trim().slice(0, 160);
const envoyer = (webpush, d, k, keys) => webpush.sendNotification({ endpoint: d.endpoint, keys: { p256dh: d.p256dh, auth: d.auth } }, JSON.stringify(MSG[k]),
  { TTL: 3 * 3600, topic: sujet(k), urgency: "normal", timeout: 15000, vapidDetails: { subject: "https://tr8m8v4jg2-svg.github.io/Comptes/", publicKey: keys.pub, privateKey: keys.priv } });

/* Un passage : tous les appareils à examiner, par lots */
const LOT = 200, ENSEMBLE = 20;
async function passage({ db, webpush, now, log }) {
  const n = { appareils: 0, envoyes: 0, effaces: 0, echecs: 0 }, faits = new Set(); let keys = null;
  async function un(d) {
    const uid = (/\/users\/([^/]+)\/push\/[^/]+$/.exec(d.name) || [])[1];
    if (!uid || !hostOk(d.endpoint)) { await db.del(d.name); n.effaces++; return; }
    let lastSync = 0, vu = null;
    if (d.note === "day" && heureNote(d, local(now, d.tz))) { const m = await db.get("users/" + uid + "/sync/meta"); if (m) lastSync = Date.parse(m.updateTime); }
    if (d.att && d.shared) { vu = new Map(); for (const x of await db.list("users/" + uid + "/push")) for (const [sid, v] of pairs(x.vu)) vu.set(sid, Math.max(vu.get(sid) || 0, Date.parse(v) || 0)); }
    const { kinds, patch } = decide(d, { now, lastSync, vu });
    if (!await db.patch(d, patch)) return;                                       // noté AVANT l'envoi : en cas de panne, un message manque plutôt que de se répéter
    for (const k of kinds) try { await envoyer(webpush, d, k, keys); n.envoyes++; }
    catch (e) { if (e.statusCode === 404 || e.statusCode === 410) { await db.del(d.name); n.effaces++; return; } n.echecs++; log("échec d'envoi : " + cause(e)); }
  }
  for (;;) {
    const lot = (await db.dus(now, LOT)), neufs = lot.filter(d => !faits.has(d.name));
    if (!neufs.length) break;
    keys = keys || await vapid(db, webpush);
    for (let i = 0; i < neufs.length; i += ENSEMBLE) await Promise.all(neufs.slice(i, i + ENSEMBLE).map(d => { faits.add(d.name); n.appareils++; return un(d).catch(e => { n.echecs++; log("échec pour un appareil : " + (/^Firestore \d+$/.test(e.message) ? e.message : "erreur")); }); }));
    if (lot.length < LOT) break;
  }
  if (n.appareils) log(Object.entries(n).map(([k, v]) => k + " " + v).join(", "));
  return n;
}

/* Un partage vient d'être écrit par `by` : les appareils des autres membres seront examinés dans quelques minutes */
async function partage({ db, sid, by, version, now }) {
  if (!by) return 0;                                                             // ancienne version de l'appli : auteur inconnu
  const s = await db.get("shares/" + sid); let n = 0; if (!s) return 0;
  for (const uid of (Array.isArray(s.members) ? s.members : []).filter(u => u !== by)) for (let essai = 0; essai < 3; essai++) {
    let ok = true;
    for (const d of (await db.list("users/" + uid + "/push")).filter(d => d.shared)) {
      const att = pairs(d.att); if (+att.get(sid) >= version) continue;
      att.set(sid, String(version)); const du = iso(now + DELAI);
      if (await db.patch(d, { att: texte(att), du: d.du && d.du < du ? d.du : du })) n++; else ok = false;
    }
    if (ok) break;
  }
  return n;
}
module.exports = { a, cause, decide, hostOk, local, partage, passage, store, sujet, vapid };
