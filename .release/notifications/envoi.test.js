const test = require("node:test"), assert = require("node:assert"), webpush = require("web-push"), crypto = require("crypto");
const { sujet, cause, decide, essai, hostOk, run } = require("./envoi.js");
const at = s => Date.parse(s), base = { uid: "u1", lastSync: 0, shares: [], vu: new Set() };
const D = x => ({ note: "", shared: false, tz: "Europe/Paris", ...x }), K = (d, o) => decide(D(d), { ...base, ...o }).kinds;

test("rappel : vers 19 h chez la personne, une fois par jour", () => {
  assert.deepEqual(K({ note: "day" }, { now: at("2026-12-23T17:59:00Z") }), []);
  assert.deepEqual(K({ note: "day" }, { now: at("2026-12-23T18:05:00Z") }), ["note"]);
  assert.deepEqual(K({ note: "day" }, { now: at("2026-07-23T17:05:00Z") }), ["note"]);                 // heure d'été
  assert.deepEqual(K({ note: "day", tz: "America/Guadeloupe" }, { now: at("2026-12-23T18:05:00Z") }), []);
  assert.deepEqual(K({ note: "day", lastNote: "2026-12-23" }, { now: at("2026-12-23T18:20:00Z") }), []);
  assert.deepEqual(K({ note: "day", lastNote: "2026-12-22" }, { now: at("2026-12-23T22:30:00Z") }), []); // trop tard
  assert.deepEqual(K({ note: "day", tz: "n'importe quoi" }, { now: at("2026-12-23T18:05:00Z") }), ["note"]);
});
test("rappel : seule une opération notée aujourd'hui l'annule, pas une simple écriture des données", () => {
  const now = at("2026-12-24T18:14:00Z"), lastSync = at("2026-12-24T17:20:00Z");
  assert.deepEqual(K({ note: "day" }, { now, lastSync, saisi: "2026-12-23" }), ["note"]); assert.deepEqual(K({ note: "day" }, { now, lastSync, saisi: "-" }), ["note"]);
  assert.deepEqual(K({ note: "day" }, { now, lastSync, saisi: "2026-12-24" }), []); assert.deepEqual(K({ note: "day" }, { now, lastSync, saisi: "" }), []);
});
test("rappel : pas si quelque chose a été noté aujourd'hui ; le dimanche seulement pour la semaine", () => {
  const now = at("2026-12-23T18:05:00Z");
  assert.deepEqual(K({ note: "day" }, { now, lastSync: at("2026-12-23T08:00:00Z") }), []);
  assert.deepEqual(K({ note: "day" }, { now, lastSync: at("2026-12-22T22:00:00Z") }), ["note"]);
  assert.deepEqual(K({ note: "week" }, { now }), []);
  assert.deepEqual(K({ note: "week" }, { now: at("2026-12-27T18:05:00Z") }), ["note"]);
});
test("compte partagé : seulement ce que l'autre a changé et qu'on n'a pas vu", () => {
  const now = at("2026-12-23T12:00:00Z"), s = [{ sid: "S", by: "u2", updateTime: "T2" }], d = { shared: true };
  const r = decide(D(d), { ...base, now, shares: s });
  assert.deepEqual(r.kinds, ["shared"]); assert.equal(r.patch.sent, "S=T2");
  assert.deepEqual(K({ ...d, ...r.patch }, { now: now + 2 * 3600e3, shares: s }), []);
  assert.deepEqual(K(d, { now, shares: [{ ...s[0], by: "u1" }] }), []);
  assert.deepEqual(K(d, { now, shares: [{ ...s[0], by: undefined }] }), []);
  assert.deepEqual(K(d, { now, shares: s, vu: new Set(["S=T2"]) }), []);
  assert.deepEqual(K({ shared: false }, { now, shares: s }), []);
  assert.deepEqual(K(d, { now: at("2026-12-23T02:00:00Z"), shares: s }), []);
  const s3 = [{ ...s[0], updateTime: "T3" }];
  assert.deepEqual(K({ ...d, ...r.patch }, { now: now + 600e3, shares: s3 }), []);                         // une par heure au plus, sans la perdre
  assert.deepEqual(K({ ...d, ...r.patch }, { now: now + 3600e3, shares: s3 }), ["shared"]);
});
test("dépense récurrente : la veille, une fois, entre 10 h et 22 h", () => {
  const d = { rec: "2026-12-24,2027-01-01" }, k = (now, x) => K({ ...d, ...x }, { now: at(now) });
  assert.deepEqual(k("2026-12-23T08:55:00Z"), []); assert.deepEqual(k("2026-12-23T09:05:00Z"), ["rec"]); assert.deepEqual(k("2026-12-23T21:05:00Z"), []);
  assert.deepEqual(k("2026-12-23T10:00:00Z", { lastRec: "2026-12-23" }), []); assert.deepEqual(k("2026-12-24T10:00:00Z"), []);
  assert.deepEqual(k("2026-12-31T10:00:00Z", { lastRec: "2026-12-23" }), ["rec"]);                      // changement d'année
  assert.deepEqual(K({ rec: "2027-03-29" }, { now: at("2027-03-28T10:00:00Z") }), ["rec"]);              // jour du passage à l'heure d'été
  assert.deepEqual(k("2026-12-23T10:00:00Z", { rec: "" }), []); assert.deepEqual(k("2026-12-23T18:05:00Z", { note: "day" }), ["note", "rec"]);
  assert.equal(decide(D(d), { ...base, now: at("2026-12-23T10:00:00Z") }).patch.lastRec, "2026-12-23");
});
test("budgets à ajuster : une fois par période, dans la journée, sauf si déjà répondu", () => {
  const d = { bud: "2026-12:2026-12-29" }, k = (now, x, o) => K({ ...d, ...x }, { now: at(now), ...o });
  assert.deepEqual(k("2026-12-28T12:00:00Z"), []); assert.deepEqual(k("2026-12-29T08:55:00Z"), []); assert.deepEqual(k("2026-12-29T09:05:00Z"), ["bud"]); assert.deepEqual(k("2026-12-29T21:05:00Z"), []);
  assert.equal(decide(D(d), { ...base, now: at("2026-12-29T10:00:00Z") }).patch.lastBud, "2026-12");
  assert.deepEqual(k("2026-12-30T10:00:00Z", { lastBud: "2026-12" }), []); assert.deepEqual(k("2026-12-30T10:00:00Z", { lastBud: "2026-11" }), ["bud"]);
  assert.deepEqual(k("2027-01-20T10:00:00Z"), []);                                                         // appli pas rouverte : trop vieux
  assert.deepEqual(k("2026-12-29T10:00:00Z", {}, { budOk: new Set(["2026-12"]) }), []);
  for (const bud of ["", undefined, "2026-12:ok", "x"]) assert.deepEqual(k("2026-12-29T10:00:00Z", { bud }), []);
});
test("seuls les services de notifications sont appelés", () => {
  for (const u of ["https://fcm.googleapis.com/fcm/send/x", "https://web.push.apple.com/x", "https://updates.push.services.mozilla.com/wpush/v2/x", "https://db5p.notify.windows.com/w/?token=x"]) assert.ok(hostOk(u), u);
  for (const u of ["http://fcm.googleapis.com/x", "https://fcm.googleapis.com.evil.io/x", "https://evilpush.apple.com/x", "https://127.0.0.1/x", "https://fcm.googleapis.com:8443/x", "", undefined]) assert.ok(!hostOk(u), String(u));
});
test("un passage complet : clés créées, envoi, adresse morte effacée, une panne n'arrête pas les autres", async () => {
  const dev = crypto.createECDH("prime256v1"); dev.generateKeys();
  const keys = { p256dh: dev.getPublicKey("base64url"), auth: crypto.randomBytes(16).toString("base64url") };
  const docs = {}, P = "projects/p/databases/(default)/documents/", out = [];
  const add = (u, i, x) => docs[`users/${u}/push/${i}`] = { name: P + `users/${u}/push/${i}`, endpoint: "https://web.push.apple.com/" + u, ...keys, note: "day", shared: false, tz: "Europe/Paris", ...x };
  add("casse", "a"); add("u1", "a"); add("mort", "a"); add("pirate", "a", { endpoint: "https://10.0.0.1/" });
  const db = { get: async p => { if (p.includes("casse")) throw new Error("Firestore 500"); return docs[p] || null; }, devices: async () => Object.values(docs).filter(d => /push\/a$/.test(d.name || "")), list: async () => [],
    create: async (p, o) => docs[p] = o, put: async (p, o) => docs[p] = o, patch: async (n, o) => Object.assign(docs[n.slice(P.length)], o), del: async n => delete docs[n.slice(P.length)] };
  const wp = { generateVAPIDKeys: webpush.generateVAPIDKeys, sendNotification: async (s, body, o) => { const q = webpush.generateRequestDetails(s, body, o); assert.ok(q.body.length && /^vapid /.test(q.headers.Authorization)); out.push(s.endpoint); if (s.endpoint.endsWith("mort")) throw Object.assign(new Error(), { statusCode: 410 }); } };
  const logs = [], go = now => run({ db, webpush: wp, now, log: x => logs.push(x) }), now = at("2026-12-23T18:05:00Z");
  const n = await go(now);
  assert.equal(n.envoyes, 1); assert.equal(n.effaces, 2); assert.equal(n.echecs, 1);
  assert.equal(docs["stats/push"].k, docs["server/push"].pub); assert.ok(!docs["users/mort/push/a"] && !docs["users/pirate/push/a"] && docs["users/u1/push/a"]);
  const k = docs["server/push"].pub; out.length = 0; await go(now + 900e3); assert.deepEqual(out, []); assert.equal(docs["server/push"].pub, k);
  assert.ok(!/u1|casse|mort|https/.test(logs.join(" ")), "journal sans identifiant");
});
test("essai : une seule personne, sinon refusé", async () => {
  const D1 = (u, i) => ({ name: `projects/p/databases/(default)/documents/users/${u}/push/${i}`, endpoint: "https://fcm.googleapis.com/" + i }), out = [], logs = [];
  const go = devs => essai({ db: { get: async () => ({ pub: "P", priv: "p", k: "P" }), devices: async () => devs }, webpush: { sendNotification: async s => out.push(s.endpoint) }, log: x => logs.push(x) });
  assert.equal(await go([]), 0); assert.equal(await go([D1("u1", "a"), D1("u1", "b")]), 2);
  await assert.rejects(go([D1("u1", "a"), D1("u2", "b")]), /refusé/); assert.equal(out.length, 2);
  assert.ok(!/u1|https/.test(logs.join(" ")));
});
test("topic en base64url valide ; raison d'un échec sans adresse", () => {
  for (const k of ["note", "shared", "rec", "bud", "essai"]) assert.match(sujet(k), /^([\w-]{4}){1,8}$/);
  assert.equal(cause({ statusCode: 400, body: "<b>bad</b> https://fcm.googleapis.com/x " + "a".repeat(80) }).trim(), "400 bad … …");
});
