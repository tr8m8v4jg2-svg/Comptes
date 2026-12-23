const test = require("node:test"), assert = require("node:assert"), webpush = require("web-push"), crypto = require("crypto");
const { a, cause, decide, hostOk, partage, passage, sujet } = require("./envoi.js");
const at = s => Date.parse(s), D = x => ({ note: "", shared: false, tz: "Europe/Paris", ...x });
const R = (d, now, o) => decide(D(d), { now: at(now), lastSync: 0, ...o }), K = (...x) => R(...x).kinds, DU = (...x) => R(...x).patch.du;

test("heure locale, changements d'heure compris", () => {
  const i = (...x) => new Date(a(...x)).toISOString().slice(0, 16);
  assert.equal(i("2026-12-23", 19, "Europe/Paris"), "2026-12-23T18:00"); assert.equal(i("2026-07-23", 19, "Europe/Paris"), "2026-07-23T17:00");
  assert.equal(i("2027-03-28", 10, "Europe/Paris"), "2027-03-28T08:00"); assert.equal(i("2026-10-25", 19, "Europe/Paris"), "2026-10-25T18:00");
  assert.equal(i("2026-12-23", 19, "America/Guadeloupe"), "2026-12-23T23:00"); assert.equal(i("2026-12-23", 19, "Pacific/Auckland"), "2026-12-23T06:00");
  assert.equal(i("2026-12-23", 19, "n'importe quoi"), "2026-12-23T18:00");
});
test("rappel de 19 h : à l'heure, une fois par jour, prochain examen le lendemain", () => {
  const d = { note: "day" };
  assert.deepEqual(K(d, "2026-12-23T17:59:59Z"), []); assert.equal(DU(d, "2026-12-23T17:59:59Z"), "2026-12-23T18:00:00.000Z");
  assert.deepEqual(K(d, "2026-12-23T18:00:00Z"), ["note"]); assert.equal(DU(d, "2026-12-23T18:00:00Z"), "2026-12-24T18:00:00.000Z");
  assert.deepEqual(K({ ...d, lastNote: "2026-12-23" }, "2026-12-23T18:20:00Z"), []); assert.deepEqual(K(d, "2026-12-23T22:30:00Z"), []);
  assert.deepEqual(K(d, "2026-12-23T18:00:00Z", { lastSync: at("2026-12-23T08:00:00Z") }), []);                     // déjà noté
  assert.equal(DU(d, "2026-12-23T18:00:00Z", { lastSync: at("2026-12-23T08:00:00Z") }), "2026-12-24T18:00:00.000Z");
  assert.deepEqual(K(d, "2026-12-23T18:00:00Z", { lastSync: at("2026-12-22T22:00:00Z") }), ["note"]);
  assert.deepEqual(K({ note: "week" }, "2026-12-23T18:00:00Z"), []); assert.equal(DU({ note: "week" }, "2026-12-23T18:00:00Z"), "2026-12-27T18:00:00.000Z");
  assert.deepEqual(K({ note: "week" }, "2026-12-27T18:00:00Z"), ["note"]); assert.equal(DU({ note: "week" }, "2026-12-27T18:00:00Z"), "2027-01-03T18:00:00.000Z");
});
test("dépense récurrente : la veille dès 10 h", () => {
  const d = { rec: "2026-12-24,2027-01-01" };
  assert.deepEqual(K(d, "2026-12-23T08:00:00Z"), []); assert.equal(DU(d, "2026-12-23T08:00:00Z"), "2026-12-23T09:00:00.000Z");
  const r = R(d, "2026-12-23T09:00:00Z"); assert.deepEqual(r.kinds, ["rec"]); assert.equal(r.patch.du, "2026-12-31T09:00:00.000Z");
  assert.deepEqual(K({ ...d, ...r.patch }, "2026-12-23T12:00:00Z"), []); assert.deepEqual(K({ ...d, ...r.patch }, "2026-12-31T09:00:00Z"), ["rec"]);
  assert.equal(DU({ ...d, lastRec: "2026-12-31" }, "2026-12-31T09:00:00Z"), "9"); assert.equal(DU({ rec: "" }, "2026-12-23T09:00:00Z"), "9");
  assert.deepEqual(K({ ...d, note: "day" }, "2026-12-23T18:00:00Z"), ["note", "rec"]);
});
test("compte partagé : pas la nuit, une fois par heure, pas ce qui a été vu", () => {
  const v = at("2026-12-23T12:00:00Z"), d = { shared: true, att: "S=" + v };
  const r = R(d, "2026-12-23T12:05:00Z"); assert.deepEqual(r.kinds, ["shared"]); assert.equal(r.patch.att, ""); assert.equal(r.patch.du, "9");
  assert.deepEqual(K(d, "2026-12-23T12:05:00Z", { vu: new Map([["S", v]]) }), []); assert.deepEqual(K(d, "2026-12-23T12:05:00Z", { vu: new Map([["S", v - 1]]) }), ["shared"]);
  const h = R({ ...d, lastShared: String(at("2026-12-23T11:30:00Z")) }, "2026-12-23T12:05:00Z"); assert.deepEqual(h.kinds, []); assert.equal(h.patch.du, "2026-12-23T12:30:00.000Z"); assert.equal(h.patch.att, d.att);
  const n = R(d, "2026-12-23T22:30:00Z"); assert.deepEqual(n.kinds, []); assert.equal(n.patch.du, "2026-12-24T07:00:00.000Z");
  assert.equal(DU(d, "2026-12-23T03:00:00Z"), "2026-12-23T07:00:00.000Z"); assert.deepEqual(K({ ...d, ...n.patch }, "2026-12-24T07:00:00Z"), ["shared"]);
  const o = R({ ...d, shared: false }, "2026-12-23T12:05:00Z"); assert.deepEqual(o.kinds, []); assert.equal(o.patch.att, "");
});
test("un examen fait toujours avancer la date du suivant", () => {
  for (let t = at("2026-10-24T00:00:00Z"); t < at("2026-10-27T00:00:00Z"); t += 7 * 60e3) for (const tz of ["Europe/Paris", "America/St_Johns", "Asia/Kolkata"]) {
    const du = decide(D({ tz, note: "day", shared: true, att: "S=5", rec: "2026-10-26,2026-10-27", lastShared: String(t - 60e3) }), { now: t, lastSync: 0 }).patch.du;
    assert.ok(du > new Date(t).toISOString(), tz + " " + new Date(t).toISOString() + " " + du);
  }
});
test("seuls les services de notifications sont appelés", () => {
  for (const u of ["https://fcm.googleapis.com/fcm/send/x", "https://web.push.apple.com/x", "https://updates.push.services.mozilla.com/wpush/v2/x", "https://db5p.notify.windows.com/w/?token=x"]) assert.ok(hostOk(u), u);
  for (const u of ["http://fcm.googleapis.com/x", "https://fcm.googleapis.com.evil.io/x", "https://evilpush.apple.com/x", "https://127.0.0.1/x", "https://fcm.googleapis.com:8443/x", "", undefined]) assert.ok(!hostOk(u), String(u));
});

