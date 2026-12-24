/* Petit serveur du « Mot de passe oublié » (Cloudflare Workers, offre gratuite).
   POST /envoyer  { email }        -> envoie un code à 6 chiffres depuis contact@rat-dor.fr
   POST /verifier { email, code }  -> { autorisation } : autorisation Google à usage unique pour choisir un nouveau mot de passe
   POST /etat                      -> { google, boite } : tout marche-t-il ? Envoie un exemple à notre propre boîte
   Le nouveau mot de passe ne passe jamais ici. Secrets (jamais dans le code) : FIREBASE_SERVICE_ACCOUNT, SMTP_MOTDEPASSE. */
import { envoyerMail } from "./smtp.js";

const SITES = ["https://rat-dor.fr", "https://tr8m8v4jg2-svg.github.io"];
export const REGLES = { duree: 10 * 60e3, pause: 55e3, essais: 5, codesHeure: 5, essaisJour: 15, ipHeure: 20, totalJour: 150 };
const enc = new TextEncoder();
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
const empreinte = async s => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));

export function nouveauCode() {      // 000000 à 999999, sans biais
  const a = new Uint32Array(1); do crypto.getRandomValues(a); while (a[0] >= 4294000000); return String(a[0] % 1000000).padStart(6, "0");
}

/* Un exemplaire par adresse e-mail (et par adresse internet, et un pour le total du jour). Cloudflare traite ses demandes une par une. */
export class Compteur {
  constructor(state) { this.s = state.storage; this.state = state; }
  async fetch(req) { const a = await req.json(); return Response.json(await this.state.blockConcurrencyWhile(() => this[a.op](a))); }
  async alarm() { await this.s.deleteAll(); }
  async garder(o) { await this.s.put(o); await this.s.setAlarm(Date.now() + 25 * 3600e3); }      // tout est effacé un jour après la dernière demande
  async passer({ max, fenetre }) {      // compteur simple
    const t = Date.now(), l = ((await this.s.get("l")) || []).filter(x => t - x < fenetre);
    if (l.length >= max) return { non: true }; l.push(t); await this.garder({ l }); return {};
  }
  async creer() {
    const t = Date.now(), l = ((await this.s.get("l")) || []).filter(x => t - x < 3600e3);
    if (l.length >= REGLES.codesHeure || l.length && t - l[l.length - 1] < REGLES.pause) return { non: true };
    const code = nouveauCode(), sel = crypto.randomUUID(); l.push(t);
    await this.garder({ l, c: { h: await empreinte(sel + code), sel, fin: t + REGLES.duree, n: 0 } }); return { code };
  }
  async verifier({ code }) {
    const t = Date.now(), r = ((await this.s.get("r")) || []).filter(x => t - x < 86400e3), c = await this.s.get("c");
    if (r.length >= REGLES.essaisJour) return { erreur: "TROP" };
    if (!c || t > c.fin) return { erreur: "PERIME" };
    if (c.n >= REGLES.essais) return { erreur: "TROP" };
    if (await empreinte(c.sel + code) !== c.h) { c.n++; r.push(t); await this.garder({ c, r }); return { erreur: "FAUX" }; }
    await this.s.delete("c"); return {};
  }
}

