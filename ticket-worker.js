/* Lecture d'un ticket, à part du reste de l'appli pour ne pas figer l'écran. Rien n'est envoyé : la photo est lue ici, puis effacée.
   Reçoit { base } (préparer le lecteur) ou { px, w, h } (points de la photo). Renvoie { p } (téléchargement), { pret }, { r } (résultat) ou { err }.
   Seuls magasin, total, date et articles sortent d'ici : ni les lignes lues, ni aucun numéro (carte, téléphone, SIRET). */
"use strict";
const LECTEUR = "rat-lecteur-1";                                               // cache du lecteur : gardé d'une mise à jour de l'appli à l'autre (voir sw.js)
const TAILLES = { "ort-wasm-simd-threaded.wasm": 12361745, "reperer.onnx": 4826518, "lire.onnx": 8042023 };
let prepare = null, reperer, lireLignes, CAR;

async function fichier(base, nom, avance) {
  const url = base + nom, c = self.caches ? await caches.open(LECTEUR).catch(() => null) : null;
  const deja = c && await c.match(url); if (deja) { avance(TAILLES[nom] || 0); return deja.arrayBuffer(); }
  const r = await fetch(url); if (!r.ok) throw new Error("lecteur " + r.status);
  const morceaux = [], lu = r.body.getReader(); let n = 0;
  for (;;) { const { done, value } = await lu.read(); if (done) break; morceaux.push(value); n += value.length; avance(value.length); }
  const tout = new Uint8Array(n); let o = 0; for (const m of morceaux) { tout.set(m, o); o += m.length; }
  if (TAILLES[nom] && n !== TAILLES[nom]) throw new Error("lecteur incomplet");
  if (c) await c.put(url, new Response(tout, { headers: { "Content-Type": r.headers.get("Content-Type") || "application/octet-stream" } })).catch(() => {});
  return tout.buffer;
}
async function preparer(base) {
  const total = Object.values(TAILLES).reduce((a, b) => a + b, 0); let recu = 0, dit = -1;
  const avance = n => { recu += n; const p = Math.min(99, Math.floor(recu / total * 100)); if (p !== dit) { dit = p; postMessage({ p }); } };
  importScripts(base + "ort.wasm.min.js");
  const [wasm, a, b, car] = await Promise.all(["ort-wasm-simd-threaded.wasm", "reperer.onnx", "lire.onnx", "caracteres.json"].map(n => fichier(base, n, avance)));
  CAR = JSON.parse(new TextDecoder().decode(car));
  ort.env.logLevel = "error"; ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = wasm; ort.env.wasm.wasmPaths = { mjs: base + "ort-wasm-simd-threaded.mjs" };
  const opt = { executionProviders: ["wasm"], logSeverityLevel: 3 };
  reperer = await ort.InferenceSession.create(new Uint8Array(a), opt);
  lireLignes = await ort.InferenceSession.create(new Uint8Array(b), opt);
}

