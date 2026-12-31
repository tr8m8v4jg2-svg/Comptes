/* Clavier calculette : remplace le clavier du téléphone pour les champs marqués data-calc. Sur ordinateur, on tape le calcul au clavier. */
(function () {
  var T = "0-9.,", pad = null, champ = null;
  // « 12,50+3×4,20 » → 25.1 ; NaN si ce n'est pas un calcul. Multiplications et divisions d'abord ; un signe laissé à la fin est ignoré
  function valeur(s) {
    s = String(s == null ? "" : s).replace(/[\s\u00a0\u202f€]/g, "").replace(/,/g, ".").replace(/[−–]/g, "-").replace(/[×x*]/gi, "*").replace(/[÷:]/g, "/").replace(/[-+*/]+$/, "");
    if (!/^(\d+(\.\d*)?|\.\d+)([-+*/](\d+(\.\d*)?|\.\d+))*$/.test(s)) return NaN;
    var t = s.match(/[-+*/]|[\d.]+/g), som = 0, signe = 1, v = parseFloat(t[0]);
    for (var i = 1; i < t.length; i += 2) { var n = parseFloat(t[i + 1]); if (t[i] === "*") v *= n; else if (t[i] === "/") v /= n; else { som += signe * v; signe = t[i] === "-" ? -1 : 1; v = n; } }
    v = som + signe * v; return isFinite(v) ? Math.round(+(v * 100).toPrecision(12)) / 100 : NaN;   // 0,87×2,50 = 2,175 → 2,18 : le demi-centime n'est pas perdu
  }
  function calcul(s) { return /\d\s*[-+*/×÷−x:]\s*[\d.,]/i.test(String(s)); }
  function ecrire(v) { return v.toFixed(2).replace(/\.00$/, "").replace(".", ","); }
  // résultat affiché sous le champ, dans la case indiquée par data-calc
  function dire(e) { var b = e.dataset.calc && document.getElementById(e.dataset.calc); if (!b) return; var r = valeur(e.value), on = calcul(e.value) && r > 0; b.hidden = !on; b.textContent = on ? "= " + r.toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €" : ""; }
  function change(e) { e.dispatchEvent(new Event("input", { bubbles: true })); }
  // le calcul fini, le champ garde le résultat : tout le reste de l'appli y lit un simple nombre
  function finir(e) { var r = valeur(e.value); if (calcul(e.value) && r >= 0) { e.value = ecrire(r); change(e); } }
  function creer() {
    pad = document.createElement("div"); pad.className = "calc"; pad.hidden = true; pad.setAttribute("role", "group"); pad.setAttribute("aria-label", "Calculette");
    var noms = { "÷": "Diviser", "×": "Multiplier", "−": "Moins", "+": "Plus", "⌫": "Effacer le dernier chiffre", ",": "Virgule", C: "Tout effacer" };
    pad.innerHTML = "7 8 9 ÷ 4 5 6 × 1 2 3 − , 0 ⌫ + C OK".split(" ").map(function (k) { return '<button type="button" tabindex="-1" data-k="' + k + '"' + (noms[k] ? ' aria-label="' + noms[k] + '"' : "") + ' class="' + (k === "OK" ? "ok" : /[÷×−+C]/.test(k) ? "op" : "") + '">' + k + "</button>"; }).join("");
    document.body.appendChild(pad);
    pad.addEventListener("mousedown", function (e) { e.preventDefault(); });      // le champ garde le curseur
    // Au doigt, la touche compte dès qu'elle est touchée. Attendre le « click » perdait les appuis où le doigt glisse un peu, et ceux tapés à deux pouces
    var pris = -1e4;
    pad.addEventListener("touchstart", function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false });      // ni défilement, ni « click » en double
    pad.addEventListener("pointerdown", function (e) { var b = e.target.closest("[data-k]"); if (!b || !champ || e.pointerType === "mouse") return; pris = e.timeStamp; b.classList.add("on"); setTimeout(function () { b.classList.remove("on"); }, 130); touche(b.dataset.k); });
    pad.addEventListener("click", function (e) { var b = e.target.closest("[data-k]"); if (b && champ && e.timeStamp - pris > 700) touche(b.dataset.k); });      // souris et lecteur d'écran
  }
  function touche(k) {
    var e = champ, a = e.selectionStart, b = e.selectionEnd, v = e.value; if (a == null) a = b = v.length;
    if (k === "OK") { finir(e); e.blur(); return fermer(); }
    if (k === "C") { e.value = ""; return change(e); }
    if (k === "⌫") { if (a === b) a = Math.max(0, a - 1); e.setRangeText("", a, b, "end"); return change(e); }
    var g = v.slice(0, a), nb = g.match(new RegExp("[" + T + "]*$"))[0];
    if (/[÷×−+]/.test(k)) { if (!g) return; if (/[-+*/×÷−]$/.test(g)) a--; }      // un second signe remplace le premier
    else if (k === ",") { if (/[.,]/.test(nb)) return; if (!nb) k = "0,"; }
    e.setRangeText(k, a, b, "end"); change(e);
  }
  function ouvrir(e) {
    if (!pad) creer(); champ = e; pad.hidden = false; document.documentElement.style.setProperty("--calc", pad.offsetHeight + "px"); document.body.classList.add("calc-open");
    var r = RAT_VUE.rect(e); if (r.bottom > RAT_VUE.h() - pad.offsetHeight - 40 || r.top < 0) e.scrollIntoView({ block: "center" });
  }
  function fermer() { champ = null; if (pad) pad.hidden = true; document.body.classList.remove("calc-open"); }
  var tactile = function () { return matchMedia("(pointer: coarse)").matches; };
  // avant que le champ reçoive le curseur : le clavier du téléphone ne doit pas sortir
  function preparer(e) { var t = e.target; if (t && t.dataset && t.dataset.calc !== undefined) t.inputMode = tactile() ? "none" : "decimal"; }
  document.addEventListener("pointerdown", preparer, true);
  document.addEventListener("focusin", function (e) { var t = e.target; if (t.dataset && t.dataset.calc !== undefined && tactile()) { preparer(e); ouvrir(t); } });
  document.addEventListener("focusout", function (e) { var t = e.target; if (!t.dataset || t.dataset.calc === undefined) return; setTimeout(function () { if (document.activeElement === t) return; if (t.isConnected) finir(t); if (champ === t) fermer(); }, 300); });   // un peu après : sinon la fenêtre bouge sous le doigt et le toucher tombe à côté
  document.addEventListener("input", function (e) { if (e.target.dataset && e.target.dataset.calc !== undefined) dire(e.target); });
  document.addEventListener("reset", function (e) { setTimeout(function () { e.target.querySelectorAll("[data-calc]").forEach(dire); }, 0); });
  document.addEventListener("submit", function (e) { e.target.querySelectorAll("[data-calc]").forEach(finir); fermer(); }, true);
  // fenêtre fermée pendant la saisie (Annuler, Échap…) : la calculette part avec elle
  document.addEventListener("click", function () { setTimeout(function () { if (champ && !champ.getClientRects().length) { champ.blur(); fermer(); } }, 0); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setTimeout(function () { if (champ && !champ.getClientRects().length) fermer(); }, 0); });
  window.RAT_CALC = { valeur: valeur };
})();