let acces = null;      // jeton Google gardé en mémoire moins d'une heure
async function jeton(env) {
  if (acces && Date.now() < acces.fin) return acces.v;
  const k = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT), t = Math.floor(Date.now() / 1000);
  const b = u => btoa(typeof u === "string" ? u : String.fromCharCode(...new Uint8Array(u))).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
  const m = b('{"alg":"RS256","typ":"JWT"}') + "." + b(JSON.stringify({ iss: k.client_email, aud: "https://oauth2.googleapis.com/token", iat: t, exp: t + 3600, scope: "https://www.googleapis.com/auth/identitytoolkit" }));
  const der = Uint8Array.from(atob(k.private_key.replace(/-----[^-]+-----|\s/g, "")), c => c.charCodeAt(0));
  const cle = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: m + "." + b(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", cle, enc.encode(m))) }) });
  if (!r.ok) throw new Error("accès Google refusé " + r.status);
  acces = { v: (await r.json()).access_token, fin: Date.now() + 50 * 60e3 }; return acces.v;
}
async function google(env, op, corps) {
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/projects/rat-d-or/accounts:${op}`, { method: "POST", headers: { Authorization: "Bearer " + await jeton(env), "Content-Type": "application/json" }, body: JSON.stringify(corps) });
  if (!r.ok) throw new Error("Google " + op + " " + r.status); return r.json();
}

const bac = async (env, nom, a) => (await env.COMPTEUR.get(env.COMPTEUR.idFromName(nom)).fetch("https://c/", { method: "POST", body: JSON.stringify(a) })).json();
async function envoi(env, email, code) {      // après la réponse : ni le texte ni le délai ne révèlent si un compte existe
  try {
    const u = ((await google(env, "lookup", { email: [email] })).users || [])[0]; if (!u || u.disabled) return;
    if ((await bac(env, "total", { op: "passer", max: REGLES.totalJour, fenetre: 86400e3 })).non) throw new Error("limite d'envoi du jour atteinte");
    await envoyerMail(env, email, code);
  } catch (e) { console.error("envoi impossible :", e.message); }      // jamais l'adresse ni le code dans le journal
}

export default {
  async fetch(req, env, ctx) {
    const site = req.headers.get("Origin"), h = { "Access-Control-Allow-Origin": SITES.includes(site) ? site : SITES[0], "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400", Vary: "Origin", "Cache-Control": "no-store" };
    const dire = (o, status = 200) => Response.json(o, { status, headers: h }), op = new URL(req.url).pathname;
    if (!SITES.includes(site)) return dire({ erreur: "SITE" }, 403);
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
    if (req.method !== "POST" || !["/envoyer", "/verifier", "/etat"].includes(op)) return dire({ erreur: "INCONNU" }, 404);
    if (op === "/etat") {      // contrôle après mise en ligne : accès Google, et envoi d'un exemple (code 000 000) à notre propre boîte, au plus 5 par jour
      if ((await bac(env, "etat", { op: "passer", max: 5, fenetre: 86400e3 })).non) return dire({ erreur: "TROP" }, 429);
      const essai = async f => { try { await f(); return true; } catch (e) { console.error("contrôle :", e.message); return false; } };
      return dire({ google: await essai(() => google(env, "lookup", { email: ["controle@example.com"] })), boite: await essai(() => envoyerMail(env, "contact@rat-dor.fr", "000000")) });
    }
    try {
      const txt = await req.text(); let q; try { q = txt.length < 1000 ? JSON.parse(txt) : null; } catch (e) { q = null; }
      const email = String(q && q.email || "").trim().toLowerCase();
      if (email.length > 254 || !/^[^\s@<>",;:\\()[\]]+@[a-z0-9.-]+\.[a-z0-9-]{2,}$/.test(email)) return dire({ erreur: "EMAIL" }, 400);
      const ip = await empreinte("ip" + (req.headers.get("CF-Connecting-IP") || "")), qui = "m" + await empreinte(email);
      if ((await bac(env, ip, { op: "passer", max: op === "/envoyer" ? REGLES.ipHeure : REGLES.ipHeure * 3, fenetre: 3600e3 })).non) return dire({ erreur: "TROP" }, 429);
      if (op === "/envoyer") {
        const r = await bac(env, qui, { op: "creer" }); if (r.non) return dire({ erreur: "TROP" }, 429);
        ctx.waitUntil(envoi(env, email, r.code)); return dire({});
      }
      const code = String(q.code || ""); if (!/^\d{6}$/.test(code)) return dire({ erreur: "FAUX" }, 400);
      const r = await bac(env, qui, { op: "verifier", code }); if (r.erreur) return dire(r, r.erreur === "TROP" ? 429 : 400);
      const lien = (await google(env, "sendOobCode", { requestType: "PASSWORD_RESET", email, returnOobLink: true })).oobLink;
      return dire({ autorisation: new URL(lien).searchParams.get("oobCode") });
    } catch (e) { console.error("erreur :", e.message); return dire({ erreur: "SERVEUR" }, 503); }
  },
};
