// node --test : faux Google, faux serveur d'e-mail, vrai déroulé
import test from "node:test"; import assert from "node:assert/strict"; import { generateKeyPairSync } from "node:crypto";
import srv, { Compteur, REGLES, nouveauCode } from "./index.js";
const pem = generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey.export({ type: "pkcs8", format: "pem" });
let smtp = [], demandes = [];
globalThis.fetch = async (u, o) => {
  if (u.includes("oauth2")) return Response.json({ access_token: "jeton" });
  const b = JSON.parse(o.body); demandes.push([u.split(":").pop(), b]); assert.equal(o.headers.Authorization, "Bearer jeton");
  if (u.endsWith("lookup")) return Response.json(b.email[0] === "camille@exemple.fr" ? { users: [{ localId: "u1" }] } : {});
  return Response.json({ oobLink: "https://x.fr/__/auth/action?mode=resetPassword&oobCode=AUTO-1&apiKey=k" });
};
const faux = () => {
  let ctl, data = false, buf = ""; const D = new TextDecoder(), E = new TextEncoder(), mail = { lignes: [] }; smtp.push(mail); let auth = 0;
  return { readable: new ReadableStream({ start(c) { ctl = c; c.enqueue(E.encode("220-bon")); c.enqueue(E.encode("jour\r\n220 pret\r\n")); } }), close: async () => {},
    writable: new WritableStream({ write(v) { buf += D.decode(v); if (data) { if (buf.endsWith("\r\n.\r\n")) { mail.corps = buf; buf = ""; data = false; ctl.enqueue(E.encode("250 ok\r\n")); } return; }
      const l = buf.trim(); buf = ""; mail.lignes.push(l); const r = l.startsWith("EHLO") ? "250-a\r\n250 b" : l === "AUTH LOGIN" ? "334 x" : l === "DATA" ? (data = true, "354 go") : l === "QUIT" ? "221 bye" : /^(MAIL|RCPT)/.test(l) ? "250 ok" : ++auth === 1 ? "334 y" : "235 ok"; ctl.enqueue(E.encode(r + "\r\n")); } }) };
};
function monde() {
  const bacs = {}; smtp = []; demandes = [];
  const env = { FIREBASE_SERVICE_ACCOUNT: JSON.stringify({ client_email: "a@b", private_key: pem }), SMTP_MOTDEPASSE: "secret", SMTP_SERVEUR: "x", CONNECT: faux,
    COMPTEUR: { idFromName: n => n, get: n => ({ fetch: (u, o) => { if (!bacs[n]) { const m = new Map(); bacs[n] = new Compteur({ blockConcurrencyWhile: f => f(), storage: { get: async k => structuredClone(m.get(k)), put: async o => { for (const k in o) m.set(k, structuredClone(o[k])); }, delete: async k => m.delete(k), deleteAll: async () => m.clear(), setAlarm: async () => {} } }); } return bacs[n].fetch(new Request(u, o)); } }) } };
  return async (op, corps, { ip = "1", site = "https://rat-dor.fr", method = "POST" } = {}) => {
    const att = []; const r = await srv.fetch(new Request("https://s" + op, { method, headers: { Origin: site, "CF-Connecting-IP": ip }, body: method === "POST" ? JSON.stringify(corps) : undefined }), env, { waitUntil: p => att.push(p) });
    await Promise.all(att); return { st: r.status, ...(r.status === 204 ? {} : await r.json()) };
  };
}
const C = { email: "camille@exemple.fr" }, codeDe = m => /=\?utf-8\?B\?(.+?)\?=/.exec(m.corps) && Buffer.from(/=\?utf-8\?B\?(.+?)\?=/.exec(m.corps)[1], "base64").toString().slice(0, 6);
const autre = c => c === "000000" ? "111111" : "000000";
test("parcours complet, code à usage unique", async () => {
  const q = monde(); assert.deepEqual(await q("/envoyer", { email: " Camille@Exemple.fr " }), { st: 200 }); assert.equal(smtp.length, 1);
  const m = smtp[0], code = codeDe(m); assert.match(code, /^\d{6}$/); assert.ok(m.lignes.includes("RCPT TO:<camille@exemple.fr>")); assert.ok(m.lignes.includes("MAIL FROM:<contact@rat-dor.fr>"));
  assert.ok(m.corps.split("\r\n").every(l => l.length < 200)); 
  assert.equal((await q("/verifier", { ...C, code: autre(code) })).erreur, "FAUX"); assert.deepEqual(await q("/verifier", { ...C, code }), { st: 200, autorisation: "AUTO-1" });
  assert.equal(demandes.at(-1)[1].returnOobLink, true); assert.equal((await q("/verifier", { ...C, code })).erreur, "PERIME");
});
test("adresse inconnue : même réponse, aucun e-mail", async () => { const q = monde(); assert.deepEqual(await q("/envoyer", { email: "x@y.fr" }), { st: 200 }); assert.equal(smtp.length, 0); });
test("cinq erreurs bloquent le code, même juste", async () => {
  const q = monde(); await q("/envoyer", C); const code = codeDe(smtp[0]); for (let i = 0; i < 5; i++) await q("/verifier", { ...C, code: autre(code) });
  assert.deepEqual(await q("/verifier", { ...C, code }), { st: 429, erreur: "TROP" });
});
test("code périmé, renvoi, limites", async t => {
  t.mock.timers.enable({ apis: ["Date"], now: 1.8e12 }); const q = monde(); await q("/envoyer", C); const c1 = codeDe(smtp[0]);
  assert.equal((await q("/envoyer", C)).erreur, "TROP"); t.mock.timers.tick(60e3); await q("/envoyer", C); const c2 = codeDe(smtp[1]);
  if (c1 !== c2) assert.equal((await q("/verifier", { ...C, code: c1 })).erreur, "FAUX"); t.mock.timers.tick(REGLES.duree + 1); assert.equal((await q("/verifier", { ...C, code: c2 })).erreur, "PERIME");
  for (let i = 0; i < 3; i++) { t.mock.timers.tick(60e3); assert.equal((await q("/envoyer", C)).st, 200); } t.mock.timers.tick(60e3); assert.equal((await q("/envoyer", C)).st, 429);
  for (let i = 0; i < 20; i++) await q("/envoyer", { email: `a${i}@y.fr` }, { ip: "9" }); assert.equal((await q("/envoyer", { email: "z@y.fr" }, { ip: "9" })).st, 429);
});
test("site inconnu, adresse piégée, méthode", async () => {
  const q = monde(); assert.equal((await q("/envoyer", C, { site: "https://pirate.example" })).st, 403); assert.equal((await q("/envoyer", { email: "a@b.fr>\r\nRCPT TO:<c@d.fr" })).erreur, "EMAIL");
  assert.equal((await q("/envoyer", null, { method: "OPTIONS" })).st, 204); assert.equal((await q("/autre", C)).st, 404); assert.equal(smtp.length, 0); for (let i = 0; i < 200; i++) assert.match(nouveauCode(), /^\d{6}$/);
});
test("contrôle : un exemple, seulement vers notre boîte", async () => { const q = monde(); assert.deepEqual(await q("/etat", C), { st: 200, google: true, boite: true }); assert.deepEqual(smtp[0].lignes.filter(l => /^RCPT/.test(l)), ["RCPT TO:<contact@rat-dor.fr>"]); assert.equal(codeDe(smtp[0]), "000000"); });
