"use strict";

/* ===================== Logique pure (testable) ===================== */
const DEFAULT_CATS = ["Alimentation","Logement","Transports","Loisirs","Santé","Abonnements","Shopping","Salaire","Remboursement","Autre"];
const INCOME_CATS = ["Salaire", "Remboursement"];
const TRANSFER = "Virement";

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const round2 = n => Math.round((n + Number.EPSILON) * 100) / 100 + 0; // « + 0 » évite l'affichage de -0
const pad = n => String(n).padStart(2, "0");
const ymd = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const daysIn = (y, m) => new Date(y, m, 0).getDate(); // m = 1..12
function addDays(ds, n) { const d = new Date(ds + "T12:00:00"); d.setDate(d.getDate() + n); return ymd(d); }

/* ---- Périodes ----
   Une période porte le nom du mois où elle se termine. Avec un début au 27,
   la période « 2026-12 » va du 27/11/2026 au 26/12/2026. Début au 1 = mois civil. */
const startDay = s => Math.min(28, Math.max(1, parseInt(s.settings && s.settings.periodStart, 10) || 1));
function periodKey(state, date) {
  const D = startDay(state), [y, m, d] = date.split("-").map(Number);
  if (D > 1 && d >= D) return m === 12 ? `${y + 1}-01` : `${y}-${pad(m + 1)}`;
  return `${y}-${pad(m)}`;
}
function periodRange(state, key) {
  const D = startDay(state), [y, m] = key.split("-").map(Number);
  if (D === 1) return [`${key}-01`, `${key}-${pad(daysIn(y, m))}`];
  const py = m === 1 ? y - 1 : y, pm = m === 1 ? 12 : m - 1;
  return [`${py}-${pad(pm)}-${pad(D)}`, `${key}-${pad(D - 1)}`];
}
function shiftPeriod(key, n) {
  let [y, m] = key.split("-").map(Number);
  m += n;
  while (m > 12) { m -= 12; y++; }
  while (m < 1) { m += 12; y--; }
  return `${y}-${pad(m)}`;
}
const recentPeriods = (key, n) => Array.from({ length: n }, (_, i) => shiftPeriod(key, i - (n - 1)));

/* ---- Soldes ---- */
// asOf (optionnel) : ne compte que les opérations datées au plus tard à cette date
function accountBalance(state, accId, asOf) {
  const acc = state.accounts.find(a => a.id === accId);
  if (!acc) return 0;
  return round2(acc.opening + state.transactions
    .filter(t => t.account === accId && (!asOf || t.date <= asOf))
    .reduce((s, t) => s + t.amount, 0));
}
const inTotal = a => a.inTotal !== false;   // par défaut tous les comptes comptent dans le solde total
function totalBalance(state, asOf) {
  return round2(state.accounts.filter(inTotal).reduce((s, a) => s + accountBalance(state, a.id, asOf), 0));
}
const isTransfer = t => !!t.transferId;

function monthStats(state, key) {
  let inc = 0, out = 0;
  const byCat = {};
  for (const t of state.transactions) {
    if (isTransfer(t) || periodKey(state, t.date) !== key) continue;
    if (t.amount >= 0) inc += t.amount;
    else { out += -t.amount; byCat[t.category] = round2((byCat[t.category] || 0) - t.amount); }
  }
  return { inc: round2(inc), out: round2(out), net: round2(inc - out), byCat };
}
function spentByCat(state, accId, key) {
  const res = {};
  for (const t of state.transactions) {
    if (t.account !== accId || isTransfer(t) || t.amount >= 0 || periodKey(state, t.date) !== key) continue;
    res[t.category] = round2((res[t.category] || 0) - t.amount);
  }
  return res;
}

/* ---- Opérations récurrentes ----
   rec = { id, label, amount (signé), account, category, freq: "monthly"|"weekly"|"yearly",
           day (jour du mois, mensuel/annuel), start, end (optionnel), lastDone } */
function occurrences(rec, from, to) {
  const res = [];
  const end = rec.end || "9999-12-31";
  const lo = from > rec.start ? from : rec.start;
  const hi = to < end ? to : end;
  if (lo > hi) return res;
  if (rec.freq === "weekly") {
    const loD = new Date(lo + "T12:00:00");
    let d = new Date(rec.start + "T12:00:00");
    if (d < loD) d.setDate(d.getDate() + Math.ceil(Math.round((loD - d) / 86400000) / 7) * 7);
    while (ymd(d) <= hi) { res.push(ymd(d)); d.setDate(d.getDate() + 7); }
    return res;
  }
  const [, sm] = rec.start.split("-").map(Number);
  let [y, m] = lo.split("-").map(Number);
  const [hy, hm] = hi.split("-").map(Number);
  while (y < hy || (y === hy && m <= hm)) {
    if (rec.freq === "monthly" || m === sm) {
      const ds = `${y}-${pad(m)}-${pad(Math.min(rec.day || +rec.start.slice(8), daysIn(y, m)))}`;
      if (ds >= lo && ds <= hi) res.push(ds);
    }
    if (++m > 12) { m = 1; y++; }
  }
  return res;
}
// Crée les opérations réelles pour toutes les échéances passées ou du jour. Renvoie le nombre créé.
function materialize(state, today) {
  let n = 0;
  for (const r of state.recurring) {
    const due = occurrences(r, r.start, today).filter(d => !r.lastDone || d > r.lastDone);
    for (const d of due) {
      state.transactions.push({ id: uid(), date: d, label: r.label, account: r.account, category: r.category, amount: r.amount, recurId: r.id });
      n++;
    }
    if (due.length) r.lastDone = due[due.length - 1];
  }
  return n;
}
function nextOccurrence(rec, today) {
  const o = occurrences(rec, addDays(today, 1), addDays(today, 800));
  return o[0] || null;
}

