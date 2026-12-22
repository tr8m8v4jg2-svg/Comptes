/* Boîte à outils : petits calculateurs. Autonome (utilise seulement le conteneur #tools-root et window.RAT_RATES). */
(function () {
  "use strict";
  var root = document.getElementById("tools-root"); if (!root) return;
  var nf = function (n, d) { return n.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d }); };
  var eur = function (n) { return n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" }); };
  var pc = function (n, d) { return nf(n, d == null ? 1 : d) + " %"; };
  var num = function (s) { var v = parseFloat(String(s == null ? "" : s).replace(/\s/g, "").replace(",", ".")); return isFinite(v) ? v : 0; };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var hint = function (t) { return '<p class="muted small">' + t + "</p>"; };
  var line = function (a, b, cls) { return '<div class="tl-line' + (cls ? " " + cls : "") + '"><span>' + a + "</span><b>" + b + "</b></div>"; };
  var big = function (lab, val, sub) { return '<div class="tl-big"><small>' + lab + "</small><b>" + val + "</b>" + (sub ? "<small>" + sub + "</small>" : "") + "</div>"; };
  var need = hint("Renseignez les champs pour voir le résultat.");

  /* ---------- fabrique d'un outil à champs ---------- */
  var tools = [];
  function tool(id, ico, title, fields, compute, note) { tools.push({ id: id, ico: ico, title: title, fields: fields, compute: compute, note: note }); }
  function fieldHtml(id, f) {
    var i = id + "-" + f.k;
    if (f.sel) return "<label>" + f.label + '<select id="' + i + '">' + f.sel.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === f.def ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></label>";
    if (f.date) return "<label>" + f.label + '<input id="' + i + '" type="date"></label>';
    return "<label>" + f.label + '<input id="' + i + '" type="text" inputmode="decimal" autocomplete="off" placeholder="' + (f.ph || "") + '" value="' + (f.def == null ? "" : f.def) + '"></label>';
  }
  function annuity(P, rate, n) { var r = rate / 100 / 12; return r > 0 ? P * r / (1 - Math.pow(1 + r, -n)) : P / n; }

  /* 1. crédit */
  tool("credit", "🧮", "Simulateur de crédit", [
    { k: "total", label: "Montant total du bien ou du projet (€)", ph: "ex. 250 000" }, { k: "apport", label: "Apport, somme déjà versée (€)", ph: "ex. 30 000" },
    { k: "taux", label: "Taux d'intérêt annuel (%)", ph: "ex. 3,5" }, { k: "duree", label: "Durée", ph: "ex. 20" },
    { k: "unite", label: "Unité de la durée", sel: [["a", "ans"], ["m", "mois"]], def: "a" }, { k: "assur", label: "Assurance emprunteur (% par an du capital, facultatif)", ph: "ex. 0,3" }
  ], function (v) {
    var total = num(v.total), P = total - num(v.apport), n = Math.round(v.unite === "a" ? num(v.duree) * 12 : num(v.duree)), taux = num(v.taux);
    if (!(total > 0) || !(n > 0)) return need;
    if (P <= 0) return hint("L'apport couvre tout le montant : aucun crédit nécessaire.");
    var m = annuity(P, taux, n), ass = P * num(v.assur) / 100 / 12, r = taux / 100 / 12, inter = m * n - P, bal = P, rows = "", ci = 0, cc = 0;
    for (var k = 1; k <= n; k++) { var it = bal * r, cap = m - it; bal = Math.max(0, bal - cap); ci += it; cc += cap; if (k % 12 === 0 || k === n) { rows += "<tr><td>" + (k % 12 === 0 ? k / 12 : nf(k / 12, 1)) + " an" + (k > 12 ? "s" : "") + "</td><td>" + eur(ci) + "</td><td>" + eur(cc) + "</td><td>" + eur(bal) + "</td></tr>"; ci = 0; cc = 0; } }
    return big("Mensualité", eur(m + ass), ass > 0 ? "dont " + eur(ass) + " d'assurance" : "") + line("Capital emprunté", eur(P)) + line("Durée", n + " mois" + (n % 12 === 0 ? " (" + n / 12 + " ans)" : "")) +
      line("Intérêts payés au total", eur(inter)) + (ass > 0 ? line("Assurance au total", eur(ass * n)) : "") + line("Coût total du crédit", eur(inter + ass * n), "tot") + line("Total remboursé (capital + coût)", eur(P + inter + ass * n)) +
      '<details class="tl-det"><summary>Tableau d\'amortissement par année</summary><div class="tl-tw"><table><thead><tr><th></th><th>Intérêts</th><th>Capital</th><th>Reste dû</th></tr></thead><tbody>' + rows + "</tbody></table></div></details>";
  }, "Estimation indicative (mensualités constantes, sans frais de dossier ni garantie).");

  /* 2. capacité d'emprunt */
  tool("capa", "🏠", "Capacité d'emprunt", [
    { k: "rev", label: "Revenus nets du foyer par mois (€)", ph: "ex. 3 500" }, { k: "ch", label: "Crédits et charges déjà en cours par mois (€)", ph: "ex. 200" },
    { k: "max", label: "Taux d'endettement maximum (%)", def: "35" }, { k: "taux", label: "Taux d'intérêt annuel (%)", ph: "ex. 3,5" }, { k: "duree", label: "Durée (ans)", ph: "ex. 25" }
  ], function (v) {
    var rev = num(v.rev), maxM = rev * num(v.max) / 100 - num(v.ch), n = Math.round(num(v.duree) * 12), taux = num(v.taux);
    if (!(rev > 0) || !(n > 0)) return need;
    if (maxM <= 0) return hint("Avec ces charges, il ne reste pas de marge d'endettement.");
    var r = taux / 100 / 12, cap = r > 0 ? maxM * (1 - Math.pow(1 + r, -n)) / r : maxM * n;
    return big("Vous pourriez emprunter environ", eur(cap), "pour une mensualité de " + eur(maxM)) + line("Mensualité maximale", eur(maxM)) + line("Coût des intérêts sur la durée", eur(maxM * n - cap));
  }, "Estimation sans assurance. Le taux d'endettement maximal généralement retenu par les banques est de 35 %.");

  /* 3. remboursement anticipé */
  tool("anticipe", "⏩", "Remboursement anticipé d'un crédit", [
    { k: "p", label: "Capital restant dû (€)", ph: "ex. 120 000" }, { k: "taux", label: "Taux d'intérêt annuel (%)", ph: "ex. 3" },
    { k: "m", label: "Mensualité actuelle hors assurance (€)", ph: "ex. 850" }, { k: "x", label: "Somme remboursée en avance (€)", ph: "ex. 5 000" }, { k: "ind", label: "Indemnités éventuelles (€)", ph: "0" }
  ], function (v) {
    var P = num(v.p), m = num(v.m), x = num(v.x), r = num(v.taux) / 100 / 12;
    if (!(P > 0) || !(m > 0) || !(x > 0)) return need;
    if (x >= P) return hint("La somme dépasse le capital restant dû : le crédit serait soldé d'un coup.");
    var months = function (p) { return r > 0 ? (p * r >= m ? Infinity : -Math.log(1 - p * r / m) / Math.log(1 + r)) : p / m; };
    var n1 = months(P), n2 = months(P - x);
    if (!isFinite(n1)) return hint("La mensualité ne couvre pas les intérêts : vérifiez les valeurs.");
    var c1 = m * n1 - P, c2 = m * n2 - (P - x), gain = c1 - c2 - num(v.ind);
    return big("Intérêts économisés", eur(gain), "après indemnités") + line("Durée restante avant", nf(n1, 0) + " mois") + line("Durée restante après", nf(n2, 0) + " mois") + line("Mois gagnés", nf(n1 - n2, 0), "tot") +
      hint("Hypothèse : vous gardez la même mensualité, ce qui raccourcit la durée.");
  });

  /* 4. épargne */
  tool("epargne", "🐷", "Simulateur d'épargne", [
    { k: "init", label: "Somme de départ (€)", ph: "ex. 1 000" }, { k: "mens", label: "Versement chaque mois (€)", ph: "ex. 150" },
    { k: "taux", label: "Taux annuel (%)", ph: "ex. 3" }, { k: "ans", label: "Durée (ans)", ph: "ex. 10" }
  ], function (v) {
    var b = num(v.init), d = num(v.mens), r = num(v.taux) / 100 / 12, n = Math.round(num(v.ans) * 12);
    if (!(n > 0) || !(b > 0 || d > 0)) return need;
    var dep = b, rows = "", start = b;
    for (var k = 1; k <= n; k++) { b = b * (1 + r) + d; dep += d; if (k % 12 === 0 || k === n) rows += "<tr><td>" + (k % 12 === 0 ? k / 12 : nf(k / 12, 1)) + " an" + (k > 12 ? "s" : "") + "</td><td>" + eur(dep) + "</td><td>" + eur(b) + "</td></tr>"; }
    return big("Capital final", eur(b), "après " + nf(n / 12, n % 12 ? 1 : 0) + " an" + (n > 12 ? "s" : "")) + line("Total versé", eur(dep)) + line("Intérêts gagnés", eur(b - dep), "tot") +
      '<details class="tl-det"><summary>Évolution par année</summary><div class="tl-tw"><table><thead><tr><th></th><th>Versé</th><th>Capital</th></tr></thead><tbody>' + rows + "</tbody></table></div></details>";
  }, "Intérêts calculés chaque mois, sans impôt ni frais.");

  /* 5. brut / net */
  var STAT = [["0.22", "Salarié non-cadre (≈ 22 % de charges)"], ["0.25", "Cadre (≈ 25 %)"], ["0.15", "Fonction publique (≈ 15 %)"], ["0.08", "Micro-entrepreneur (≈ 8 %)"]];
  tool("brutnet", "💼", "Brut / net du salaire", [
    { k: "sens", label: "Calcul", sel: [["bn", "Du brut vers le net"], ["nb", "Du net vers le brut"]], def: "bn" }, { k: "mont", label: "Montant mensuel (€)", ph: "ex. 2 800" },
    { k: "stat", label: "Statut", sel: STAT, def: "0.22" }, { k: "mois", label: "Nombre de mois par an", def: "12" }
  ], function (v) {
    var a = num(v.mont), t = parseFloat(v.stat), mo = num(v.mois) || 12, br, net;
    if (!(a > 0)) return need;
    if (v.sens === "bn") { br = a; net = a * (1 - t); } else { net = a; br = a / (1 - t); }
    return big("Salaire net avant impôt", eur(net), "par mois") + line("Salaire brut mensuel", eur(br)) + line("Charges retenues (≈)", eur(br - net)) + line("Net par an", eur(net * mo)) + line("Brut par an", eur(br * mo));
  }, "Ordre de grandeur uniquement : le taux réel dépend de votre contrat. Net avant impôt sur le revenu.");

  /* 6. prix à l'unité */
  tool("unite", "⚖️", "Comparateur de prix à l'unité", [
    { k: "u", label: "Unité des quantités", sel: [["kg", "grammes (g) → prix au kg"], ["l", "millilitres (ml) → prix au litre"], ["p", "pièces → prix à la pièce"]], def: "kg" },
    { k: "p1", label: "Produit A : prix (€)", ph: "ex. 3,40" }, { k: "q1", label: "Produit A : quantité", ph: "ex. 500" },
    { k: "p2", label: "Produit B : prix (€)", ph: "ex. 5,90" }, { k: "q2", label: "Produit B : quantité", ph: "ex. 1000" }
  ], function (v) {
    var p1 = num(v.p1), q1 = num(v.q1), p2 = num(v.p2), q2 = num(v.q2), f = v.u === "p" ? 1 : 1000, lab = v.u === "kg" ? "kg" : v.u === "l" ? "litre" : "pièce";
    if (!(p1 > 0 && q1 > 0 && p2 > 0 && q2 > 0)) return need;
    var a = p1 / q1 * f, b = p2 / q2 * f, w = a < b ? "A" : a > b ? "B" : "";
    return big(w ? "Le produit " + w + " est le moins cher" : "Même prix à l'unité", w ? "−" + pc(Math.abs(a - b) / Math.max(a, b) * 100, 0) : "=") + line("Produit A", eur(a) + " / " + lab) + line("Produit B", eur(b) + " / " + lab);
  });

  /* 7. TVA et pourcentages */
  tool("pct", "％", "TVA et pourcentages", [
    { k: "mode", label: "Calcul", sel: [["ht", "Prix HT → prix TTC"], ["ttc", "Prix TTC → prix HT"], ["rem", "Prix après remise"], ["aug", "Valeur après augmentation"], ["part", "A représente quel % de B ?"]], def: "ht" },
    { k: "a", label: "Montant (ou valeur A)", ph: "ex. 100" }, { k: "b", label: "Taux en % (TVA 20, 10, 5,5… ou valeur B)", def: "20" }
  ], function (v) {
    var a = num(v.a), b = num(v.b);
    if (!(a > 0)) return need;
    if (v.mode === "ht") return big("Prix TTC", eur(a * (1 + b / 100))) + line("TVA", eur(a * b / 100));
    if (v.mode === "ttc") return big("Prix HT", eur(a / (1 + b / 100))) + line("TVA incluse", eur(a - a / (1 + b / 100)));
    if (v.mode === "rem") return big("Prix après remise de " + pc(b, 0), eur(a * (1 - b / 100))) + line("Économie", eur(a * b / 100));
    if (v.mode === "aug") return big("Après augmentation de " + pc(b, 0), eur(a * (1 + b / 100))) + line("Différence", eur(a * b / 100));
    if (!(b > 0)) return need;
    return big("A représente", pc(a / b * 100, 1), "de B");
  });

  /* 8. 50 / 30 / 20 */
  tool("r502030", "🥧", "Règle des 50 / 30 / 20", [{ k: "rev", label: "Revenus nets par mois (€)", ph: "ex. 2 400" }], function (v) {
    var r = num(v.rev); if (!(r > 0)) return need;
    return line("50 % · Besoins (loyer, courses, factures)", eur(r * .5)) + line("30 % · Envies (sorties, loisirs, abonnements)", eur(r * .3)) + line("20 % · Épargne et remboursement de dettes", eur(r * .2), "tot") + hint("Une répartition de départ, à adapter à votre situation.");
  });

  /* 9. jours avant la paie */
  tool("paie", "📆", "Combien par jour jusqu'à la paie ?", [
    { k: "solde", label: "Ce qu'il vous reste à dépenser (€)", ph: "ex. 420" }, { k: "date", label: "Date de la prochaine paie", date: true }
  ], function (v) {
    var s = num(v.solde); if (!(v.date) || !s) return need;
    var d0 = new Date(); d0.setHours(0, 0, 0, 0); var p = v.date.split("-"), d1 = new Date(+p[0], +p[1] - 1, +p[2]), j = Math.round((d1 - d0) / 864e5);
    if (j <= 0) return hint("Choisissez une date à venir.");
    return big("Vous pouvez dépenser", eur(s / j), "par jour") + line("Jours restants", j + " jour" + (j > 1 ? "s" : "")) + line("Par semaine", eur(s / j * 7));
  });

  /* 10. addition / pourboire */
  tool("addition", "🍽️", "Addition et pourboire", [
    { k: "t", label: "Montant de l'addition (€)", ph: "ex. 86,40" }, { k: "n", label: "Nombre de personnes", def: "2" }, { k: "tip", label: "Pourboire (%)", def: "0" }
  ], function (v) {
    var t = num(v.t), n = Math.max(1, Math.round(num(v.n))), tip = num(v.tip); if (!(t > 0)) return need;
    var tot = t * (1 + tip / 100);
    return big("Chacun paie", eur(tot / n), n + " personne" + (n > 1 ? "s" : "")) + line("Pourboire", eur(t * tip / 100)) + line("Total à régler", eur(tot), "tot");
  });

  /* 11. frais kilométriques */
  tool("km", "🚗", "Frais kilométriques", [
    { k: "km", label: "Distance parcourue sur l'année (km)", ph: "ex. 8 000" }, { k: "tar", label: "Tarif au km de votre véhicule (€)", ph: "ex. 0,60" }
  ], function (v) {
    var km = num(v.km), t = num(v.tar); if (!(km > 0) || !(t > 0)) return need;
    return big("Montant à déclarer", eur(km * t)) + line("Par mois (moyenne)", eur(km * t / 12));
  }, "Reportez-vous au barème officiel (impots.gouv.fr) pour connaître le tarif au km selon la puissance de votre véhicule et la distance.");

  /* 12. colocation */
  tool("coloc", "🛋️", "Répartition du loyer en colocation", [
    { k: "loyer", label: "Loyer et charges au total par mois (€)", ph: "ex. 1 200" },
    { k: "s1", label: "Surface de la chambre 1 (m²)", ph: "ex. 14" }, { k: "s2", label: "Chambre 2 (m²)", ph: "ex. 11" }, { k: "s3", label: "Chambre 3 (m²), facultatif" }, { k: "s4", label: "Chambre 4 (m²), facultatif" },
    { k: "com", label: "Parties communes (m²), partagées à parts égales", def: "0" }
  ], function (v) {
    var L = num(v.loyer), s = [num(v.s1), num(v.s2), num(v.s3), num(v.s4)].filter(function (x) { return x > 0; }), com = num(v.com);
    if (!(L > 0) || s.length < 2) return need;
    var rooms = s.reduce(function (a, b) { return a + b; }, 0) + com, out = "";
    s.forEach(function (x, i) { out += line("Chambre " + (i + 1) + " (" + nf(x + com / s.length, 1) + " m²)", eur(L * (x + com / s.length) / rooms)); });
    return out + hint("Répartition au prorata de la surface (parties communes divisées à parts égales).");
  });

  /* 13. budget voyage (utilise les taux) */
  var R = window.RAT_RATES || { date: "", rates: {} }, rates = Object.assign({ EUR: 1 }, R.rates || {});
  var NAMES = { EUR: "Euro", USD: "Dollar US", GBP: "Livre sterling", CHF: "Franc suisse", CAD: "Dollar canadien", AUD: "Dollar australien", JPY: "Yen", CNY: "Yuan", SEK: "Couronne suédoise", NOK: "Couronne norvégienne", DKK: "Couronne danoise", PLN: "Zloty", CZK: "Couronne tchèque", HUF: "Forint", RON: "Leu roumain", TRY: "Livre turque", INR: "Roupie indienne", BRL: "Réal brésilien", MXN: "Peso mexicain", ZAR: "Rand", SGD: "Dollar de Singapour", HKD: "Dollar de Hong Kong", KRW: "Won", NZD: "Dollar néo-zélandais", ILS: "Shekel" };
  var PRIO = ["EUR", "USD", "GBP", "CHF", "CAD", "AUD", "JPY", "CNY"];
  var codes = PRIO.filter(function (c) { return rates[c]; }).concat(Object.keys(rates).filter(function (c) { return PRIO.indexOf(c) < 0; }).sort());
  var curSel = codes.map(function (c) { return [c, c + " · " + (NAMES[c] || c)]; });
  tool("voyage", "✈️", "Budget voyage", [
    { k: "j", label: "Nombre de jours", ph: "ex. 10" }, { k: "d", label: "Dépense prévue par jour et par personne (€)", ph: "ex. 90" }, { k: "n", label: "Nombre de personnes", def: "2" },
    { k: "vol", label: "Transport et hébergement déjà connus (€)", def: "0" }, { k: "cur", label: "Devise du pays", sel: curSel.filter(function (o) { return o[0] !== "EUR"; }), def: "USD" }
  ], function (v) {
    var j = num(v.j), d = num(v.d), n = Math.max(1, Math.round(num(v.n))), fix = num(v.vol);
    if (!(j > 0) || !(d > 0)) return need;
    var tot = j * d * n + fix, loc = j * d * n * (rates[v.cur] || 0);
    return big("Budget total", eur(tot), "pour " + n + " personne" + (n > 1 ? "s" : "") + " · " + j + " jours") + line("Sur place (dépenses courantes)", eur(j * d * n)) +
      (rates[v.cur] ? line("À prévoir en " + v.cur, nf(loc, 0) + " " + v.cur) : "");
  });

  /* ---------- rendu ---------- */
  var html = "";
  tools.forEach(function (t) {
    html += '<details class="acc tool" id="tl-' + t.id + '"><summary>' + t.ico + " " + t.title + '</summary><div class="accbody">' + t.fields.map(function (f) { return fieldHtml(t.id, f); }).join("") +
      '<div class="tl-out" id="tlo-' + t.id + '" aria-live="polite"></div>' + (t.note ? hint(t.note) : "") + "</div></details>";
    if (t.id === "voyage") html += "@@CONV@@";
  });
  /* convertisseur (dans les deux sens) */
  var opt = function (sel) { return codes.map(function (c) { return '<option value="' + c + '"' + (c === sel ? " selected" : "") + ">" + c + " · " + (NAMES[c] || c) + "</option>"; }).join(""); };
  var conv = '<details class="acc tool" id="tl-conv"><summary>💱 Convertisseur de devises</summary><div class="accbody">' +
    '<div class="tl-conv"><input id="cv-a" type="text" inputmode="decimal" value="100" autocomplete="off" aria-label="Montant"><select id="cv-ca" aria-label="Devise">' + opt("EUR") + "</select></div>" +
    '<div class="tl-swap"><button type="button" id="cv-swap">⇅ Inverser</button></div>' +
    '<div class="tl-conv"><input id="cv-b" type="text" inputmode="decimal" autocomplete="off" aria-label="Montant converti"><select id="cv-cb" aria-label="Devise">' + opt("USD") + "</select></div>" +
    '<p class="muted small" id="cv-info"></p></div></details>';
  html = html.replace("@@CONV@@", conv);
  /* le partage de dépenses */
  html += '<details class="acc tool" id="tl-split"><summary>👥 Partage de dépenses</summary><div class="accbody">' +
    '<h4 class="tl-sp-h">Participants</h4><div class="tl-sp-ps" id="sp-ps"></div><form class="tl-sp-add" id="sp-addp"><input id="sp-name" type="text" autocomplete="off" placeholder="Ajouter un prénom" aria-label="Ajouter un prénom"><button type="submit" class="btn ghost">Ajouter</button></form><p class="small neg" id="sp-msg" role="status"></p><label id="sp-me-l" hidden>Vous êtes<select id="sp-me"></select><small class="muted">Pour noter vos paiements en liquide dans votre compte.</small></label>' +
    '<h4 class="tl-sp-h">Dépenses</h4><ul id="sp-list" class="tl-sp-list"></ul><button type="button" id="sp-new" class="btn tl-sp-new">+ Ajouter une dépense</button><div class="tl-out" id="sp-out"></div><button type="button" class="btn ghost" id="sp-reset">Tout effacer</button>' +
    hint("Pour chaque dépense, choisissez qui a payé et pour qui : à parts égales, en parts ou en montants exacts. L'outil indique qui doit rembourser combien, en peu de virements. Avec un compte Argent liquide, vos paiements en liquide peuvent aussi y être notés.") + "</div></details>";
  root.innerHTML = '<h2>Boîte à outils</h2><p class="muted">Des petits calculateurs. Rien n\'est enregistré dans vos comptes, sauf si vous le demandez dans le partage de dépenses.</p><div id="tl-list">' + html + '</div><div id="tl-empty" class="tl-empty" hidden><p class="muted">Aucun outil affiché pour le moment.</p></div><button type="button" class="btn ghost" id="tl-choose">Choisir mes outils</button>';
  var $ = function (s) { return root.querySelector(s); };

  tools.forEach(function (t) {
    var run = function () {
      var v = {}; t.fields.forEach(function (f) { var e = document.getElementById(t.id + "-" + f.k); v[f.k] = e ? e.value : ""; });
      var out; try { out = t.compute(v); } catch (e) { out = need; } document.getElementById("tlo-" + t.id).innerHTML = out;
    };
    t.fields.forEach(function (f) { var e = document.getElementById(t.id + "-" + f.k); e.addEventListener("input", run); e.addEventListener("change", run); });
    run();
  });
  /* rubriques : ouverture / fermeture gérées à la main (comme l'accueil) */
  root.querySelectorAll("details.tool > summary").forEach(function (s) { s.addEventListener("click", function (e) { e.preventDefault(); s.parentNode.open = !s.parentNode.open; }); });

  /* convertisseur */
  var last = "a";
  function fmt(v) { return v >= 100 ? nf(v, 2) : nf(v, 4).replace(/,?0+$/, ""); }
  function convert(from) {
    last = from; var src = from, dst = src === "a" ? "b" : "a";
    var v = num($("#cv-" + src).value), cs = $("#cv-c" + src).value, cd = $("#cv-c" + dst).value, one = rates[cs] && rates[cd] ? 1 / rates[cs] * rates[cd] : 0;
    $("#cv-" + dst).value = v && one ? fmt(v * one) : "";
    $("#cv-info").textContent = "1 " + cs + " = " + (one ? (one >= 100 ? nf(one, 2) : nf(one, 4)) : "?") + " " + cd + (R.date ? " · taux de la Banque centrale européenne du " + R.date.split("-").reverse().join("/") : "");
  }
  $("#cv-a").addEventListener("input", function () { convert("a"); }); $("#cv-b").addEventListener("input", function () { convert("b"); });
  ["#cv-ca", "#cv-cb"].forEach(function (s) { $(s).addEventListener("change", function () { convert(last); }); });
  $("#cv-swap").addEventListener("click", function () {
    var ca = $("#cv-ca").value; $("#cv-ca").value = $("#cv-cb").value; $("#cv-cb").value = ca;
    var a = $("#cv-a").value; $("#cv-a").value = $("#cv-b").value; $("#cv-b").value = a; convert("a");
  });
  convert("a");
  try {   // taux plus récents depuis Internet si possible ; sinon ceux de la dernière mise à jour
    var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 6000);
    fetch("https://api.frankfurter.dev/v1/latest?base=EUR", ctl ? { signal: ctl.signal } : {}).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      clearTimeout(to); if (!j || !j.rates || !j.date || String(j.date) < String(R.date || "")) return;
      Object.keys(j.rates).forEach(function (c) { if (rates[c] != null) rates[c] = j.rates[c]; });
      R = { date: j.date, rates: R.rates }; convert(last);
    }).catch(function () {});
  } catch (e) {}

  /* partage de dépenses : pour chaque dépense, qui a payé, pour qui, et comment répartir. Montants en centimes. */
  var SPK = "rat-split2", sp = spLoad(), dep = null, spTr = [];
  var spDlg = document.createElement("div"); spDlg.className = "modal"; spDlg.id = "dlg-split"; spDlg.hidden = true;
  spDlg.innerHTML = '<form class="sheet" id="sp-form" role="dialog" aria-modal="true" aria-labelledby="sp-title" onsubmit="return false" autocomplete="off"></form>'; document.body.appendChild(spDlg);
  var spForm = spDlg.firstChild, F = function (s) { return spForm.querySelector(s); };
  var cents = function (s) { return Math.round(num(s) * 100); }, ce = function (c) { return eur(c / 100); }, ctxt = function (c) { return nf(c / 100, 2).replace(/\s/g, ""); };
  var etc = function (a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " et " + a[a.length - 1]; };
  /* « rat-split » est l'ancien format (partage égal entre tous) : repris une fois, laissé intact */
  function spLoad() {
    try { var s = JSON.parse(localStorage.getItem("rat-split2") || "null"); if (s && Array.isArray(s.ps) && Array.isArray(s.items)) return s; } catch (e) {}
    var n = { ps: [], items: [] };
    try {
      var o = JSON.parse(localStorage.getItem("rat-split") || "null"); if (!o || !Array.isArray(o.items)) return n;
      String(o.who || "").split(",").forEach(function (x) { x = x.trim(); if (x && n.ps.indexOf(x) < 0) n.ps.push(x); });
      var all = n.ps.slice();
      o.items.forEach(function (it) {
        var w = {}, amt = Math.round(it.amt * 100); if (!(amt > 0) || !it.payer) return;
        (all.length ? all : [it.payer]).forEach(function (x) { w[x] = 1; }); if (n.ps.indexOf(it.payer) < 0) n.ps.push(it.payer);
        n.items.push({ lab: it.lab || "", amt: amt, payer: it.payer, mode: "eq", w: w });
      });
    } catch (e) {}
    return n;
  }
  function spSave() { try { localStorage.setItem(SPK, JSON.stringify(sp)); } catch (e) {} }
  /* répartit au centime près : les centimes restants vont aux plus gros restes */
  function spSplit(c, w) {
    var k = Object.keys(w).filter(function (n) { return w[n] > 0; }); if (!k.length) return {};
    var t = k.reduce(function (s, n) { return s + w[n]; }, 0), o = {}, left = c;
    var rest = k.map(function (n) { var x = c * w[n] / t, b = Math.floor(x + 1e-9); o[n] = b; left -= b; return { n: n, r: x - b }; }).sort(function (a, b) { return b.r - a.r; });
    for (var i = 0; i < left; i++) o[rest[i].n]++;
    return o;
  }
  function spBalances() {
    var b = {}; sp.ps.forEach(function (n) { b[n] = 0; });
    sp.items.forEach(function (it) { var s = it.mode === "amt" ? it.w : spSplit(it.amt, it.w); b[it.payer] += it.amt; Object.keys(s).forEach(function (n) { b[n] -= s[n]; }); });
    return b;
  }
  function spTransfers(b) {
    var cred = [], debt = [], out = [], i = 0, j = 0, desc = function (x, y) { return y.v - x.v; };
    sp.ps.forEach(function (n) { if (b[n] > 0) cred.push({ n: n, v: b[n] }); else if (b[n] < 0) debt.push({ n: n, v: -b[n] }); });
    cred.sort(desc); debt.sort(desc);
    while (i < debt.length && j < cred.length) { var m = Math.min(debt[i].v, cred[j].v); out.push({ from: debt[i].n, to: cred[j].n, v: m }); debt[i].v -= m; cred[j].v -= m; if (!debt[i].v) i++; if (!cred[j].v) j++; }
    return out;
  }
  /* lien avec le compte « Argent liquide » (app.js). it.tx = opération créée dans ce compte */
  var spAccs = function () { return window.RAT_CASH ? window.RAT_CASH.accounts() : []; }, spTx = function (id) { return id && window.RAT_CASH ? window.RAT_CASH.get(id) : null; };
  var spToast = function (t) { if (window.toast) window.toast(t); };
  function spUnlink(it) { if (!spTx(it.tx)) return false; window.RAT_CASH.del(it.tx); return true; }
  function spWho(it) {
    if (it.r) return it.payer + " a remboursé " + Object.keys(it.w)[0];
    var k = Object.keys(it.w);
    return "Payé par " + it.payer + " · pour " + (k.length === sp.ps.length ? "tous" : etc(k)) + (it.mode === "eq" || k.length < 2 ? "" : " (parts inégales)");
  }
  function spRender(msg) {
    var b = spBalances(), max = 1, tot = 0;
    sp.ps.forEach(function (n) { max = Math.max(max, Math.abs(b[n])); }); sp.items.forEach(function (it) { if (!it.r) tot += it.amt; });
    spTr = spTransfers(b);
    $("#sp-ps").innerHTML = sp.ps.map(function (n, i) { return '<span class="tl-sp-p">' + esc(n) + '<button type="button" data-rm="' + i + '" aria-label="Retirer ' + esc(n) + '">×</button></span>'; }).join("");
    $("#sp-msg").textContent = msg || "";
    $("#sp-me-l").hidden = !sp.ps.length || !spAccs().length;
    $("#sp-me").innerHTML = '<option value="">Choisir</option>' + sp.ps.map(function (n) { return '<option value="' + esc(n) + '"' + (n === sp.me ? " selected" : "") + ">" + esc(n) + "</option>"; }).join("");
    $("#sp-list").innerHTML = sp.items.map(function (it, i) { return '<li><button type="button" data-ed="' + i + '"><span><b>' + esc(it.r ? "Remboursement" : it.lab || "Dépense") + "</b><small>" + esc(spWho(it)) + (spTx(it.tx) ? " · en liquide" : "") + "</small></span><strong>" + ce(it.amt) + "</strong></button></li>"; }).join("");
    $("#sp-new").disabled = sp.ps.length < 2; $("#sp-reset").hidden = !sp.ps.length && !sp.items.length;
    var out = "";
    if (sp.ps.length < 2) out = hint("Ajoutez au moins deux participants.");
    else if (!sp.items.length) out = hint("Ajoutez les dépenses : qui a payé, combien, et pour qui.");
    else {
      out = line("Total des dépenses", ce(tot), "tot") + '<h4 class="tl-sp-h">Où en est chacun</h4>' + sp.ps.map(function (n) {
        return '<div class="tl-sp-bal"><span>' + esc(n) + '</span><i aria-hidden="true"><u class="' + (b[n] < 0 ? "n" : "p") + '" style="width:' + Math.abs(b[n]) / max * 100 + '%"></u></i><b class="' + (b[n] < 0 ? "neg" : "pos") + '">' + (b[n] > 0 ? "+" : "") + ce(b[n]) + "</b></div>";
      }).join("") + '<h4 class="tl-sp-h">Pour être à jour</h4>' + (spTr.map(function (t, i) { return '<div class="tl-sp-tr"><span>' + esc(t.from) + " → " + esc(t.to) + "<br><b>" + ce(t.v) + '</b></span><button type="button" class="btn ghost" data-pay="' + i + '">C\'est remboursé</button></div>'; }).join("") || '<p class="tl-sp-say">Tout le monde est à jour.</p>');
    }
    $("#sp-out").innerHTML = out;
  }

  /* fenêtre d'une dépense. dep : saisie en cours ; on = personnes cochées, pt = parts, v = montants saisis */
  function depOpen(i, pre) {
    var it = i >= 0 ? sp.items[i] : pre || null, tx = it && spTx(it.tx); dep = { tx: tx ? it.tx : "", by0: it ? it.payer : "", cash: !!tx, acc: tx ? tx.acc : sp.acc || "", i: i, r: !!it && !!it.r, lab: it ? it.lab : "", a: it ? ctxt(it.amt) : "", payer: it ? it.payer : sp.ps[0], mode: it ? it.mode : "eq", on: {}, pt: {}, v: {} };
    sp.ps.forEach(function (n) { var x = it ? it.w[n] || 0 : 1; dep.on[n] = x > 0; dep.pt[n] = it && it.mode === "pt" && x ? x : 1; dep.v[n] = it && it.mode === "amt" && x ? ctxt(x) : ""; });
    depRender(); spDlg.hidden = false; document.body.style.overflow = "hidden"; spDlg.scrollTop = 0;
  }
  function depClose() { spDlg.hidden = true; document.body.style.overflow = ""; dep = null; }
  function depWeights() {
    var w = {}; sp.ps.forEach(function (n) { var x = !dep.on[n] ? 0 : dep.mode === "amt" ? cents(dep.v[n]) : dep.mode === "pt" ? dep.pt[n] : 1; if (x > 0) w[n] = x; }); return w;
  }
  /* la case « liquide » concerne seulement ce que l'utilisateur paie ou reçoit lui-même */
  function depCash() {
    var k = Object.keys(depWeights()), me = sp.ps.indexOf(sp.me) >= 0 ? sp.me : "";
    if (!spAccs().length) return ""; if (me && dep.payer === me) return "out"; if (me && dep.r && k.length === 1 && k[0] === me) return "in";
    return dep.tx && dep.payer === dep.by0 ? (spTx(dep.tx) || { amount: -1 }).amount > 0 ? "in" : "out" : "";
  }
  function depAcc() { var l = spAccs(); return l.filter(function (a) { return a.id === dep.acc; })[0] || l[0]; }
  function depAll() { return sp.ps.every(function (n) { return dep.on[n]; }); }
  function depCashHtml() {
    var way = depCash(), l = spAccs(), cur = way && depAcc(); if (!way) return "";
    return '<div class="tl-sp-cash"><label class="tl-sp-ck"><input type="checkbox" class="tg" id="sp-cash"' + (dep.cash ? " checked" : "") + '><span>' + (way === "in" ? "Reçu en liquide" : dep.r ? "Donné en liquide" : "Payé avec mon argent liquide") + '<small id="sp-cash-t"></small></span></label>' +
      (dep.cash && l.length > 1 ? '<select id="sp-acc" aria-label="Compte">' + l.map(function (a) { return '<option value="' + esc(a.id) + '"' + (a.id === cur.id ? " selected" : "") + ">" + esc(a.name) + "</option>"; }).join("") + "</select>" : "") + "</div>";
  }
  function depRender() {
    var act = document.activeElement, keep = act && spForm.contains(act) ? act.id : "";
    spForm.innerHTML = '<h3 id="sp-title">' + (dep.r ? "Remboursement" : dep.i < 0 ? "Nouvelle dépense" : "Modifier la dépense") + '</h3><div class="tl-sp-two">' +
      (dep.r ? "" : '<label>Pour quoi ?<input id="sp-lab" type="text" placeholder="ex. Restaurant" value="' + esc(dep.lab) + '"></label>') + '<label>Montant (€)<input id="sp-amt" type="text" inputmode="decimal" placeholder="0,00" value="' + esc(dep.a) + '"></label></div>' +
      '<h4 class="tl-sp-h">Payé par</h4><div class="tl-sp-ps">' + sp.ps.map(function (n, i) { return '<button type="button" id="sp-by' + i + '" class="tl-sp-p' + (n === dep.payer ? " on" : "") + '" data-by="' + i + '" aria-pressed="' + (n === dep.payer) + '">' + esc(n) + "</button>"; }).join("") + "</div>" +
      '<div class="tl-sp-hd"><h4 class="tl-sp-h">Pour qui ?</h4>' + (dep.r ? "" : '<button type="button" class="linkbtn" id="sp-all">' + (depAll() ? "Tout décocher" : "Tout cocher") + "</button>") + "</div>" +
      (dep.r ? "" : '<div class="tl-sp-seg">' + [["eq", "Égal"], ["pt", "Parts"], ["amt", "Montants"]].map(function (m) { return '<button type="button" id="sp-m-' + m[0] + '" data-mode="' + m[0] + '" class="' + (dep.mode === m[0] ? "on" : "") + '" aria-pressed="' + (dep.mode === m[0]) + '">' + m[1] + "</button>"; }).join("") + "</div>") +
      sp.ps.map(function (n, i) {
        return '<div class="tl-sp-w' + (dep.on[n] ? "" : " off") + '"><label><input type="checkbox" id="sp-on' + i + '" data-on="' + i + '"' + (dep.on[n] ? " checked" : "") + "><span>" + esc(n) + "</span></label>" +
          (dep.mode === "pt" && dep.on[n] ? '<span class="tl-sp-st"><button type="button" id="sp-dn' + i + '" data-dn="' + i + '" aria-label="Une part de moins pour ' + esc(n) + '">−</button><b>' + dep.pt[n] + '</b><button type="button" id="sp-up' + i + '" data-up="' + i + '" aria-label="Une part de plus pour ' + esc(n) + '">+</button></span>' : "") +
          (dep.mode === "amt" ? '<input type="text" inputmode="decimal" id="sp-v' + i + '" data-v="' + i + '" placeholder="0,00" value="' + esc(dep.v[n]) + '" aria-label="Montant pour ' + esc(n) + '">' : '<output data-o="' + i + '"></output>') + "</div>";
      }).join("") + '<p class="tl-sp-say" id="sp-say" aria-live="polite"></p>' + depCashHtml() +
      '<div class="actions">' + (dep.i >= 0 ? '<button type="button" class="btn danger" id="sp-del">Supprimer</button>' : "") + '<button type="button" class="btn ghost" id="sp-no">Annuler</button><button type="submit" class="btn" id="sp-ok">Enregistrer</button></div>';
    if (keep && document.getElementById(keep)) document.getElementById(keep).focus();
    depCalc();
  }
  /* parts de chacun, phrase de résumé et validité */
  function depCalc() {
    var a = cents(dep.a), w = depWeights(), k = Object.keys(w), s = dep.mode === "amt" ? w : spSplit(a, w), o = k.filter(function (n) { return n !== dep.payer; });
    var left = a - k.reduce(function (t, n) { return t + w[n]; }, 0), ok = false, msg;
    spForm.querySelectorAll("[data-o]").forEach(function (e) { var n = sp.ps[+e.dataset.o]; e.textContent = dep.on[n] ? ce(a > 0 ? s[n] || 0 : 0) : "—"; });
    if (!(a > 0)) msg = "Saisissez le montant.";
    else if (!k.length) msg = dep.mode === "amt" ? "Saisissez le montant de chacun." : "Cochez au moins une personne.";
    else if (dep.mode === "amt" && left) msg = left > 0 ? "Il reste " + ce(left) + " à répartir." : "Il y a " + ce(-left) + " de trop.";
    else if (dep.r) { ok = k.length === 1 && o.length === 1; msg = ok ? dep.payer + " a remboursé " + ce(a) + " à " + o[0] + "." : "Cochez seulement la personne remboursée."; }
    else {
      ok = true;
      if (!o.length) msg = dep.payer + " a payé pour soi : personne ne doit rien.";
      else if (o.length === 1) msg = o[0] + " doit " + ce(s[o[0]]) + " à " + dep.payer + ".";
      else if (o.every(function (n) { return s[n] === s[o[0]]; })) msg = etc(o) + " doivent chacun " + ce(s[o[0]]) + " à " + dep.payer + ".";
      else msg = o.map(function (n) { return n + " doit " + ce(s[n]); }).join(", ") + " à " + dep.payer + ".";
    }
    var way = depCash(), ct = F("#sp-cash-t"); if (ct && way) ct.textContent = !dep.cash ? "Laissez décoché si l'opération est déjà dans vos comptes." : (a > 0 ? ce(a) : "Le montant") + (way === "in" ? " en plus dans « " : " en moins dans « ") + depAcc().name + " ».";
    F("#sp-say").textContent = msg; F("#sp-ok").disabled = !ok; return ok;
  }
  spForm.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return; var d = t.dataset;
    if (d.by) { dep.payer = sp.ps[+d.by]; depRender(); }
    else if (d.mode) {
      if (d.mode === "amt" && dep.mode !== "amt") { var s = spSplit(cents(dep.a), depWeights()); sp.ps.forEach(function (n) { dep.v[n] = s[n] > 0 ? ctxt(s[n]) : ""; }); }
      dep.mode = d.mode; depRender();
    }
    else if (d.up || d.dn) { var n = sp.ps[+(d.up || d.dn)]; dep.pt[n] = Math.max(1, dep.pt[n] + (d.up ? 1 : -1)); depRender(); }
    else if (t.id === "sp-all") { var off = depAll(); sp.ps.forEach(function (n) { dep.on[n] = !off; if (off) dep.v[n] = ""; }); depRender(); }
    else if (t.id === "sp-no") depClose();
    else if (t.id === "sp-del") { var un = spUnlink(sp.items[dep.i]); sp.items.splice(dep.i, 1); spSave(); depClose(); spRender(); if (un) spToast("Dépense retirée, ici et dans votre argent liquide"); }
  });
  spForm.addEventListener("submit", function () {
    if (!dep || !depCalc()) return;
    var it = { lab: dep.lab.trim(), amt: cents(dep.a), payer: dep.payer, mode: dep.mode, w: depWeights() }; if (dep.r) it.r = 1;
    var way = depCash(), old = dep.i >= 0 ? sp.items[dep.i].tx : "";
    if (way && dep.cash) {
      var acc = depAcc(), oth = Object.keys(it.w)[0]; sp.acc = acc.id; it.tx = window.RAT_CASH.put(dep.tx, acc.id, (way === "in" ? it.amt : -it.amt) / 100, it.r ? "Remboursement " + (way === "in" ? "de " + it.payer : "à " + oth) : it.lab || "Dépense partagée");
      spToast(way === "in" ? "Ajouté à « " + acc.name + " »" : "Retiré de « " + acc.name + " »");
    } else if (old && !spAccs().length) it.tx = old;          // plus de compte de ce type : on ne touche à rien
    else if (old && spUnlink({ tx: old })) spToast("Opération retirée de votre argent liquide");
    if (dep.i < 0) sp.items.push(it); else sp.items[dep.i] = it;
    spSave(); depClose(); spRender();
  });
  spForm.addEventListener("input", function (e) {
    var t = e.target; if (t.id === "sp-lab") dep.lab = t.value; else if (t.id === "sp-amt") { dep.a = t.value; depCalc(); }
    else if (t.dataset.v) { var n = sp.ps[+t.dataset.v], row = t.parentNode; dep.v[n] = t.value; dep.on[n] = cents(t.value) > 0; row.classList.toggle("off", !dep.on[n]); row.querySelector("[data-on]").checked = dep.on[n]; depCalc(); }
  });
  spForm.addEventListener("change", function (e) { var t = e.target; if (t.id === "sp-cash") { dep.cash = t.checked; return depRender(); } if (t.id === "sp-acc") { dep.acc = t.value; return depCalc(); } if (!t.dataset.on) return; var n = sp.ps[+t.dataset.on]; dep.on[n] = t.checked; if (!t.checked) dep.v[n] = ""; depRender(); });
  spDlg.addEventListener("click", function (e) { if (e.target === spDlg) depClose(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !spDlg.hidden) depClose(); });

  $("#sp-addp").addEventListener("submit", function (e) {
    e.preventDefault(); var i = $("#sp-name"), msg = "";
    i.value.split(",").forEach(function (n) { n = n.trim(); if (!n) return; if (sp.ps.indexOf(n) >= 0) msg = n + " est déjà dans la liste."; else sp.ps.push(n); });
    i.value = ""; spSave(); spRender(msg); i.focus();
  });
  $("#sp-ps").addEventListener("click", function (e) {
    var b = e.target.closest("[data-rm]"); if (!b) return; var n = sp.ps[+b.dataset.rm];
    if (sp.items.some(function (it) { return it.payer === n || it.w[n]; })) return spRender(n + " figure dans une dépense : modifiez-la ou supprimez-la d'abord.");
    sp.ps.splice(+b.dataset.rm, 1); if (sp.me === n) sp.me = ""; spSave(); spRender();
  });
  $("#sp-me").addEventListener("change", function () { sp.me = this.value; spSave(); });
  $("#sp-new").addEventListener("click", function () { depOpen(-1); });
  $("#sp-list").addEventListener("click", function (e) { var b = e.target.closest("[data-ed]"); if (b) depOpen(+b.dataset.ed); });
  $("#sp-out").addEventListener("click", function (e) {
    var b = e.target.closest("[data-pay]"); if (!b) return; var t = spTr[+b.dataset.pay], w = {}; w[t.to] = 1;
    var it = { r: 1, lab: "", amt: t.v, payer: t.from, mode: "eq", w: w };
    if (spAccs().length && sp.me && (t.from === sp.me || t.to === sp.me)) return depOpen(-1, it);   // en liquide ou non ? à confirmer
    sp.items.push(it); spSave(); spRender();
  });
  $("#sp-reset").addEventListener("click", function () { if (!confirm("Effacer tous les participants et dépenses ?" + (sp.items.some(function (it) { return spTx(it.tx); }) ? " Les opérations notées dans votre argent liquide y resteront." : ""))) return; sp = { ps: [], items: [] }; spSave(); spRender(); });
  spRender();
  window.addEventListener("rat-render", function () { spRender($("#sp-msg").textContent); });   // comptes modifiés ailleurs dans l'appli

  /* ---------- choix et ordre des outils ---------- */
  var ALL = tools.map(function (t) { return { id: t.id, title: t.ico + " " + t.title }; });
  ALL.splice(ALL.findIndex(function (t) { return t.id === "voyage"; }) + 1, 0, { id: "conv", title: "💱 Convertisseur de devises" });
  ALL.push({ id: "split", title: "👥 Partage de dépenses" });
  var PK = "rat-tools", DEF_ON = ["credit", "conv", "epargne"];
  var prefs = { order: ALL.map(function (t) { return t.id; }), on: DEF_ON.slice() };
  try { var p0 = JSON.parse(localStorage.getItem(PK) || "null"); if (p0 && Array.isArray(p0.order) && Array.isArray(p0.on)) { prefs.on = p0.on; prefs.order = p0.order.filter(function (i) { return ALL.some(function (t) { return t.id === i; }); }); ALL.forEach(function (t) { if (prefs.order.indexOf(t.id) < 0) prefs.order.push(t.id); }); } } catch (e) {}
  function pSave() { try { localStorage.setItem(PK, JSON.stringify(prefs)); } catch (e) {} }
  var list = document.getElementById("tl-list");
  function applyPrefs() {
    var n = 0;
    prefs.order.forEach(function (id, i) {
      var el = document.getElementById("tl-" + id); if (!el) return;
      var on = prefs.on.indexOf(id) >= 0; el.hidden = !on; el.style.order = i; if (on) n++;
    });
    document.getElementById("tl-empty").hidden = n > 0;
    renderPick();
  }
  var pick = document.getElementById("tools-pick");
  function renderPick() {
    if (!pick) return;
    pick.innerHTML = '<div class="scard tl-pick">' + prefs.order.map(function (id, i) {
      var t = ALL.filter(function (x) { return x.id === id; })[0], on = prefs.on.indexOf(id) >= 0;
      return '<div class="tl-prow"><label><input type="checkbox" data-on="' + id + '"' + (on ? " checked" : "") + "><span>" + t.title + "</span></label></div>";
    }).join("") + "</div>" + '<p class="muted small">' + prefs.on.length + " outil" + (prefs.on.length > 1 ? "s" : "") + " affiché" + (prefs.on.length > 1 ? "s" : "") + ".</p>";
  }
  if (pick) {
    pick.addEventListener("change", function (e) {
      var c = e.target.closest("[data-on]"); if (!c) return; var id = c.dataset.on, k = prefs.on.indexOf(id);
      if (c.checked && k < 0) prefs.on.push(id); else if (!c.checked && k >= 0) prefs.on.splice(k, 1);
      pSave(); applyPrefs();
    });
  }
  document.getElementById("tl-choose").addEventListener("click", function () {
    var b = document.querySelector('[data-go="outils"]');
    var m = document.getElementById("mascot"); if (m) m.click();
    setTimeout(function () { var r = document.querySelector('[data-go="outils"]'); if (r) r.click(); }, 0);
  });
  applyPrefs();

  /* appui long sur un outil : on le glisse pour changer l'ordre */
  var drag = null, press = null, swallow = false;
  function visibles() { return Array.prototype.filter.call(list.children, function (c) { return !c.hidden; }).sort(function (a, b) { return (+a.style.order) - (+b.style.order); }); }
  list.addEventListener("pointerdown", function (e) {
    var s = e.target.closest("summary"); if (!s || e.button > 0) return;
    var el = s.parentNode, x = e.clientX, y = e.clientY, pid = e.pointerId;
    clearTimeout(press);
    press = setTimeout(function () {
      drag = { el: el, pid: pid, y: y }; window.__toolDrag = true; el.classList.add("tl-drag"); swallow = true; if (navigator.vibrate) try { navigator.vibrate(15); } catch (e) {}
      if (el.open) el.open = false;
    }, 450);
    var cancel = function (ev) { if (!drag && Math.abs(ev.clientX - x) + Math.abs(ev.clientY - y) > 8) { clearTimeout(press); } };
    document.addEventListener("pointermove", cancel, { once: false });
    var up = function () { clearTimeout(press); document.removeEventListener("pointermove", cancel); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); };
    document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
  });
  document.addEventListener("pointermove", function (e) {
    if (!drag) return; var el = drag.el, vs = visibles(), i = vs.indexOf(el);
    el.style.transform = "translateY(" + (e.clientY - drag.y) + "px)";
    var r = el.getBoundingClientRect(), mid = r.top + r.height / 2;
    var o = vs[i - 1], n = vs[i + 1];
    if (o && mid < o.getBoundingClientRect().top + o.getBoundingClientRect().height / 2) swap(el, o, e);
    else if (n && mid > n.getBoundingClientRect().top + n.getBoundingClientRect().height / 2) swap(el, n, e);
  });
  function swap(a, b, e) {
    var ia = prefs.order.indexOf(a.id.slice(3)), ib = prefs.order.indexOf(b.id.slice(3));
    prefs.order[ia] = b.id.slice(3); prefs.order[ib] = a.id.slice(3);
    var oa = a.style.order; a.style.order = b.style.order; b.style.order = oa;
    drag.y = e.clientY; a.style.transform = "";
  }
  function endDrag() { if (!drag) return; drag.el.classList.remove("tl-drag"); drag.el.style.transform = ""; drag = null; window.__toolDrag = false; pSave(); renderPick(); setTimeout(function () { swallow = false; }, 80); }
  document.addEventListener("pointerup", endDrag); document.addEventListener("pointercancel", endDrag);
  document.addEventListener("touchmove", function (e) { if (drag && e.cancelable) e.preventDefault(); }, { passive: false });
  list.addEventListener("contextmenu", function (e) { if (e.target.closest("summary")) e.preventDefault(); });
  /* le clic qui suit un glissement ne doit pas ouvrir/fermer la rubrique : on le bloque avant le gestionnaire d'ouverture */
  list.addEventListener("click", function (e) { if (swallow && e.target.closest("summary")) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
})();