/* ---------- 1. repérer les lignes de texte ---------- */
const borne = (v, a, b) => v < a ? a : v > b ? b : v;
// remplit un tableau (bleu, vert, rouge à la suite) en prenant les points de la photo le long de deux axes
function prendre(im, ox, oy, ux, uy, vx, vy, W, H, large, moy, ec) {
  const d = new Float32Array(3 * large * H), { px, w, h } = im, n = large * H;
  const pas = Math.max(1, Math.min(3, Math.round(Math.hypot(vx, vy)))), nn = pas * pas;   // photo bien plus fine que nécessaire : moyenne de plusieurs points
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    let r = 0, g = 0, b = 0;
    for (let j = 0; j < pas; j++) for (let i = 0; i < pas; i++) {
      const a = x + (i + .5) / pas, c = y + (j + .5) / pas, X = borne(ox + a * ux + c * vx - .5, 0, w - 1), Y = borne(oy + a * uy + c * vy - .5, 0, h - 1);
      const x0 = X | 0, y0 = Y | 0, x1 = x0 + 1 < w ? x0 + 1 : x0, y1 = y0 + 1 < h ? y0 + 1 : y0, fx = X - x0, fy = Y - y0;
      const p = (y0 * w + x0) * 4, q = (y0 * w + x1) * 4, s = (y1 * w + x0) * 4, t = (y1 * w + x1) * 4, A = (1 - fx) * (1 - fy), B = fx * (1 - fy), C = (1 - fx) * fy, D = fx * fy;
      r += px[p] * A + px[q] * B + px[s] * C + px[t] * D; g += px[p + 1] * A + px[q + 1] * B + px[s + 1] * C + px[t + 1] * D; b += px[p + 2] * A + px[q + 2] * B + px[s + 2] * C + px[t + 2] * D;
    }
    const k = y * large + x; d[k] = (b / nn / 255 - moy[0]) / ec[0]; d[k + n] = (g / nn / 255 - moy[1]) / ec[1]; d[k + 2 * n] = (r / nn / 255 - moy[2]) / ec[2];
  }
  return d;
}
// plus petit rectangle (penché ou non) autour de points : { cx, cy, a (angle), l, h }
function rectangle(P) {
  P.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const tour = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), demi = L => { const r = []; for (const p of L) { while (r.length > 1 && tour(r[r.length - 2], r[r.length - 1], p) <= 0) r.pop(); r.push(p); } r.pop(); return r; };
  const E = demi(P).concat(demi(P.slice().reverse())); if (E.length < 3) return null;
  let best = null;
  for (let i = 0; i < E.length; i++) {
    const p = E[i], q = E[(i + 1) % E.length], a = Math.atan2(q[1] - p[1], q[0] - p[0]), c = Math.cos(a), s = Math.sin(a); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const e of E) { const x = e[0] * c + e[1] * s, y = e[1] * c - e[0] * s; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const l = x1 - x0, h = y1 - y0; if (!best || l * h < best.l * best.h) { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; best = { cx: mx * c - my * s, cy: mx * s + my * c, a, l, h }; }
  }
  // angle ramené entre -45° et 45° : « l » suit alors le sens de lecture
  while (best.a > Math.PI / 4) { best.a -= Math.PI / 2; [best.l, best.h] = [best.h, best.l]; }
  while (best.a <= -Math.PI / 4) { best.a += Math.PI / 2; [best.l, best.h] = [best.h, best.l]; }
  return best;
}
// un premier regard sur toute la photo, puis un second, de plus près, sur la seule partie écrite : un long ticket est souvent petit dans la photo
async function boites(im) {
  const A = await reperage(im, { x: 0, y: 0, w: im.w, h: im.h }, 960); if (A.length < 4) return A;
  let x0 = im.w, y0 = im.h, x1 = 0, y1 = 0; const hm = A.map(r => Math.min(r.l, r.h)).sort((a, b) => a - b)[A.length >> 1];
  for (const r of A) { const c = Math.abs(Math.cos(r.a)), s = Math.abs(Math.sin(r.a)), l = (r.l * c + r.h * s) / 2, h = (r.l * s + r.h * c) / 2; x0 = Math.min(x0, r.cx - l); x1 = Math.max(x1, r.cx + l); y0 = Math.min(y0, r.cy - h); y1 = Math.max(y1, r.cy + h); }
  const mx = hm * 3, my = hm * 6; x0 = Math.max(0, x0 - mx); y0 = Math.max(0, y0 - my); x1 = Math.min(im.w, x1 + mx); y1 = Math.min(im.h, y1 + my);
  const z = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, g = Math.max(z.w, z.h), cote = Math.min(1600, g, Math.sqrt(.65e6 * g / Math.min(z.w, z.h)));
  if (cote / g < 960 / Math.max(im.w, im.h) * 1.2) return A;                   // on n'y verrait pas mieux
  const B = await reperage(im, z, cote); if (B.length < A.length * .8) return A;
  // le nom du magasin, souvent un logo étiré : un dernier regard sur le haut du ticket
  const T = { x: z.x, y: z.y, w: z.w, h: Math.min(z.h, z.w / 2) }, haut = await reperage(im, T, Math.max(320, Math.min(960, T.w * .55))), neuf = (X, Y) => X.concat(Y.filter(a => !X.some(b => Math.abs(a.cy - b.cy) < (Math.min(a.l, a.h) + Math.min(b.l, b.h)) / 2 && Math.abs(a.cx - b.cx) < (Math.max(a.l, a.h) + Math.max(b.l, b.h)) / 2)));
  return neuf(neuf(B, A), haut);   // une ligne vue seulement au premier regard est gardée
}
async function reperage(im, z, cote) {
  const k = Math.min(1, cote / Math.max(z.w, z.h)), W = Math.max(32, Math.round(z.w * k / 32) * 32), H = Math.max(32, Math.round(z.h * k / 32) * 32);
  const d = prendre(im, z.x, z.y, z.w / W, 0, 0, z.h / H, W, H, W, [.485, .456, .406], [.229, .224, .225]);
  const s = await reperer.run({ [reperer.inputNames[0]]: new ort.Tensor("float32", d, [1, 3, H, W]) }), carte = s[reperer.outputNames[0]].data;
  const vu = new Uint8Array(W * H), pile = new Int32Array(W * H), R = [], on = i => carte[i] > .3;
  for (let i0 = 0; i0 < W * H; i0++) {
    if (vu[i0] || !on(i0)) continue; let n = 0; const P = []; pile[n++] = i0; vu[i0] = 1;
    while (n) {
      const i = pile[--n], x = i % W, y = (i - x) / W; let bord = x === 0 || y === 0 || x === W - 1 || y === H - 1;
      for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (!on(j)) bord = true; else if (!vu[j]) { vu[j] = 1; pile[n++] = j; } }
      if (bord) P.push([x, y]);
    }
    if (P.length < 4) continue; const r = rectangle(P); if (!r || Math.min(r.l, r.h) < 3) continue;
    const c = Math.cos(r.a), t = Math.sin(r.a); let som = 0, nb = 0;             // confiance moyenne à l'intérieur du rectangle
    for (let y = 0; y <= r.h; y++) for (let x = 0; x <= r.l; x++) { const X = Math.round(r.cx + (x - r.l / 2) * c - (y - r.h / 2) * t), Y = Math.round(r.cy + (x - r.l / 2) * t + (y - r.h / 2) * c); if (X >= 0 && Y >= 0 && X < W && Y < H) { som += carte[Y * W + X]; nb++; } }
    if (som / nb < .6) continue;
    const e = r.l * r.h * 1.5 / (2 * (r.l + r.h)); r.l += 2 * e; r.h += 2 * e;   // le repérage est plus serré que le texte
    const fx = z.w / W, fy = z.h / H; R.push({ cx: z.x + r.cx * fx, cy: z.y + r.cy * fy, a: Math.atan2(t * fy, c * fx), l: r.l * Math.hypot(c * fx, t * fy), h: r.h * Math.hypot(t * fx, c * fy) });
    if (R.length >= 400) break;
  }
  return R;
}