// Total des dépenses récurrentes prévues sur la période (échéances déjà passées + à venir)
function recurringTotal(state, accId, key) {
  const [ps, pe] = periodRange(state, key);
  let total = 0;
  for (const r of state.recurring) {
    if (r.amount >= 0 || (accId && r.account !== accId)) continue;
    total += -r.amount * occurrences(r, ps, pe).length;
  }
  return round2(total);
}

/* ---- Prévision de fin de période (même logique que le classeur Joris.xlsx) ----
   Report       = solde du compte la veille du début de période (si « report » activé sur le compte)
   Revenus      = revenus déjà reçus + à venir (récurrents, opérations datées dans le futur)
   Dépenses     = dépenses déjà payées + « reste à dépenser »
   Reste à dépenser, par catégorie = max(budget − déjà dépensé, dépenses à venir connues) ; sans budget : dépenses à venir connues
   Reste fin de période = Report + Revenus − Dépenses   (= ce qu'on peut encore épargner)
   Les virements entre comptes sont exclus des revenus/dépenses. */
function forecast(state, accId, key, today) {
  const acc = state.accounts.find(a => a.id === accId);
  const [ps, pe] = periodRange(state, key);
  const ref = today < ps ? addDays(ps, -1) : today > pe ? pe : today; // dernier jour « réel »
  const carry = acc && acc.carry ? accountBalance(state, accId, addDays(ps, -1)) : 0;
  let incA = 0, outA = 0, incF = 0, outF = 0, delta = 0;
  const actCat = {}, futCat = {};
  const addOut = (cat, v, fut) => { const o = fut ? futCat : actCat; o[cat] = (o[cat] || 0) + v; };
  for (const t of state.transactions) {
    if (t.account !== accId || t.date < ps || t.date > pe) continue;
    const fut = t.date > ref;
    if (fut) delta += t.amount;
    if (isTransfer(t)) continue;
    if (t.amount >= 0) { if (fut) incF += t.amount; else incA += t.amount; }
    else { const v = -t.amount; addOut(t.category, v, fut); if (fut) outF += v; else outA += v; }
  }
  const from = addDays(ref, 1) > ps ? addDays(ref, 1) : ps;
  for (const r of state.recurring) {
    if (r.account !== accId) continue;
    for (const d of occurrences(r, from, pe)) {
      delta += r.amount;
      if (r.amount >= 0) incF += r.amount; else { addOut(r.category, -r.amount, true); outF += -r.amount; }
    }
  }
  const bud = (state.budgets && state.budgets[accId]) || {};
  const periodOver = ref >= pe;
  let toSpend = 0, gap = 0, budgetTotal = 0;
  for (const c of new Set([...Object.keys(bud), ...Object.keys(actCat), ...Object.keys(futCat)])) {
    const b = bud[c] || 0, a = actCat[c] || 0, f = futCat[c] || 0;
    budgetTotal += b;
    const rest = periodOver || !b ? f : Math.max(b - a, f);
    toSpend += rest; gap += rest - f;
  }
  const inc = incA + incF, out = outA + toSpend;
  const balanceNow = accountBalance(state, accId, ref);
  return {
    carry: round2(carry), incA: round2(incA), incF: round2(incF), inc: round2(inc),
    outA: round2(outA), toSpend: round2(toSpend), out: round2(out), budgetTotal: round2(budgetTotal),
    reste: round2(carry + inc - out), balanceNow, balanceEnd: round2(balanceNow + delta - gap),
  };
}