function monde() {
  const dev = crypto.createECDH("prime256v1"); dev.generateKeys();
  const keys = { p256dh: dev.getPublicKey("base64url"), auth: crypto.randomBytes(16).toString("base64url") }, docs = {}, out = [], logs = [], P = "projects/p/databases/(default)/documents/"; let v = 0, lus = 0;
  const id = d => d.name.slice(P.length);
  const db = {
    get: async p => { lus++; if (p.includes("casse")) throw new Error("Firestore 500"); return docs[p] || null; },
    list: async p => { const l = Object.keys(docs).filter(k => k.startsWith(p + "/")).map(k => ({ ...docs[k] })); lus += l.length || 1; return l; },
    dus: async (now, n) => { const l = Object.values(docs).filter(d => /\/push\//.test(d.name || "") && d.du && d.du <= new Date(now).toISOString()).sort((x, y) => x.du < y.du ? -1 : 1).slice(0, n).map(d => ({ ...d })); lus += l.length || 1; return l; },
    create: async (p, o) => docs[p] = o, put: async (p, o) => docs[p] = o, del: async n => delete docs[n.slice(P.length)],
    patch: async (d, o) => { const x = docs[id(d)]; if (!x || x.updateTime !== d.updateTime) return false; Object.assign(x, o, { updateTime: "v" + ++v }); return true; },
  };
  const wp = { generateVAPIDKeys: webpush.generateVAPIDKeys, sendNotification: async (s, body, o) => { const q = webpush.generateRequestDetails(s, body, o); assert.ok(q.body.length && /^vapid /.test(q.headers.Authorization)); if (s.endpoint.endsWith("mort")) throw Object.assign(new Error(), { statusCode: 410 }); out.push(s.endpoint.split("/").pop() + ":" + JSON.parse(body).tag); } };
  return { docs, out, logs, db, lus: () => { const n = lus; lus = 0; return n; },
    add: (u, i, x) => docs[`users/${u}/push/${i}`] = { name: P + `users/${u}/push/${i}`, updateTime: "v" + ++v, endpoint: "https://web.push.apple.com/" + u, ...keys, note: "day", shared: false, tz: "Europe/Paris", du: "0", ...x },
    go: s => { out.length = 0; return passage({ db, webpush: wp, now: at(s), log: x => logs.push(x) }); } };
}

test("passages : clés, envoi, adresses mortes, pannes, lectures", async () => {
  const m = monde(); m.add("u1", "a"); m.add("mort", "a"); m.add("casse", "a"); m.add("pirate", "a", { endpoint: "https://10.0.0.1/" });
  let n = await m.go("2026-12-23T12:00:00Z"); assert.equal(n.envoyes, 0); assert.ok(!m.docs["users/pirate/push/a"]);
  const k = m.docs["server/push"].pub; assert.equal(m.docs["stats/push"].k, k); m.lus();
  await m.go("2026-12-23T12:05:00Z"); assert.equal(m.lus(), 1, "rien à examiner : une seule lecture");
  n = await m.go("2026-12-23T18:00:02Z"); assert.deepEqual(m.out, ["u1:note"]); assert.equal(n.echecs, 1); assert.ok(!m.docs["users/mort/push/a"]);
  await m.go("2026-12-23T18:05:02Z"); assert.deepEqual(m.out, []); await m.go("2026-12-24T18:00:02Z"); assert.deepEqual(m.out, ["u1:note"]);
  assert.equal(m.docs["server/push"].pub, k); assert.ok(!/u1|casse|mort|https/.test(m.logs.join(" ")), "journal sans identifiant");
});
test("450 appareils le même soir : tous servis une fois", async () => {
  const m = monde(); for (let i = 0; i < 450; i++) m.add("p" + i, "a", { du: "2026-12-23T18:00:00.000Z" });
  await m.go("2026-12-23T18:00:02Z"); assert.equal(m.out.length, 450); assert.equal(new Set(m.out).size, 450); assert.ok(m.lus() < 1000);
});
test("choix modifié pendant l'examen : rien n'est envoyé, relu ensuite", async () => {
  const m = monde(); m.add("u1", "a", { du: "2026-12-23T18:00:00.000Z" }); const p = m.db.patch; m.db.patch = async (d, o) => { m.docs["users/u1/push/a"].updateTime = "autre"; m.db.patch = p; return p(d, o); };
  await m.go("2026-12-23T18:00:02Z"); assert.deepEqual(m.out, []); await m.go("2026-12-23T18:05:02Z"); assert.deepEqual(m.out, ["u1:note"]);
});
test("partage : l'autre membre seulement, sauf s'il l'a déjà vu", async () => {
  const m = monde(), W = (by, s) => partage({ db: m.db, sid: "S", by, version: at(s), now: at(s) }); m.docs["shares/S"] = { members: ["u1", "u2"] };
  for (const u of ["u1", "u2"]) m.add(u, "a", { note: "", shared: true, du: "9" }); m.add("u2", "b", { note: "", shared: false, du: "9" });
  assert.equal(await W("u1", "2026-12-23T12:00:00Z"), 1); await m.go("2026-12-23T12:03:00Z"); assert.deepEqual(m.out, []);
  await m.go("2026-12-23T12:05:00Z"); assert.deepEqual(m.out, ["u2:shared"]); await m.go("2026-12-23T12:10:00Z"); assert.deepEqual(m.out, []);
  await W("u1", "2026-12-23T14:00:00Z"); m.docs["users/u2/push/b"].vu = "S=2026-12-23T14:00:00.123456Z"; await m.go("2026-12-23T14:05:00Z"); assert.deepEqual(m.out, [], "vu sur son autre appareil");
  assert.equal(await W(undefined, "2026-12-23T15:00:00Z"), 0); assert.equal(await W("u1", "2026-12-23T15:00:00Z"), 1); m.docs["users/u2/push/a"].shared = false; await m.go("2026-12-23T15:05:00Z"); assert.deepEqual(m.out, []);
});
test("topic en base64url valide ; raison d'un échec sans adresse", () => {
  for (const k of ["note", "shared", "rec"]) assert.match(sujet(k), /^([\w-]{4}){1,8}$/);
  assert.equal(cause({ statusCode: 400, body: "<b>bad</b> https://fcm.googleapis.com/x " + "a".repeat(80) }), "400 bad … …");
});