/* ---------- 2. lire chaque ligne ---------- */
async function texte(im, r) {
  let { l, h, a } = r; if (h / l >= 1.5) { a -= Math.PI / 2; [l, h] = [h, l]; }
  const W = borne(Math.ceil(48 * l / h), 8, 3200), large = Math.max(64, Math.ceil(W / 16) * 16), c = Math.cos(a), s = Math.sin(a);
  const d = prendre(im, r.cx - l / 2 * c + h / 2 * s, r.cy - l / 2 * s - h / 2 * c, l / W * c, l / W * s, -h / 48 * s, h / 48 * c, W, 48, large, [.5, .5, .5], [.5, .5, .5]);
  const o = (await lireLignes.run({ [lireLignes.inputNames[0]]: new ort.Tensor("float32", d, [1, 3, 48, large]) }))[lireLignes.outputNames[0]], [, T, N] = o.dims, D = o.data;
  let avant = 0, t = "", sc = 0, n = 0;
  for (let i = 0; i < T; i++) { let m = 0, v = -1; for (let j = 0; j < N; j++) if (D[i * N + j] > v) { v = D[i * N + j]; m = j; } if (m && m !== avant && CAR[m - 1] !== undefined) { t += CAR[m - 1]; sc += v; n++; } avant = m; }
  return { t, s: n ? sc / n : 0, x: r.cx - r.l / 2 * Math.cos(r.a), x2: r.cx + r.l / 2 * Math.cos(r.a), y: r.cy, l: r.l, h: r.h, a: r.a };
}