/* ---- Import CSV ---- */
function parseAmount(s) {
  let v = String(s).trim().replace(/[€\s ]/g, "");
  if (v.includes(",") && v.includes(".")) v = v.replace(/\./g, "").replace(",", ".");
  else v = v.replace(",", ".");
  const n = parseFloat(v);
  return isNaN(n) ? null : n;
}
function parseDate(s) {
  s = String(s).trim();
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/);
  if (m) {
    const y = m[3].length === 2 ? "20" + m[3] : m[3];
    return `${y}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  }
  return null;
}
function splitCSVLine(line, sep) {
  const out = []; let cur = "", q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) { if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += c; }
    else if (c === '"') q = true;
    else if (c === sep) { out.push(cur); cur = ""; }
    else cur += c;
  }
  out.push(cur);
  return out;
}
function parseCSV(text) {
  const lines = text.replace(/^﻿/, "").split(/\r?\n/).filter(l => l.trim());
  if (!lines.length) return [];
  const sep = (lines[0].match(/;/g) || []).length >= (lines[0].match(/,/g) || []).length ? ";" : ",";
  const rows = [];
  for (const line of lines) {
    const c = splitCSVLine(line, sep);
    if (c.length < 3) continue;
    const date = parseDate(c[0]);
    const amount = parseAmount(c[c.length - 1]);
    if (!date || amount === null) continue; // ignore l'en-tête et lignes invalides
    rows.push({ date, label: c.slice(1, c.length - 1).join(" ").trim() || "Sans libellé", amount: round2(amount) });
  }
  return rows;
}
function guessCategory(label, amount) {
  const l = label.toLowerCase();
  const rules = [
    [/carrefour|leclerc|auchan|lidl|monoprix|franprix|boulang|supermarch|picard/, "Alimentation"],
    [/loyer|edf|engie|eau |assurance hab|syndic/, "Logement"],
    [/sncf|ratp|navigo|uber|essence|total|peage|péage|parking/, "Transports"],
    [/netflix|spotify|disney|canal|abonnement|free |orange|sfr|bouygues/, "Abonnements"],
    [/pharmac|docteur|medecin|médecin|mutuelle|dentiste/, "Santé"],
    [/cinema|cinéma|restaurant|resto|bar |fnac|steam/, "Loisirs"],
    [/amazon|zara|h&m|decathlon|ikea/, "Shopping"],
    [/salaire|paie|virement employeur/, "Salaire"],
  ];
  for (const [re, cat] of rules) if (re.test(l)) return cat;
  return amount >= 0 ? "Salaire" : "Autre";
}

/* ===================== État & stockage ===================== */
const KEY = "suivi-comptes-v1";
const fresh = () => ({
  accounts: [{ id: uid(), name: "Compte courant", kind: "courant", opening: 0, carry: true }],
  categories: [...DEFAULT_CATS],
  transactions: [],
  budgets: {},       // { idCompte: { catégorie: plafond mensuel } }
  recurring: [],
  settings: { periodStart: 1 },
});
let state;
function normalize(s) {
  const accounts = (s.accounts || []).map(a => ({ carry: a.kind === "courant", inTotal: true, ...a }));
  let budgets = s.budgets || {};
  // ancien format : { catégorie: montant } -> rattaché au premier compte
  if (Object.values(budgets).some(v => typeof v === "number")) budgets = accounts[0] ? { [accounts[0].id]: budgets } : {};
  return {
    categories: [...DEFAULT_CATS], ...s, accounts, budgets,
    transactions: Array.isArray(s.transactions) ? s.transactions : [],
    recurring: Array.isArray(s.recurring) ? s.recurring : [],
    settings: { periodStart: 1, ...(s.settings || {}) },
  };
}
function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.accounts) return normalize(s); } catch (e) {}
  return fresh();
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { toast("Stockage impossible"); } }

/* ===================== Interface ===================== */
if (typeof document !== "undefined") {
const $ = s => document.querySelector(s);
const eur = n => n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
const sgn = n => (n > 0 ? "+" : "") + eur(n);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const today = () => ymd(new Date()); // date locale (et non UTC)
const fmtDate = d => d.split("-").reverse().join("/");
const KINDS = { courant: "Courant", epargne: "Épargne", carte: "Carte", especes: "Espèces", invest: "Invest." };
const MONTHS = ["janv","févr","mars","avr","mai","juin","juil","août","sept","oct","nov","déc"];
const PALETTE = ["#00836a","#2f8fd8","#e69a1a","#d9433f","#8a5cf6","#12a5b8","#c2549b","#7a8699","#5f9e2f"];
const periodLabel = key => {
  const [y, m] = key.split("-").map(Number);
  const s = new Date(y, m - 1, 1).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  return s.charAt(0).toUpperCase() + s.slice(1);
};

const APP_VERSION = "11";
let viewKey;           // période affichée
let toastT;
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 2600);
}
window.toast = toast;
// Fenêtres modales maison : mêmes méthodes que <dialog> (showModal / close), sans dépendre du navigateur
document.querySelectorAll(".modal").forEach(m => {
  m.showModal = () => { m.hidden = false; document.body.style.overflow = "hidden"; };
  m.close = () => { m.hidden = true; document.body.style.overflow = ""; };
  m.addEventListener("click", e => { if (e.target === m) m.close(); });
});
// Ouvre une fenêtre modale même si showModal() est absent ou échoue
function openDlg(d) {
  try { if (typeof d.showModal === "function") { d.showModal(); return; } } catch (e) { if (d.open) return; }
  d.setAttribute("open", "");
}
// Toute erreur inattendue s'affiche à l'écran (aide au diagnostic sur téléphone)
window.addEventListener("error", e => toast("Erreur : " + e.message));
window.addEventListener("unhandledrejection", e => toast("Erreur : " + ((e.reason && e.reason.message) || e.reason)));
const accName = id => (state.accounts.find(a => a.id === id) || { name: "?" }).name;

/* ===================== Rendu ===================== */
function render() {
  renderPeriodBar(); renderDashboard(); renderFilters(); renderTransactions(); renderBudgets(); renderRecurring();
  $("#total").textContent = eur(totalBalance(state, today()));
  const nIn = state.accounts.filter(inTotal).length, nAll = state.accounts.length;
  $("#total-sub").textContent = (nIn === nAll ? "Tous les comptes" : nIn ? `${nIn} compte${nIn > 1 ? "s" : ""} sur ${nAll}` : "Aucun compte") + " ▾";
  $("#in-period-start").value = startDay(state);
}

function renderPeriodBar() {
  const [s, e] = periodRange(state, viewKey);
  $("#p-label").textContent = periodLabel(viewKey);
  $("#p-range").textContent = `du ${fmtDate(s)} au ${fmtDate(e)}`;
  $("#p-now").hidden = viewKey === periodKey(state, today());
}

function renderForecast() {
  const t = today();
  const rows = state.accounts.map(a => ({ a, f: forecast(state, a.id, viewKey, t), rec: recurringTotal(state, a.id, viewKey) }));
  const sel = rows.filter(r => inTotal(r.a));
  const tot = sel.reduce((s, r) => ({ end: s.end + r.f.balanceEnd, rec: s.rec + r.rec }), { end: 0, rec: 0 });
  const allIn = sel.length === rows.length;
  $("#forecast").innerHTML = rows.map(({ a, f, rec }) => {
    const pct = f.out > 0 ? Math.min(100, (f.outA / f.out) * 100) : 0;
    return `
    <div class="fc">
      <div class="fc-head"><b>${esc(a.name)}</b></div>
      <div class="fc-line"><span>Revenus</span><span>${eur(f.inc)}${f.incF ? ` <small>dont ${eur(f.incF)} à venir</small>` : ""}</span></div>
      <div class="fc-line"><span>Dépenses prévues</span><span>${eur(f.out)}</span></div>
      <div class="bar"><i style="width:${pct}%"></i></div>
      <div class="fc-line"><span>Déjà payé</span><span>${eur(f.outA)}</span></div>
      <div class="fc-line"><span>Reste à dépenser</span><span>${eur(f.toSpend)}</span></div>
      <div class="fc-line"><span>Dépenses récurrentes</span><span>${eur(rec)}</span></div>
      <div class="fc-line sub"><span>Solde actuel</span><span class="${f.balanceNow < 0 ? "neg" : ""}">${eur(f.balanceNow)}</span></div>
      <div class="fc-line"><span>Solde prévu fin de période</span><span class="${f.balanceEnd < 0 ? "neg" : ""}">${eur(f.balanceEnd)}</span></div>
    </div>`;
  }).join("") + (state.accounts.length > 1 && sel.length ? `
    <div class="fc fc-total">
      <div class="fc-head"><b>${allIn ? "Total tous comptes" : "Total des comptes sélectionnés"}</b></div>
      <div class="fc-line"><span>Dépenses récurrentes</span><span>${eur(round2(tot.rec))}</span></div>
      <div class="fc-line"><span>Solde prévu fin de période</span><span>${eur(round2(tot.end))}</span></div>
    </div>` : "");
}

function renderDashboard() {
  const t0 = today();
  $("#accounts").innerHTML = state.accounts.map(a => {
    const b = accountBalance(state, a.id, t0);
    return `<button class="card" data-acc="${a.id}"><small>${esc(KINDS[a.kind] || a.kind)}</small>${esc(a.name)}<strong class="${b < 0 ? "neg" : ""}">${eur(b)}</strong></button>`;
  }).join("");
  renderForecast();

  renderSuivi();
}

/* Suivi (bas de l'accueil) : son propre filtre de période */
function suiviOptions() {
  const keys = new Set([periodKey(state, today()), viewKey]);
  state.transactions.forEach(t => keys.add(periodKey(state, t.date)));
  const list = [...keys].sort().reverse().slice(0, 18);
  return `<option value="top">Période affichée en haut</option>
    <option value="m3">3 dernières périodes</option>
    <option value="m6">6 dernières périodes</option>
    <option value="m12">12 dernières périodes</option>
    <option value="all">Toutes les périodes</option>
    <optgroup label="Une seule période">${list.map(k => `<option value="p:${k}">${periodLabel(k)}</option>`).join("")}</optgroup>`;
}
function suiviKeys(v) {
  if (v.startsWith("p:")) return [v.slice(2)];
  if (/^m\d+$/.test(v)) return recentPeriods(viewKey, parseInt(v.slice(1), 10));
  if (v === "all") {
    const ks = state.transactions.map(t => periodKey(state, t.date)).concat(viewKey).sort();
    const out = [];
    for (let k = ks[0]; k <= ks[ks.length - 1] && out.length < 60; k = shiftPeriod(k, 1)) out.push(k);
    return out;
  }
  return [viewKey];
}
function renderSuivi() {
  const sel = $("#s-range"), prev = sel.value || "top";
  sel.innerHTML = suiviOptions();
  sel.value = [...sel.options].some(o => o.value === prev) ? prev : "top";
  const keys = suiviKeys(sel.value);
  const stats = keys.map(k => ({ k, ...monthStats(state, k) }));
  const inc = round2(stats.reduce((s, x) => s + x.inc, 0)), out = round2(stats.reduce((s, x) => s + x.out, 0)), net = round2(inc - out);
  $("#s-info").textContent = keys.length > 1
    ? `${keys.length} périodes · du ${fmtDate(periodRange(state, keys[0])[0])} au ${fmtDate(periodRange(state, keys[keys.length - 1])[1])}`
    : `du ${fmtDate(periodRange(state, keys[0])[0])} au ${fmtDate(periodRange(state, keys[0])[1])}`;
  $("#kpi-in").textContent = eur(inc);
  $("#kpi-out").textContent = eur(out);
  const nt = $("#kpi-net"); nt.textContent = eur(net); nt.className = net >= 0 ? "pos" : "neg";

  const byCat = {};
  stats.forEach(x => Object.entries(x.byCat).forEach(([c, v]) => byCat[c] = round2((byCat[c] || 0) + v)));
  const entries = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
  $("#cat-chart").innerHTML = entries.length
    ? entries.map(([c, v], i) => `<div class="bar-row"><div class="bar-head"><span>${esc(c)}</span><b>${eur(v)}</b></div><div class="bar"><i style="width:${(v / entries[0][1]) * 100}%;background:${PALETTE[i % PALETTE.length]}"></i></div></div>`).join("")
    : `<div class="empty">Aucune dépense sur cette sélection</div>`;

  const shown = (keys.length === 1 ? recentPeriods(keys[0], 6) : keys.slice(-12)).map(m => ({ m, ...monthStats(state, m) }));
  const n = shown.length, max = Math.max(1, ...shown.flatMap(x => [x.inc, x.out]));
  const W = 320, H = 150, bw = Math.min(16, Math.floor(W / (n + 1) / 3)), gap = (W - n * bw * 2) / (n + 1);
  let svg = `<svg viewBox="0 0 ${W} ${H + 22}" width="100%" role="img" aria-label="Revenus et dépenses par période">`;
  shown.forEach((x, i) => {
    const x0 = gap + i * (bw * 2 + gap);
    const hi = (x.inc / max) * H, ho = (x.out / max) * H, mn = MONTHS[parseInt(x.m.slice(5), 10) - 1];
    svg += `<rect x="${x0}" y="${H - hi}" width="${bw}" height="${hi}" rx="2" fill="var(--pos)"/>`;
    svg += `<rect x="${x0 + bw}" y="${H - ho}" width="${bw}" height="${ho}" rx="2" fill="var(--neg)"/>`;
    svg += `<text x="${x0 + bw}" y="${H + 15}" text-anchor="middle">${n > 8 ? mn[0].toUpperCase() : mn}</text>`;
  });
  svg += `</svg><div class="muted small">Vert : revenus · Rouge : dépenses</div>`;
  $("#trend-chart").innerHTML = svg;
}
$("#s-range").addEventListener("change", renderSuivi);

function renderFilters() {
  const fa = $("#f-account"), fc = $("#f-category");
  const va = fa.value, vc = fc.value;
  fa.innerHTML = `<option value="">Tous les comptes</option>` + state.accounts.map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join("");
  fc.innerHTML = `<option value="">Toutes catégories</option>` + [...state.categories, TRANSFER].map(c => `<option>${esc(c)}</option>`).join("");
  fa.value = va; fc.value = vc;
}

function renderTransactions() {
  const q = $("#f-search").value.trim().toLowerCase();
  const fa = $("#f-account").value, fc = $("#f-category").value, fp = $("#f-period").value;
  const list = state.transactions
    .filter(t => (!q || t.label.toLowerCase().includes(q)) && (!fa || t.account === fa) && (!fc || t.category === fc) && (fp !== "period" || periodKey(state, t.date) === viewKey))
    .sort((a, b) => b.date.localeCompare(a.date) || (b.id > a.id ? 1 : -1));
  const sum = round2(list.filter(t => !isTransfer(t)).reduce((s, t) => s + t.amount, 0));
  $("#tx-summary").textContent = `${list.length} opération(s) · total ${eur(sum)}`;
  const t0 = today();
  $("#tx-list").innerHTML = list.length
    ? list.map(t => `<li data-tx="${t.id}"><div class="l"><b>${t.recurId ? "↻ " : ""}${esc(t.label)}</b><small>${fmtDate(t.date)}${t.date > t0 ? " (à venir)" : ""} · ${esc(accName(t.account))} · ${esc(t.category)}</small></div><div class="r ${t.amount >= 0 ? "pos" : "neg"}">${t.amount >= 0 ? "+" : ""}${eur(t.amount)}</div></li>`).join("")
    : `<li class="empty">Aucune opération</li>`;
}

function renderBudgets() {
  const sel = $("#b-account"), prev = sel.value;
  sel.innerHTML = state.accounts.map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join("");
  sel.value = state.accounts.some(a => a.id === prev) ? prev : (state.accounts[0] || {}).id;
  const accId = sel.value;
  if (!accId) { $("#budgets").innerHTML = ""; return; }
  const bud = state.budgets[accId] || {}, spent = spentByCat(state, accId, viewKey);
  const cats = state.categories.filter(c => !INCOME_CATS.includes(c));
  const budgeted = cats.filter(c => bud[c] > 0);
  const totB = budgeted.reduce((s, c) => s + bud[c], 0), totS = budgeted.reduce((s, c) => s + (spent[c] || 0), 0);
  const hors = cats.filter(c => !(bud[c] > 0)).reduce((s, c) => s + (spent[c] || 0), 0);
  $("#budget-total").innerHTML = `Prévu <b>${eur(round2(totB))}</b> · Réel <b>${eur(round2(totS))}</b> · Reste <b class="${totB - totS < 0 ? "neg" : "pos"}">${eur(round2(totB - totS))}</b>${hors ? `<br><span class="muted">Hors budget : ${eur(round2(hors))}</span>` : ""}`;
  $("#budgets").innerHTML = cats.map(c => {
    const limit = bud[c] || 0, s = spent[c] || 0;
    const pct = limit ? Math.min(100, (s / limit) * 100) : 0;
    const cls = !limit ? "" : s > limit ? "over" : pct >= 80 ? "warn" : "";
    return `<div class="budget-row"><div class="bar-head"><span>${esc(c)}</span><input type="number" min="0" step="0.01" inputmode="decimal" data-budget="${esc(c)}" value="${limit || ""}" placeholder="Prévu €"></div><div class="bar"><i class="${cls}" style="width:${pct}%"></i></div><div class="muted small">Réel ${eur(s)}${limit ? ` · Reste ${eur(round2(limit - s))}${s > limit ? " (dépassé)" : ""}` : ""}</div></div>`;
  }).join("");
  $("#cat-manage").innerHTML = state.categories.map(c => `<span class="chip">${esc(c)}<button data-delcat="${esc(c)}" aria-label="Supprimer ${esc(c)}">×</button></span>`).join("");
}

/* ===================== Navigation ===================== */
document.querySelectorAll(".tabs button").forEach(b => b.onclick = () => {
  document.querySelectorAll(".tabs button").forEach(x => x.classList.toggle("active", x === b));
  document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === "view-" + b.dataset.view));
  window.scrollTo(0, 0);
});
["#f-search", "#f-account", "#f-category", "#f-period"].forEach(s => $(s).addEventListener("input", renderTransactions));
$("#b-account").addEventListener("change", renderBudgets);
const goPeriod = k => { viewKey = k; render(); };
$("#p-prev").onclick = () => goPeriod(shiftPeriod(viewKey, -1));
$("#p-next").onclick = () => goPeriod(shiftPeriod(viewKey, 1));
$("#p-now").onclick = () => goPeriod(periodKey(state, today()));
$("#in-period-start").onchange = e => {
  state.settings.periodStart = Math.min(28, Math.max(1, parseInt(e.target.value, 10) || 1));
  viewKey = periodKey(state, today()); save(); render(); toast("Début de période : le " + state.settings.periodStart);
};

/* ===================== Transactions ===================== */
const dlgTx = $("#dlg-tx"), formTx = $("#form-tx");
let editingTx = null;

function fillSelects() {
  const opts = state.accounts.map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join("");
  formTx.account.innerHTML = opts; formTx.to.innerHTML = opts;
  formTx.category.innerHTML = state.categories.map(c => `<option>${esc(c)}</option>`).join("");
}
function syncType() {
  const type = formTx.type.value;
  $("#row-to").hidden = type !== "transfer";
  $("#row-cat").hidden = type === "transfer";
}
formTx.querySelectorAll("[name=type]").forEach(r => r.addEventListener("change", syncType));

function openTx(tx) {
  editingTx = tx || null;
  fillSelects();
  formTx.reset();
  $("#tx-title").textContent = tx ? "Modifier l'opération" : "Nouvelle opération";
  $("#tx-delete").hidden = !tx;
  if (tx) {
    const t = tx.transferId ? "transfer" : tx.amount >= 0 ? "in" : "out";
    formTx.type.value = t;
    formTx.amount.value = Math.abs(tx.amount);
    formTx.label.value = tx.label; formTx.date.value = tx.date; formTx.account.value = tx.account;
    if (!tx.transferId) formTx.category.value = tx.category;
    formTx.querySelectorAll("[name=type]").forEach(r => r.disabled = tx.transferId ? r.value !== "transfer" : r.value === "transfer");
  } else {
    formTx.querySelectorAll("[name=type]").forEach(r => r.disabled = false);
    formTx.date.value = today();
    if (state.accounts[1]) formTx.to.value = state.accounts[1].id;
  }
  syncType();
  openDlg(dlgTx);
}
$("#fab").onclick = () => state.accounts.length ? openTx() : toast("Créez d'abord un compte");
$("#tx-cancel").onclick = () => dlgTx.close();
$("#tx-list").onclick = e => {
  const li = e.target.closest("[data-tx]"); if (!li) return;
  openTx(state.transactions.find(t => t.id === li.dataset.tx));
};
formTx.onsubmit = e => {
  e.preventDefault();
  const f = formTx, type = f.type.value;
  const amt = round2(Math.abs(parseFloat(f.amount.value)));
  if (!amt) return;
  if (editingTx) {
    if (editingTx.transferId) {
      state.transactions.filter(t => t.transferId === editingTx.transferId).forEach(t => { t.date = f.date.value; t.label = f.label.value; });
      const pair = state.transactions.filter(t => t.transferId === editingTx.transferId);
      pair.forEach(t => t.amount = t.amount < 0 ? -amt : amt);
    } else Object.assign(editingTx, { date: f.date.value, label: f.label.value, account: f.account.value, category: f.category.value, amount: type === "in" ? amt : -amt });
  } else if (type === "transfer") {
    if (f.account.value === f.to.value) { toast("Choisissez deux comptes différents"); return; }
    const transferId = uid();
    const base = { date: f.date.value, label: f.label.value, category: TRANSFER, transferId };
    state.transactions.push({ ...base, id: uid(), account: f.account.value, amount: -amt }, { ...base, id: uid(), account: f.to.value, amount: amt });
  } else {
    state.transactions.push({ id: uid(), date: f.date.value, label: f.label.value, account: f.account.value, category: f.category.value, amount: type === "in" ? amt : -amt });
  }
  save(); render(); dlgTx.close(); toast("Enregistré");
};
$("#tx-delete").onclick = () => {
  if (!editingTx || !confirm("Supprimer cette opération ?")) return;
  state.transactions = state.transactions.filter(t => editingTx.transferId ? t.transferId !== editingTx.transferId : t.id !== editingTx.id);
  save(); render(); dlgTx.close();
};

/* ===================== Comptes ===================== */
const dlgAcc = $("#dlg-acc"), formAcc = $("#form-acc");
let editingAcc = null;
function openAcc(acc) {
  editingAcc = acc || null; formAcc.reset();
  $("#acc-title").textContent = acc ? "Modifier le compte" : "Nouveau compte";
  $("#acc-delete").hidden = !acc;
  formAcc.carry.checked = true;
  if (acc) { formAcc.elements.name.value = acc.name; formAcc.kind.value = acc.kind; formAcc.opening.value = acc.opening; formAcc.carry.checked = !!acc.carry; }
  openDlg(dlgAcc);
}
$("#btn-add-account").onclick = () => openAcc();
$("#acc-cancel").onclick = () => dlgAcc.close();
$("#accounts").onclick = e => { const c = e.target.closest("[data-acc]"); if (c) openAcc(state.accounts.find(a => a.id === c.dataset.acc)); };
formAcc.onsubmit = e => {
  e.preventDefault();
  const v = { name: formAcc.elements.name.value.trim(), kind: formAcc.kind.value, opening: round2(parseFloat(formAcc.opening.value) || 0), carry: formAcc.carry.checked };
  if (!v.name) return;
  if (editingAcc) Object.assign(editingAcc, v); else state.accounts.push({ id: uid(), ...v });
  save(); render(); dlgAcc.close();
};
$("#acc-delete").onclick = () => {
  if (!editingAcc) return;
  const n = state.transactions.filter(t => t.account === editingAcc.id).length;
  if (!confirm(`Supprimer « ${editingAcc.name} » et ses ${n} opération(s) ?`)) return;
  const ids = new Set(state.transactions.filter(t => t.account === editingAcc.id && t.transferId).map(t => t.transferId));
  state.transactions = state.transactions.filter(t => t.account !== editingAcc.id);
  // la contrepartie d'un virement devient une opération ordinaire sur l'autre compte
  state.transactions.forEach(t => { if (t.transferId && ids.has(t.transferId)) { delete t.transferId; t.category = "Autre"; } });
  state.accounts = state.accounts.filter(a => a.id !== editingAcc.id);
  state.recurring = state.recurring.filter(r => r.account !== editingAcc.id);
  delete state.budgets[editingAcc.id];
  save(); render(); dlgAcc.close();
};

/* ===================== Solde total : choix des comptes ===================== */
const dlgTotal = $("#dlg-total");
function renderTotalList() {
  $("#total-list").innerHTML = state.accounts.map(a => `<label class="chk"><input type="checkbox" data-incl="${a.id}" ${inTotal(a) ? "checked" : ""}> <span>${esc(a.name)}<br><small class="muted">${eur(accountBalance(state, a.id, today()))}</small></span></label>`).join("");
  $("#total-now").textContent = eur(totalBalance(state, today()));
}
$("#total-btn").onclick = () => { renderTotalList(); openDlg(dlgTotal); };
$("#total-list").addEventListener("change", e => {
  const id = e.target.dataset.incl; if (!id) return;
  state.accounts.find(x => x.id === id).inTotal = e.target.checked;
  save(); render(); renderTotalList();
});
$("#total-close").onclick = () => dlgTotal.close();

/* ===================== Récurrents ===================== */
const FREQ = { monthly: "chaque mois", weekly: "chaque semaine", yearly: "chaque année" };
const dlgRec = $("#dlg-rec"), formRec = $("#form-rec");
let editingRec = null;

function renderRecurring() {
  const t = today();
  const list = state.recurring.slice().sort((a, b) => (nextOccurrence(a, t) || "9").localeCompare(nextOccurrence(b, t) || "9"));
  const monthly = round2(state.recurring.reduce((s, r) => s + (r.freq === "weekly" ? r.amount * 52 / 12 : r.freq === "yearly" ? r.amount / 12 : r.amount), 0));
  $("#rec-summary").textContent = state.recurring.length ? `Équivalent mensuel moyen : ${sgn(monthly)}` : "";
  $("#rec-list").innerHTML = list.length
    ? list.map(r => {
        const nx = nextOccurrence(r, t);
        const when = r.freq === "weekly" ? "" : ` le ${r.day || r.start.slice(8)}`;
        return `<li data-rec="${r.id}"><div class="l"><b>${esc(r.label)}</b><small>${FREQ[r.freq]}${when} · ${esc(accName(r.account))} · ${esc(r.category)}<br>${nx ? "Prochaine : " + fmtDate(nx) : "Terminé"}</small></div><div class="r ${r.amount >= 0 ? "pos" : "neg"}">${sgn(r.amount)}</div></li>`;
      }).join("")
    : `<li class="empty">Aucune opération récurrente.<br>Ajoutez votre salaire, loyer, abonnements…</li>`;
}
function syncRecFreq() { $("#row-rec-day").hidden = formRec.freq.value === "weekly"; }
formRec.freq.addEventListener("change", syncRecFreq);
function openRec(rec) {
  editingRec = rec || null;
  formRec.reset();
  formRec.account.innerHTML = state.accounts.map(a => `<option value="${a.id}">${esc(a.name)}</option>`).join("");
  formRec.category.innerHTML = state.categories.map(c => `<option>${esc(c)}</option>`).join("");
  $("#rec-title").textContent = rec ? "Modifier le récurrent" : "Nouvelle opération récurrente";
  $("#rec-delete").hidden = !rec;
  if (rec) {
    formRec.type.value = rec.amount >= 0 ? "in" : "out";
    formRec.amount.value = Math.abs(rec.amount); formRec.label.value = rec.label;
    formRec.account.value = rec.account; formRec.category.value = rec.category;
    formRec.freq.value = rec.freq; formRec.day.value = rec.day || rec.start.slice(8);
    formRec.start.value = rec.start; formRec.end.value = rec.end || "";
  } else {
    // début = premier jour de la période affichée : l'échéance déjà passée est comptée dans la période
    formRec.start.value = periodRange(state, periodKey(state, today()))[0]; formRec.day.value = new Date().getDate();
  }
  syncRecFreq();
  openDlg(dlgRec);
}
$("#btn-add-rec").onclick = () => state.accounts.length ? openRec() : toast("Créez d'abord un compte");
$("#rec-cancel").onclick = () => dlgRec.close();
$("#rec-list").onclick = e => { const li = e.target.closest("[data-rec]"); if (li) openRec(state.recurring.find(r => r.id === li.dataset.rec)); };
formRec.onsubmit = e => {
  e.preventDefault();
  const f = formRec, amt = round2(Math.abs(parseFloat(f.amount.value)));
  if (!amt) return;
  const v = {
    label: f.label.value.trim(), amount: f.type.value === "in" ? amt : -amt,
    account: f.account.value, category: f.category.value, freq: f.freq.value,
    day: Math.min(31, Math.max(1, parseInt(f.day.value, 10) || 1)),
    start: f.start.value, end: f.end.value || null,
  };
  if (v.end && v.end < v.start) return toast("La date de fin précède le début");
  if (editingRec) Object.assign(editingRec, v);
  else state.recurring.push({ id: uid(), ...v, lastDone: null });
  const n = materialize(state, today());
  save(); render(); dlgRec.close(); toast(n ? `Enregistré · ${n} échéance(s) créée(s)` : "Enregistré");
};
$("#rec-delete").onclick = () => {
  if (!editingRec || !confirm(`Supprimer « ${editingRec.label} » ? Les opérations déjà créées sont conservées.`)) return;
  state.recurring = state.recurring.filter(r => r.id !== editingRec.id);
  save(); render(); dlgRec.close();
};

/* ===================== Budgets & catégories ===================== */
$("#budgets").addEventListener("change", e => {
  const c = e.target.dataset.budget; if (c === undefined) return;
  const accId = $("#b-account").value;
  const v = parseFloat(e.target.value);
  state.budgets[accId] = state.budgets[accId] || {};
  if (v > 0) state.budgets[accId][c] = round2(v); else delete state.budgets[accId][c];
  save(); render();
});
$("#form-cat").onsubmit = e => {
  e.preventDefault();
  const n = e.target.name.value.trim();
  if (n && !state.categories.some(c => c.toLowerCase() === n.toLowerCase()) && n !== TRANSFER) { state.categories.push(n); save(); render(); }
  e.target.reset();
};
$("#cat-manage").onclick = e => {
  const c = e.target.dataset.delcat; if (!c) return;
  if (state.categories.length <= 1) return toast("Gardez au moins une catégorie");
  const used = state.transactions.filter(t => t.category === c).length;
  if (!confirm(`Supprimer « ${c} » ?${used ? ` ${used} opération(s) seront classées « Autre ».` : ""}`)) return;
  state.categories = state.categories.filter(x => x !== c);
  if (!state.categories.includes("Autre")) state.categories.push("Autre");
  state.transactions.forEach(t => { if (t.category === c) t.category = "Autre"; });
  state.recurring.forEach(r => { if (r.category === c) r.category = "Autre"; });
  Object.values(state.budgets).forEach(b => delete b[c]);
  save(); render();
};

/* ===================== Import / export ===================== */
function download(name, text, mime) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type: mime }));
  a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$("#btn-export-json").onclick = () => download(`comptes-${today()}.json`, JSON.stringify(state, null, 2), "application/json");
$("#btn-export-csv").onclick = () => {
  const q = s => `"${String(s).replace(/"/g, '""')}"`;
  const rows = state.transactions.slice().sort((a, b) => a.date.localeCompare(b.date))
    .map(t => [t.date, q(t.label), q(accName(t.account)), q(t.category), String(t.amount).replace(".", ",")].join(";"));
  download(`operations-${today()}.csv`, "﻿date;libellé;compte;catégorie;montant\n" + rows.join("\n"), "text/csv");
};
$("#in-json").onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  try {
    const s = JSON.parse(await f.text());
    if (!Array.isArray(s.accounts) || !Array.isArray(s.transactions)) throw 0;
    if (!confirm("Remplacer toutes les données actuelles par cette sauvegarde ?")) return;
    state = normalize(s); materialize(state, today()); viewKey = periodKey(state, today());
    save(); render(); toast("Sauvegarde restaurée");
  } catch { toast("Fichier invalide"); }
  e.target.value = "";
};
$("#in-csv").onchange = async e => {
  const f = e.target.files[0]; if (!f) return;
  const rows = parseCSV(await f.text());
  e.target.value = "";
  if (!rows.length) return toast("Aucune ligne reconnue");
  const accId = state.accounts.length > 1
    ? (state.accounts.find(a => a.name.toLowerCase() === (prompt("Importer dans quel compte ?\n" + state.accounts.map(a => "• " + a.name).join("\n"), state.accounts[0].name) || "").trim().toLowerCase()) || {}).id
    : state.accounts[0].id;
  if (!accId) return toast("Compte introuvable, import annulé");
  const seen = new Set(state.transactions.map(t => `${t.account}|${t.date}|${t.label}|${t.amount}`));
  let added = 0;
  for (const r of rows) {
    const k = `${accId}|${r.date}|${r.label}|${r.amount}`;
    if (seen.has(k)) continue;
    seen.add(k);
    let category = guessCategory(r.label, r.amount);
    if (!state.categories.includes(category)) category = "Autre";
    state.transactions.push({ id: uid(), date: r.date, label: r.label, account: accId, category, amount: r.amount });
    added++;
  }
  save(); render(); toast(`${added} opération(s) importée(s), ${rows.length - added} doublon(s) ignoré(s)`);
};
$("#btn-reset").onclick = () => {
  if (confirm("Effacer TOUTES les données ? Cette action est irréversible.")) { state = fresh(); viewKey = periodKey(state, today()); save(); render(); }
};

/* ===================== Démarrage ===================== */
state = load();
viewKey = periodKey(state, today());
{ const n = materialize(state, today()); if (n) { save(); setTimeout(() => toast(`${n} opération(s) récurrente(s) ajoutée(s)`), 400); } }
render();
// rafraîchit à la réouverture de l'appli (nouveau jour, échéances dépassées)
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && materialize(state, today())) { save(); render(); }
});

/* ===================== Pas de zoom ===================== */
// Safari ignore parfois user-scalable=no : on bloque aussi le pincement (le double-tap l'est par touch-action: manipulation en CSS)
["gesturestart", "gesturechange", "gestureend"].forEach(ev => document.addEventListener(ev, e => e.preventDefault()));

/* ===================== Diagnostic ===================== */
let storageOk = true;
try { localStorage.setItem("__t", "1"); localStorage.removeItem("__t"); } catch (e) { storageOk = false; }
$("#app-version").textContent = "Version " + APP_VERSION + (storageOk ? " · stockage OK" : " · STOCKAGE BLOQUÉ");
if (!storageOk) alert("Le stockage du navigateur est bloqué : les données ne seront pas conservées. Ouvrez l'appli depuis l'icône de l'écran d'accueil, hors navigation privée.");

/* ===================== Hors ligne ===================== */
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => {});
}
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
}

if (typeof module !== "undefined") module.exports = { recurringTotal, accountBalance, totalBalance, monthStats, spentByCat, parseAmount, parseDate, parseCSV, guessCategory, round2, occurrences, materialize, nextOccurrence, forecast, addDays, periodKey, periodRange, shiftPeriod, recentPeriods, normalize };