/* ---------- 3. comprendre le ticket ---------- */
const simple = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const PRIX = /(?:^|[^\d.,])(-?\d{1,3}(?:[ .,]\d{3})+[.,]\d{2}|-?\d{1,5}\s?[.,]\s?\d{2})(?![\d%]|[.,]\d|\s?%)/g;
function prix(s) {                                                             // montants d'une ligne, en centimes ; un numéro de téléphone n'en est pas un
  const o = []; let m; s = s.replace(/\b0\s?\d(\s*[.,\/ -]\s*\d\d){4}(?!\d)/g, " ").replace(/(\d)\s*[€$£](\d\d)\b/g, "$1,$2"); s = s.replace(/(\d)[)\]}'"]\s?([.,]\d\d)\b/g, "$1$2"); PRIX.lastIndex = 0;
  while ((m = PRIX.exec(s))) { const t = m[1].replace(/\s/g, ""); o.push(Math.round(parseFloat(t.slice(0, -3).replace(/[.,]/g, "") + "." + t.slice(-2)) * 100)); PRIX.lastIndex--; }
  return o;
}
function rangees(L) {                                                          // réunit les morceaux d'une même ligne, ticket redressé
  L = L.filter(i => i.t && i.s > .5); if (!L.length) return [];
  const A = L.filter(l => l.l > l.h * 3).map(l => l.a).sort((x, y) => x - y), pente = Math.tan(A.length ? A[A.length >> 1] : 0), R = [];
  L.forEach(l => { l.v = l.y - (l.x + l.x2) / 2 * pente; }); L.sort((a, b) => a.v - b.v);
  for (const l of L) {
    const r = R.filter(r => Math.abs(r.v - l.v) < .5 * Math.min(r.h, l.h) && !r.m.some(k => Math.min(k.x2, l.x2) - Math.max(k.x, l.x) > .3 * Math.min(k.x2 - k.x, l.x2 - l.x))).pop();
    if (r) { r.m.push(l); r.v = r.m.reduce((s, k) => s + k.v, 0) / r.m.length; } else R.push({ v: l.v, h: l.h, m: [l] });
  }
  return R.sort((a, b) => a.v - b.v).map(r => ({ t: r.m.sort((a, b) => a.x - b.x).map(k => k.t).join("  "), h: Math.max(...r.m.map(k => k.h)), s: r.m.reduce((s, k) => s + k.s, 0) / r.m.length }));
}
const NON = /sous.?tot|sub.?tot|s\/total|\bht\b|hors taxe|h\.t|tva|t\.v\.a|\btax\b|taxe|vat\b|mwst|remise|discount|saving|economi|fidel|points|articles?\b|items?\b|qty|rendu|change\b|monnaie|tip\b|pourboire|gratuity|avantage/;
const FORT = /total\s*(a payer|ttc|du|t\.t\.c|eur)|net ?a ?payer|a ?payer|montant (du|reel|ttc)|amount due|balance due|grand total|total due|total amount|zu zahlen|gesamt|te betalen/;
const TOT = /\b[a-z0-9]?ota[l1i]\b|totaal|\bttc\b|summe|\bmontant\b|\bamount\b|balance|^total|t0tal|tota[il]/;
const PAYE = /carte|\bcb\b|visa|mastercard|especes|cash|sans ?contact|\bcard\b|debit|credit|amex|cheque|ticket.?rest/;
const RECU = /carte ?bancaire|sans ?contact|contactless|n.? ?autoris|autorisation|auth(orisation)? code|\bapproval|a ?conserver|ticket ?client|commercant|debit\b.*(eur|€)|[*x•#]{4,}\s?\d{3,4}|\baid\b|\btvr\b|merchant id|terminal id/;
/* Paiements, sous le total. BON = réglé autrement qu'avec son argent (bon d'achat, carte cadeau, avoir, compte client…) ; ARGENT = carte, espèces, chèque.
   PLUSTARD = avantage gagné pour une prochaine fois, ou solde d'une carte : pas un paiement */
const BON = /bons? (d.?)?achat|bons? i[mn]{1,3}ediat|\bt\.? ?rest(au|o)|conecs|bon (de )?(reduc|remise)|bon cadeau|ch(e|è)ques? ?(cadeau|lire|culture|vacances)|cheq.{0,3}cadeau|cartes? ?(cadeau|kdo|fidel)|gift ?card|voucher|\bavoir\b|lients? en comp|compte ?client|en compte|coupon|cagnott|fidelit|tickets? ?rest|titres? ?rest|\btr\b|swile|edenred|kadeos|illicado|wedoogift|glady/;
const ARGENT = /\bcb\b|^\W*(c\W?[b8]|[(il1]\W?b)\b|carte ?banc|\bcarte\b|visa|master ?card|\bamex\b|sans ?contact|\bcard\b|especes?|\bcash\b|cheques?\b|paypal|apple ?pay|google ?pay|reste a (payer|regler)|\bvirement\b/;
const PLUSTARD = /prochain|valoir|valable|cumul|solde|gagn|nouveau|disponible|restant|points|avantage|obtenu|credite|offre/;
const RENDU = /rendu|monnaie|\bchange\b|a rendre/;
const PASARTICLE = /\bdont\b|c.ntribut|prix hors|\bdeee\b|\bd3e\b|\bdea\b|eco.?(part|tax)|garantie/;
const ADR = /\b(rue|avenue|av|bd|boulevard|place|quai|chemin|route|z?ac|zi|cedex|street|st|road|rd|blvd|tel|fax|siret|siren|rcs|tva|www|http|caisse|ticket|facture|bienvenue|welcome|merci|thank|date|heure|table|serveur|client|duplicata|receipt|invoice|check|order|carte ?bancaire|sans ?contact|cb|ttc)\b|\.com|\.fr|@/;
const NUMERO = /\d[\d .\-]{5,}\d|[*•#]{2,}|x{3,}\s?\d/i;                        // numéro de carte, de téléphone, SIRET… : jamais gardé
// enseignes courantes : leur logo est souvent mal lu (« E.LeciercCD »), on accepte une ou deux lettres fausses
const ENSEIGNES = "E.Leclerc,Carrefour,Auchan,Intermarché,Super U,Hyper U,Lidl,Aldi,Monoprix,Franprix,Casino,Cora,Netto,Picard,Biocoop,Grand Frais,Leroy Merlin,Castorama,Brico Dépôt,Bricomarché,Mr Bricolage,Bricorama,Decathlon,Intersport,Action,Gifi,Ikea,Conforama,Fnac,Darty,Boulanger,Cultura,Kiabi,Jardiland,Gamm Vert,Truffaut,Sephora,Marionnaud,Nocibé,Norauto,Feu Vert,McDonald's,Burger King,Marie Blachère,KFC,H&M".split(",");
function ecart(a, b) {                                                         // lettres à changer pour retrouver a quelque part dans b
  let p = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; }
  return Math.min(...p);
}
function enseigne(N) {
  for (const n of N) {
    if (/\b(rue|avenue|av|bd|boulevard|place|quai|chemin|route)\b/.test(n)) continue;
    const lu = n.replace(/[^a-z0-9]/g, ""); let best = null; if (lu.length > 24) continue;
    for (const e of ENSEIGNES) { const m = simple(e).replace(/[^a-z]/g, ""), d = m.length < 7 ? new RegExp("(^|[^a-z])" + simple(e).replace(/[^a-z&]+/g, ".?") + "([^a-z]|$)").test(n) ? 0 : 9 : ecart(m, lu), max = m.length < 7 ? 0 : m.length < 8 ? 1 : 2; if (d <= max && (!best || d < best.d)) best = { d, e }; }
    if (best) return best.e;
  }
  return "";
}
const MOIS = ["jan", "f.v", "mars", "avr", "mai", "juin", "juil", "ao[uû]", "sep", "oct", "nov", "d.c"];
const nomPropre = s => /[a-zà-ÿ]/.test(s) ? s : s.toLowerCase().replace(/(^|[\s'’\-.&])(\p{L})/gu, (m, a, b) => a + b.toUpperCase()).replace(/ (De|Du|Des|La|Le|Les|Et|Au|Aux|En|Sur|A|À)(?= )/g, m => m.toLowerCase());
// mots qui comptent, reconnus même avec une lettre mal lue (« totel », « peyer », « erticles »)
const REPERES = ["total", "payer", "article", "articles", "montant", "especes", "immediat"];
const redresse = n => n.replace(/[a-z0-9]{4,9}/g, m => REPERES.includes(m) ? m : REPERES.find(r => r.length > 4 && Math.abs(r.length - m.length) < 2 && ecart(r, m) < 2 && ecart(m, r) < 2) || m);
const comprendre = (L, auj) => comprendreRangees(rangees(L), auj);
function comprendreRangees(R, auj) {
  const N = R.map(r => redresse(simple(r.t).replace(/\s+/g, " "))), P = R.map(r => prix(r.t)), tout = P.flat().filter(p => p > 0), max = Math.max(0, ...tout); let best = null;
  // prix écrit avec un chiffre de trop après la virgule (« 175,910 ») : on retire celui qui redonne un prix vu ailleurs sur le ticket
  N.forEach((n, i) => {
    if (P[i].length) return; const m = R[i].t.match(/(\d+)[.,](\d)(\d)(\d)\s*€?$/); if (!m) return;
    const v = [m[2] + m[3], m[2] + m[4], m[3] + m[4]].map(c => +(m[1] + c)); const p = v.find(x => tout.includes(x)); if (p) P[i] = [p];
  });
  for (let i = 0; i < R.length; i++) {
    let s = FORT.test(N[i]) ? 6 : TOT.test(N[i]) ? 4 : 0; if (!s || NON.test(N[i].replace(/total ttc|ttc/g, "").replace(P[i].length ? /\b.?ota[l1i] .{0,3} ?articles?\b/ : /$^/, ""))) continue;   // « Total 1 article 175,90 » est bien un total
    let p = P[i]; if (!p.length) for (const j of [i + 1, i - 1]) if (P[j] && P[j].length && !/[a-z]{3}/.test(N[j].replace(/eur|total/g, ""))) { p = P[j]; s -= .5; break; }
    p = p.filter(x => x > 0); if (!p.length) continue; const v = p[p.length - 1];
    s += Math.min(2, tout.filter(x => x === v).length - 1) + i / R.length + (v === max ? .8 : 0); if (!best || s > best.s) best = { s, v, i };
  }
  if (!best) for (let i = 0; i < R.length; i++) if (PAYE.test(N[i]) && !BON.test(N[i]) && P[i].length) { const v = P[i][P[i].length - 1]; if (v > 0 && (!best || v > best.v)) best = { v, i }; }
  if (!best && max) best = { v: max, i: P.findIndex(p => p.includes(max)), max: true };
  // ce qui a vraiment été payé : les bons d'achat et cartes cadeaux, notés sous le total, ne sortent pas du compte
  let bons = 0, preuve = 0;                                                      // preuve : 1 si le paiement, lu sous le total, confirme le montant
  if (best && !best.max) {
    const achats = best.v, B = [], A = []; let rendu = 0;
    for (let i = best.i + 1; i < R.length; i++) {
      const v = Math.abs(P[i].length ? P[i][P[i].length - 1] : 0); if (!v) continue;
      if (RENDU.test(N[i])) { if (!rendu) rendu = v; } else if (BON.test(N[i])) { if (!PLUSTARD.test(N[i])) B.push({ v, i }); }
      else if (ARGENT.test(N[i]) && !A.some(x => x.v === v)) A.push({ v, i });    // le même montant revient souvent sur le reçu de carte, en dessous
    }
    const som = L => L.reduce((s, x) => s + x.v, 0), b = som(B), avant = B.filter(x => !A.length || x.i < A[0].i);
    const juste = [som(A) - rendu, ...A.map(x => x.v)].find(x => x > 0 && x < achats && [b, som(avant)].includes(achats - x));   // le compte tombe rond
    if (juste) { bons = achats - juste; preuve = 1; }
    else if (avant.length && !A.some(x => x.v - rendu >= achats)) {
      if (A.length) { const x = som(A) - rendu; if (x > 0 && x < achats) bons = achats - x; }                                    // un bon mal lu : la ligne de la carte fait foi
      else {
        const der = avant[avant.length - 1].i, s = som(avant), suite = P.findIndex((p, i) => i > der && p.length && p[p.length - 1] > 0 && p[p.length - 1] < achats && !PLUSTARD.test(N[i]) && !NON.test(N[i]));
        if (s === achats) bons = achats; else if (suite >= 0 && s + P[suite][P[suite].length - 1] === achats) { bons = s; preuve = 1; }
        else if (suite >= 0 && (N[suite].match(/[a-z]/g) || []).length < 3) bons = achats - P[suite][P[suite].length - 1];   // « CB » illisible, mais son montant suit les bons
        else if (s < achats) bons = s;
      }
    }
    if (!bons && (A.some(x => x.v === achats) || A.length && som(A) - rendu === achats)) preuve = 1;
    if (bons === achats && som(avant) === achats) preuve = 1;
    // « Total 81,53 », bon immédiat, puis « Reste à payer 78,97 » : on repart du premier total pour retrouver toute la part des bons
    for (let i = 0; i < best.i; i++) {
      if (!TOT.test(N[i]) || !P[i].length) continue; const t = P[i][P[i].length - 1]; if (t <= achats) continue;
      const s = N.reduce((s, n, j) => j > i && j < best.i && BON.test(n) && P[j].length ? s + Math.abs(P[j][P[j].length - 1]) : s, 0);
      if (s && t - s === achats) { bons += s; best.v = t; break; }
    }
  }
  // articles : lignes avec un prix, au-dessus du premier total ou sous-total
  const fin = R.findIndex((r, i) => P[i].length && (TOT.test(N[i]) || /s(o|u)(us|b).?tot|s\/total/.test(N[i]))), lim = fin >= 0 ? fin : best ? best.i : R.length, art = [];
  for (let i = 0; i < lim; i++) {
    if (!P[i].length || NON.test(N[i].replace(/articles?|items?/g, "")) || PAYE.test(N[i]) || PASARTICLE.test(N[i])) continue;
    let nom = R[i].t.replace(/[€$£]/g, " ").replace(/-?\d+\s?[.,]\s?\d{2}\b|\d+[.,]\d{3}\s*$/g, " ").replace(/\s+(eur|[a-d]|\d)\s*$/i, "").replace(/^\W*(\d{1,2})\s*[xX*]?\s+(?=\D)/, "$1 × ").replace(/^1 × /, "").replace(/\s+/g, " ").trim();
    if (!/\p{L}{2}/u.test(nom) && i && !P[i - 1].length) nom = R[i - 1].t.replace(/\s+/g, " ").trim();
    if (!/\p{L}{2}/u.test(nom) || NUMERO.test(nom)) continue; art.push([nom.slice(0, 40), P[i][P[i].length - 1]]);
  }
  // un prix plus grand que le total est mal lu, souvent avec un chiffre en trop (« 1715,90 » pour 175,90) : le total permet de le retrouver
  if (best && !best.max) {
    const faux = art.filter(a => a[1] > best.v), reste = best.v - art.reduce((s, a) => a[1] > best.v ? s : s + a[1], 0); const lu = faux.length === 1 ? String(faux[0][1]) : ""; let k = 0;
    if (reste > 0) { for (const c of lu) if (c === String(reste)[k]) k++; if (lu && k === String(reste).length) faux[0][1] = reste; }
  }
  const recu = !art.length && RECU.test(N.join("\n")), hm = R.map(r => r.h).sort((a, b) => a - b)[R.length >> 1] || 1; let magasin = "", ms = -9;
  const adr = N.findIndex(n => /\b(rue|avenue|av|bd|boulevard|place|quai|chemin|route|z?ac|zi)\b/.test(n)), cp = N.findIndex(n => /^\W*(?=.*\d)[\doc]{5} +[a-z]/.test(n));           // entre la rue et le code postal, tout est adresse
  const p1 = P.findIndex(p => p.length);                                       // le nom du magasin est toujours avant le premier prix
  R.slice(0, Math.min(p1 > 0 ? p1 : 7, Math.max(3, Math.min(7, fin > 0 ? fin : 7)))).forEach((r, i) => {
    const l = (r.t.match(/\p{L}/gu) || []).length, d = (r.t.match(/\d/g) || []).length; if (l < 3 || d > l || P[i].length || NUMERO.test(r.t) || /^\W*[>(*]/.test(r.t) || cp >= 0 && i > cp || /\bt[vu]a\b/.test(N[i])) return;   // rayon (« >> Épicerie »), note (« (1) Garantie ») ou suite de l'adresse
    const s = r.h / hm * 1.5 - i * .6 - (ADR.test(N[i]) || adr >= 0 && i > adr && i <= cp ? 4 : 0) - (d > 2 ? 1 : 0); if (s > ms) { ms = s; magasin = nomPropre(r.t.replace(/\s+/g, " ").trim()).slice(0, 60); }
  });
  const ens = enseigne(N.slice(0, 8)); if (ens) magasin = ens;
  if (!ens && (cp > 0 && ms < -2 || !/[aeiouy]/.test(simple(magasin)))) magasin = "";   // rien que l'adresse : mieux vaut laisser le libellé vide
  // date : en toutes lettres d'abord (« 26 décembre 2026 », plus sûre), puis en chiffres ; un numéro de téléphone peut ressembler à une date
  let date = ""; const texteEntier = N.join("\n"), D = [];
  for (const m of texteEntier.matchAll(/\b(\d{1,2}) ?([a-z]{3,9})\.? ?(20\d\d)\b/g)) { const k = MOIS.findIndex(x => new RegExp("^" + x).test(m[2])); if (k >= 0) D.push([m[1], k + 1, m[3]]); }
  for (const m of texteEntier.matchAll(/(?<![\d./-])(\d{1,2})([/.\-])(\d{1,2})\2(20\d\d|\d\d)(?!\d|[./-]\d)/g)) D.push([m[1], m[3], m[4]]);
  for (const [a, b, c] of D) {
    const d = `${String(c).length < 3 ? "20" + c : c}-${String(b).padStart(2, "0")}-${String(a).padStart(2, "0")}`, t = Date.parse(d), j = (Date.parse(auj) - t) / 864e5;
    if (j >= 0 && j < 400 && new Date(t).toISOString().slice(0, 10) === d) { date = d; break; }   // date impossible, future ou trop ancienne : sans doute mal lue
  }
  return { magasin, total: best ? best.v - bons : 0, bons, date, articles: recu ? [] : art.slice(0, 80), recu, preuve, devine: !!(best && best.max), sous: best && !best.max ? R.length - 1 - best.i : 0 };
}

/* ---------- 4. lecture en direct : plusieurs images du même ticket réunies ---------- */
/* TOUT = rangées déjà lues, de haut en bas : { t, h, s, v } avec v = lectures vues { texte: [fois, confiance] }.
   Une image suivante confirme des rangées, ou en ajoute plus bas ou plus haut si le ticket ne tient pas dans l'image. */
let TOUT = null, perdu = false;                                               // perdu : la dernière image n'a rien de commun avec ce qui est déjà lu
const cle = t => simple(t).replace(/[^a-z0-9]/g, "");
function pareil(a, b) {                                                        // deux lectures de la même rangée ? de 0 (non) à 1
  if (a === b) return a.length > 1 ? 1 : 0; const n = Math.max(a.length, b.length), m = Math.min(a.length, b.length); if (m < 3 || m < n * .6) return 0;
  let p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; }
  const s = 1 - p[b.length] / n; return s >= .68 ? s : 0;
}
const neuve = r => ({ t: r.t, h: r.h, s: r.s, k: cle(r.t), v: { [r.t]: [1, r.s] } });
function confirme(a, b) {                                                      // garde la lecture vue le plus souvent, puis la plus sûre
  const x = a.v[b.t] || (a.v[b.t] = [0, 0]); x[0]++; x[1] = Math.max(x[1], b.s);
  const t = Object.keys(a.v).sort((m, n) => a.v[n][0] - a.v[m][0] || a.v[n][1] - a.v[m][1])[0]; a.t = t; a.s = a.v[t][1]; a.k = cle(t); return a;
}
function reunir(A, R) {
  const B = R.map(neuve); if (!A || !A.length) return B; if (B.length < 3) return A;
  const n = A.length, m = B.length, S = A.map(a => B.map(b => pareil(a.k, b.k))), D = Array.from({ length: n + 1 }, () => new Float32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) D[i][j] = Math.max(D[i + 1][j], D[i][j + 1], S[i][j] ? S[i][j] + D[i + 1][j + 1] : 0);
  const P = []; for (let i = 0, j = 0; i < n && j < m;) { if (S[i][j] && D[i][j] === Math.fround(S[i][j] + D[i + 1][j + 1])) P.push([i++, j++]); else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++; }
  perdu = P.length < 2; if (perdu) return m > n * 1.5 ? B : A;                                 // rien de commun : autre chose que ce ticket, ou première image ratée
  const conf = L => L.reduce((s, r) => s + r.s, 0) / (L.length || 1), O = []; let i0 = 0, j0 = 0;
  P.concat([[n, m]]).forEach(([i, j], k) => {
    const a = A.slice(i0, i), b = B.slice(j0, j);                              // rangées sans équivalent entre deux rangées reconnues : on n'en garde qu'un côté, pour ne rien compter deux fois
    if (k === 0 || k === P.length) O.push(...(a.length > b.length || a.length === b.length && conf(a) >= conf(b) ? a : b)); else O.push(...(!b.length || a.length > b.length || a.length === b.length && conf(a) >= conf(b) ? a : b));
    if (i < n) O.push(confirme(A[i], B[j])); i0 = i + 1; j0 = j + 1;
  });
  return O;
}
/* Le compte ne tombe pas rond : une rangée lue différemment d'une image à l'autre l'explique peut-être. On essaie les autres lectures, une ou deux à la fois. */
function resoudre(T, auj) {
  const r = comprendreRangees(T, auj); if (r.preuve || !r.sous) return r;
  const autres = []; T.forEach((a, i) => { const p = prix(a.t).join(); for (const t of Object.keys(a.v)) if (t !== a.t && prix(t).join() !== p) autres.push([i, t]); });
  const essai = L => { const U = T.slice(); for (const [i, t] of L) U[i] = { ...U[i], t }; const x = comprendreRangees(U, auj); return x.preuve ? x : null; };
  const A = autres.slice(-12); for (const a of A) { const x = essai([a]); if (x) return x; }
  for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) if (A[i][0] !== A[j][0]) { const x = essai([A[i], A[j]]); if (x) return x; }
  return r;
}
/* Où en est la lecture, de 0 à 100. 100 seulement si le montant payé est sûr : le paiement écrit sous le total le confirme,
   ou deux images de suite donnent le même montant avec la fin du ticket visible. */
let avant = null, fois = 1, calme = 0, taille = 0;
function etat(r) {
  const som = r.articles.reduce((s, x) => s + x[1], 0), achats = r.total + r.bons;
  fois = avant && achats && avant.total === r.total && avant.bons === r.bons ? fois + 1 : 1; avant = r;
  calme = TOUT.length > taille + 1 ? 0 : calme + 1; taille = TOUT.length;       // calme : images de suite sans rien de nouveau
  const compte = achats > 0 && som === achats, montant = achats > 0 && (r.preuve ? fois > 1 : fois > (r.bons ? 4 : 2) || fois > 1 && r.sous > 1 && !r.bons);
  // le haut du ticket est vu si le nom ou l'adresse du magasin est lu avant le premier prix ; sinon, quand on commence par le bas, on attend la suite
  const N = TOUT.map(a => simple(a.t).replace(/\s/g, "")), p1 = TOUT.findIndex(a => prix(a.t).length), tete = N.slice(0, p1 < 0 ? N.length : p1), haut = !!enseigne(TOUT.slice(0, Math.max(0, p1)).map(a => simple(a.t))) || tete.some(n => /^\D{0,2}\d{5}[a-z]{3}|^\W*tel\W*\d|caisse|siret|\d[/.-]\d{1,2}[/.-]\d{2}/.test(n)) || r.recu;
  const sur = r.preuve && compte || montant && haut && calme >= 1;
  if (!haut && !compte) r.magasin = "";                                       // au milieu d'un ticket, la première ligne n'est pas le magasin
  const n = (TOUT.length > 4 ? 10 : 0) + (r.magasin ? 10 : 0) + (r.date ? 10 : 0) + (achats ? 30 : 0) + (r.preuve ? 20 : 0) + (compte ? 15 : 0);
  return { n: sur ? 100 : n, sur: !!sur, haut, perdu, attend: montant && !haut && calme >= 2 };
}

onmessage = async e => {
  const m = e.data;
  try {
    if (m.base) { prepare = prepare || preparer(m.base); await prepare; return postMessage({ pret: 1 }); }
    if (m.neuf) { TOUT = avant = null; fois = 1; calme = taille = 0; perdu = false; return; }
    await prepare; const im = { px: m.px, w: m.w, h: m.h }, L = [], B = (await boites(im)).filter(r => Math.max(r.l, r.h) > 1.25 * Math.min(r.l, r.h));   // un chiffre isolé (code de TVA) n'apprend rien
    if (m.direct && B.length < 5) { im.px.fill(0); return postMessage({ r: null, vide: 1 }); }                                             // pas de ticket devant l'appareil
    for (let i = 0; i < B.length; i++) { L.push(await texte(im, B[i])); if (m.direct && i % 4 === 3) postMessage({ k: (i + 1) / B.length }); }
    im.px.fill(0);                                                             // la photo ne reste nulle part, pas même en mémoire
    if (!m.direct) return postMessage({ r: comprendre(L, m.auj) });
    TOUT = reunir(TOUT, rangees(L)); const r = resoudre(TOUT, m.auj); if (r.devine) r.total = 0;   // aucun total vu : le plus grand prix ne le remplace pas, la suite du ticket arrive
    const et = etat(r); if (et.sur) TOUT = null;
    postMessage({ r, etat: et });
  } catch (x) { postMessage({ err: String(x && x.message || x) }); }
};
