/* Boîte à outils : petits calculateurs. Autonome (utilise seulement le conteneur #tools-root et window.RAT_RATES). */
(function () {
  "use strict";
  var root = document.getElementById("tools-root"); if (!root) return;
  var nf = function (n, d) { return n.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d }); };
  var eur = function (n) { return n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" }); };
  var pc = function (n, d) { return nf(n, d == null ? 1 : d) + " %"; };
  var taux = function (n) { return n.toLocaleString("fr-FR", { maximumFractionDigits: 2 }) + " %"; };      // taux tel que saisi : « 12,5 % », pas « 13 % »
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
    return big("Intérêts économisés", eur(gain), "après indemnités") + line("Durée restante avant", nf(n1, 0) + " mois") + line("Durée restante après", nf(n2, 0) + " mois") + line("Mois gagnés", nf(n1 - n2, 0), "tot");
  }, "Hypothèse : vous gardez la même mensualité, ce qui raccourcit la durée.");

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
    if (v.mode === "rem") return big("Prix après remise de " + taux(b), eur(a * (1 - b / 100))) + line("Économie", eur(a * b / 100));
    if (v.mode === "aug") return big("Après augmentation de " + taux(b), eur(a * (1 + b / 100))) + line("Différence", eur(a * b / 100));
    if (!(b > 0)) return need;
    return big("A représente", pc(a / b * 100, 1), "de B");
  });

  /* 8. 50 / 30 / 20 */
  tool("r502030", "🥧", "Règle des 50 / 30 / 20", [{ k: "rev", label: "Revenus nets par mois (€)", ph: "ex. 2 400" }], function (v) {
    var r = num(v.rev); if (!(r > 0)) return need;
    return line("50 % · Besoins (loyer, courses, factures)", eur(r * .5)) + line("30 % · Envies (sorties, loisirs, abonnements)", eur(r * .3)) + line("20 % · Épargne et remboursement de dettes", eur(r * .2), "tot");
  }, "Une répartition de départ, à adapter à votre situation.");

  /* 9. jours avant la paie */
  tool("paie", "📆", "Combien par jour jusqu'à la paie\u00a0?", [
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
    var L = num(v.loyer), s = [num(v.s1), num(v.s2), num(v.s3), num(v.s4)], nb = s.filter(function (x) { return x > 0; }).length, com = num(v.com);
    if (!(L > 0) || nb < 2) return need;
    var rooms = s.reduce(function (a, b) { return a + Math.max(0, b); }, 0) + com, out = "";
    s.forEach(function (x, i) { if (x > 0) out += line("Chambre " + (i + 1) + " (" + nf(x + com / nb, 1) + " m²)", eur(L * (x + com / nb) / rooms)); });
    return out;
  }, "Répartition au prorata de la surface (parties communes divisées à parts égales).");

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
    return big("Budget total", eur(tot), "pour " + n + " personne" + (n > 1 ? "s" : "") + " · " + j + " jour" + (j > 1 ? "s" : "")) + line("Sur place (dépenses courantes)", eur(j * d * n)) +
      (rates[v.cur] ? line("À prévoir en " + v.cur, nf(loc, 0) + " " + v.cur) : "");
  });

  /* ---------- rendu ---------- */
  var html = "";
  tools.forEach(function (t) {
    html += '<details class="acc tool" id="tl-' + t.id + '"><summary>' + t.ico + " " + t.title + (t.note ? " " + ratI("tl-" + t.id) : "") + '</summary><div class="accbody">' + (t.note ? ratIx("tl-" + t.id, t.note) : "") + t.fields.map(function (f) { return fieldHtml(t.id, f); }).join("") +
      '<div class="tl-out" id="tlo-' + t.id + '" aria-live="polite"></div>' + "</div></details>";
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
  html += '<details class="acc tool" id="tl-split"><summary>👥 Partage de dépenses ' + ratI("tl-split") + '</summary><div class="accbody">' + ratIx("tl-split", "Pour chaque dépense, choisissez qui a payé et pour qui : à parts égales, en parts ou en montants exacts. L'outil indique qui doit rembourser combien, en peu de virements. Ce que vous payez ou recevez peut aussi être noté dans votre argent liquide ou un autre compte.") +
    '<label class="tl-sp-g">Groupe<select id="sp-g"></select></label><p class="tl-sp-say" id="sp-shared" hidden></p><button type="button" class="btn ghost tl-sp-share" id="sp-share">Partager ce groupe</button>' +
    '<h4 class="tl-sp-h">Participants</h4><div class="tl-sp-ps" id="sp-ps"></div><form class="tl-sp-add" id="sp-addp"><input id="sp-name" type="text" autocomplete="off" placeholder="Ajouter un prénom" aria-label="Ajouter un prénom"><button type="submit" class="btn ghost">Ajouter</button></form><p class="small neg" id="sp-msg" role="status"></p><label id="sp-me-l" hidden>Vous êtes ' + ratI("sp-me") + ratIx("sp-me", "Pour noter dans vos comptes ce que vous payez ou recevez.") + '<select id="sp-me"></select></label>' +
    '<h4 class="tl-sp-h">Dépenses</h4><ul id="sp-list" class="tl-sp-list"></ul><button type="button" id="sp-new" class="btn tl-sp-new">+ Ajouter une dépense</button><div class="tl-out" id="sp-out"></div><button type="button" class="btn ghost" id="sp-reset">Tout effacer</button>' + "</div></details>";
  root.innerHTML = '<h2>Boîte à outils ' + ratI("tl") + '</h2>' + ratIx("tl", "Des petits calculateurs. Rien n'est enregistré dans vos comptes, sauf si vous le demandez dans le partage de dépenses.") + '<div id="tl-list">' + html + '</div><div id="tl-empty" class="tl-empty" hidden><p class="muted">Aucun outil affiché pour le moment.</p></div><button type="button" class="btn ghost" id="tl-choose">Choisir mes outils</button>';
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
  /* chaque compte Rat d'Or a ses groupes sur l'appareil. « rat-split-own » = { compte: clé } ; les groupes déjà là gardent leur clé et vont au premier compte connecté */
  var SPK = spKey(), SG = spLoad(), sp = spCur(), dep = null, spTr = [];
  var spDlg = document.createElement("div"); spDlg.className = "modal"; spDlg.id = "dlg-split"; spDlg.hidden = true;
  spDlg.innerHTML = '<form class="sheet" id="sp-form" role="dialog" aria-modal="true" aria-labelledby="sp-title" onsubmit="return false" autocomplete="off"></form>'; document.body.appendChild(spDlg);
  var spForm = spDlg.firstChild, F = function (s) { return spForm.querySelector(s); };
  var cents = function (s) { return Math.round(num(s) * 100); }, ce = function (c) { return eur(c / 100); }, ctxt = function (c) { return nf(c / 100, 2).replace(/\s/g, ""); };
  var etc = function (a) { return a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " et " + a[a.length - 1]; };
  /* « rat-split » est l'ancien format (partage égal entre tous) : repris une fois, laissé intact */
  function spCur() { return SG.gs.filter(function (g) { return g.id === SG.cur; })[0] || SG.gs[0]; }
  function spKey() {
    try {
      var m = JSON.parse(localStorage.getItem("rat-sync") || "null"), u = m && m.uid || localStorage.getItem("rat-owner"); if (!u) return "";      // personne n'est connecté : rien n'est lu ni écrit
      var o = JSON.parse(localStorage.getItem("rat-split-own") || "null") || {};
      if (!o[u]) { o[u] = Object.keys(o).some(function (k) { return o[k] === "rat-split2"; }) ? "rat-split2-" + u : "rat-split2"; localStorage.setItem("rat-split-own", JSON.stringify(o)); }
      return o[u];
    } catch (e) { return ""; }
  }
  function spSwitch() { var k = spKey(); if (k === SPK) return; if (!spDlg.hidden) depClose(); if (!gDlg.hidden) gClose(); SPK = k; SG = spLoad(); sp = spCur(); }      // un autre compte vient de se connecter
  function spLoad() {
    try { var s = JSON.parse(SPK && localStorage.getItem(SPK) || "null"); if (s && Array.isArray(s.gs) && s.gs.length) return s; } catch (e) {}
    var n = spGroup(), all0 = { cur: n.id, gs: [n] }; if (SPK !== "rat-split2") return all0;
    try {
      var o = JSON.parse(localStorage.getItem("rat-split") || "null"); if (!o || !Array.isArray(o.items)) return all0;
      String(o.who || "").split(",").forEach(function (x) { x = x.trim(); if (x && n.ps.indexOf(x) < 0) n.ps.push(x); });
      var all = n.ps.slice();
      o.items.forEach(function (it) {
        var w = {}, amt = Math.round(it.amt * 100); if (!(amt > 0) || !it.payer) return;
        (all.length ? all : [it.payer]).forEach(function (x) { w[x] = 1; }); if (n.ps.indexOf(it.payer) < 0) n.ps.push(it.payer);
        n.items.push({ id: spId(), lab: it.lab || "", amt: amt, payer: it.payer, mode: "eq", w: w });
      });
    } catch (e) {}
    return all0;
  }
  function spSave() { if (SPK) try { localStorage.setItem(SPK, JSON.stringify(SG)); } catch (e) {} }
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
  /* lien avec les comptes (app.js). sp.tx[dépense] = opération créée dans le compte choisi, connue de cet appareil seulement */
  var spAccs = function () { return window.RAT_ACC ? window.RAT_ACC.accounts() : []; }, spTx = function (id) { return id && window.RAT_ACC ? window.RAT_ACC.get(id) : null; };
  var spToast = function (t) { if (window.toast) window.toast(t); };
  var spAccName = function (id) { var a = spAccs().filter(function (x) { return x.id === id; })[0]; return a ? a.name : ""; };
  function spUnlink(id) { var t = sp.tx[id]; delete sp.tx[id]; if (!spTx(t)) return false; window.RAT_ACC.del(t); return true; }
  /* dépense modifiée par quelqu'un d'autre : on ne touche pas au compte, on le signale */
  function spDiff(it) { var t = spTx(sp.tx[it.id]); return t && Math.round(Math.abs(t.amount) * 100) !== it.amt ? ce(Math.round(Math.abs(t.amount) * 100)) + " notés dans votre compte : touchez pour vérifier" : ""; }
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
    $("#sp-list").innerHTML = sp.items.map(function (it) { return '<li><button type="button" data-ed="' + esc(it.id) + '"><span><b>' + esc(it.r ? "Remboursement" : it.lab || "Dépense") + "</b><small>" + esc(spWho(it)) + (spTx(sp.tx[it.id]) ? " · " + esc(spAccName(spTx(sp.tx[it.id]).acc)) : "") + "</small>" + (spDiff(it) ? '<small class="neg">' + esc(spDiff(it)) + "</small>" : "") + "</span><strong>" + ce(it.amt) + "</strong></button></li>"; }).join("");
    $("#sp-new").disabled = sp.ps.length < 2; spHead();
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
  // un montant saisi peut être un petit calcul (« 12,50+3×4,20 »)
  function amtc(s) { var v = window.RAT_CALC.valeur(s); return v > 0 ? Math.round(v * 100) : 0; }
  function depOpen(id, pre) {
    var it = id ? spFind(id) : pre || null, i = id ? 1 : -1, tx = id && spTx(sp.tx[id]); if (id && !it) return; dep = { id: id, tx: tx ? sp.tx[id] : "", by0: it ? it.payer : "", acc: tx ? tx.acc : "", i: i, r: !!it && !!it.r, lab: it ? it.lab : "", a: it ? ctxt(it.amt) : "", payer: it ? it.payer : sp.ps[0], mode: it ? it.mode : "eq", on: {}, pt: {}, v: {}, art: null, reste: {}, lu: null, date: "", bons: 0 };
    sp.ps.forEach(function (n) { var x = it ? it.w[n] || 0 : 1; dep.on[n] = x > 0; dep.pt[n] = it && it.mode === "pt" && x ? x : 1; dep.v[n] = it && it.mode === "amt" && x ? ctxt(x) : ""; });
    depRender(); spDlg.hidden = false; document.body.style.overflow = "hidden"; spDlg.scrollTop = 0;
  }
  function depClose() { spDlg.hidden = true; document.body.style.overflow = ""; dep = null; }
  /* photo du ticket : remplit la dépense. dep.art = articles, chacun avec les personnes qui l'ont pris ; dep.reste = qui partage l'écart avec le total */
  function depPhoto() {
    var d = dep; window.RAT_TICKET.photo().then(function (r) {
      if (!r || dep !== d) return; var tous = function () { var o = {}; sp.ps.forEach(function (n) { o[n] = true; }); return o; };
      if (r.total) dep.a = ctxt(r.total); if (r.magasin) dep.lab = r.magasin; dep.date = r.date; dep.bons = r.bons;
      dep.art = r.articles.length ? r.articles.map(function (x) { return { n: x[0], p: x[1], q: tous() }; }) : null; dep.reste = tous(); if (dep.mode === "art") dep.mode = "eq";
      dep.lu = window.RAT_TICKET.bilan(r, eur); depRender(); spDlg.scrollTop = spForm.scrollTop = 0;
    });
  }
  function artReste() { return amtc(dep.a) - dep.art.reduce(function (s, x) { return s + x.p; }, 0); }
  // part de chacun d'après les articles, au centime près
  function artParts() {
    var w = {}; dep.art.concat({ p: artReste(), q: dep.reste }).forEach(function (x) {
      var q = {}; sp.ps.forEach(function (n) { if (x.q[n]) q[n] = 1; }); if (!x.p || !Object.keys(q).length) return;
      var s = spSplit(Math.abs(x.p), q); Object.keys(q).forEach(function (n) { w[n] = (w[n] || 0) + (x.p < 0 ? -1 : 1) * (s[n] || 0); });
    }); return w;
  }
  function artLigne(x, i) {
    return '<div class="tl-sp-art"' + (i < 0 ? ' id="sp-reste"' : "") + '><div><span>' + (i < 0 ? "" : esc(x.n)) + "</span>" + (i < 0 ? "<b></b>" : '<input type="text" inputmode="decimal" id="sp-ap' + i + '" data-ap="' + i + '" data-calc value="' + esc(ctxt(x.p)) + '" aria-label="Prix de ' + esc(x.n) + '">') + "</div><p>" +
      sp.ps.map(function (n, k) { return '<button type="button" id="sp-q' + i + "_" + k + '" class="tl-sp-p' + (x.q[n] ? " on" : "") + '" data-q="' + i + '" data-n="' + k + '" aria-pressed="' + !!x.q[n] + '">' + esc(n) + "</button>"; }).join("") + "</p></div>";
  }
  function depWeights() {
    if (dep.mode === "art") { var p = artParts(), r = {}; Object.keys(p).forEach(function (n) { if (p[n] > 0) r[n] = p[n]; }); return r; }
    var w = {}; sp.ps.forEach(function (n) { var x = !dep.on[n] ? 0 : dep.mode === "amt" ? amtc(dep.v[n]) : dep.mode === "pt" ? dep.pt[n] : 1; if (x > 0) w[n] = x; }); return w;
  }
  /* sens de l'opération pour l'utilisateur : "out" il paie, "in" il reçoit, "" elle ne le concerne pas. Tant qu'on ne sait pas qui il est, la question est posée */
  function depWay() {
    var k = Object.keys(depWeights()), me = sp.ps.indexOf(sp.me) >= 0 ? sp.me : "", tx = spTx(dep.tx);
    if (!spAccs().length) return ""; if (me ? dep.payer === me : !dep.r) return "out"; if (me && dep.r && k.length === 1 && k[0] === me) return "in";
    return tx && dep.payer === dep.by0 ? tx.amount > 0 ? "in" : "out" : "";
  }
  function depAll() { return sp.ps.every(function (n) { return dep.on[n]; }); }
  function depAccHtml() {
    var way = depWay(), known = sp.ps.indexOf(sp.me) >= 0; if (!way) return "";
    return '<label class="tl-sp-acc">' + (way === "in" ? "Reçu sur" : dep.r ? "Remboursé avec" : known ? "Payé avec" : "Si c'est vous, payé avec") + '<select id="sp-acc"><option value="">Ne pas noter dans mes comptes</option>' +
      spAccs().map(function (a) { return '<option value="' + esc(a.id) + '"' + (a.id === dep.acc ? " selected" : "") + ">" + esc(a.name) + "</option>"; }).join("") + '</select><small id="sp-acc-t"></small></label>';
  }
  function depRender() {
    var act = document.activeElement, keep = act && spForm.contains(act) ? act.id : "";
    spForm.innerHTML = '<h3 id="sp-title">' + (dep.r ? "Remboursement" : dep.i < 0 ? "Nouvelle dépense" : "Modifier la dépense") + '</h3>' + (dep.lu ? '<div class="tk-lu" role="status"><b>' + esc(dep.lu[0]) + "</b>" + esc(dep.lu[1]) + "</div>" : "") + '<div class="tl-sp-two">' +
      (dep.r ? "" : '<label>Pour quoi ?<input id="sp-lab" type="text" maxlength="120" placeholder="ex. Restaurant" value="' + esc(dep.lab) + '"></label>') + '<label>Montant (€)<span class="' + (dep.r ? "" : "amt-wrap") + '"><input id="sp-amt" type="text" inputmode="decimal" autocomplete="off" placeholder="0,00" data-calc="sp-calc" value="' + esc(dep.a) + '">' + (dep.r ? "" : '<button type="button" class="cam-btn" id="sp-cam" aria-label="Lire le ticket avec la caméra">' + window.RAT_TICKET.icone + "</button>") + '</span></label></div><div id="sp-calc" class="amt-calc" hidden></div>' +
      '<h4 class="tl-sp-h">Payé par</h4><div class="tl-sp-ps">' + sp.ps.map(function (n, i) { return '<button type="button" id="sp-by' + i + '" class="tl-sp-p' + (n === dep.payer ? " on" : "") + '" data-by="' + i + '" aria-pressed="' + (n === dep.payer) + '">' + esc(n) + "</button>"; }).join("") + "</div>" +
      '<div class="tl-sp-hd"><h4 class="tl-sp-h">Pour qui ?</h4>' + (dep.r || dep.mode === "art" ? "" : '<button type="button" class="linkbtn" id="sp-all">' + (depAll() ? "Tout décocher" : "Tout cocher") + "</button>") + "</div>" +
      (dep.r ? "" : '<div class="tl-sp-seg">' + [["eq", "Égal"], ["pt", "Parts"], ["amt", "Montants"]].concat(dep.art ? [["art", "Articles"]] : []).map(function (m) { return '<button type="button" id="sp-m-' + m[0] + '" data-mode="' + m[0] + '" class="' + (dep.mode === m[0] ? "on" : "") + '" aria-pressed="' + (dep.mode === m[0]) + '">' + m[1] + "</button>"; }).join("") + "</div>") +
      (dep.mode === "art" ? dep.art.map(artLigne).join("") + artLigne({ q: dep.reste }, -1) : sp.ps.map(function (n, i) {
        return '<div class="tl-sp-w' + (dep.on[n] ? "" : " off") + '"><label><input type="checkbox" id="sp-on' + i + '" data-on="' + i + '"' + (dep.on[n] ? " checked" : "") + "><span>" + esc(n) + "</span></label>" +
          (dep.mode === "pt" && dep.on[n] ? '<span class="tl-sp-st"><button type="button" id="sp-dn' + i + '" data-dn="' + i + '" aria-label="Une part de moins pour ' + esc(n) + '">−</button><b>' + dep.pt[n] + '</b><button type="button" id="sp-up' + i + '" data-up="' + i + '" aria-label="Une part de plus pour ' + esc(n) + '">+</button></span>' : "") +
          (dep.mode === "amt" ? '<input type="text" inputmode="decimal" id="sp-v' + i + '" data-v="' + i + '" data-calc placeholder="0,00" value="' + esc(dep.v[n]) + '" aria-label="Montant pour ' + esc(n) + '">' : '<output data-o="' + i + '"></output>') + "</div>";
      }).join("")) + '<p class="tl-sp-say" id="sp-say" aria-live="polite"></p>' + depAccHtml() +
      '<div class="actions">' + (dep.i >= 0 ? '<button type="button" class="btn danger" id="sp-del">Supprimer</button>' : "") + '<button type="button" class="btn ghost" id="sp-no">Annuler</button><button type="submit" class="btn" id="sp-ok">Enregistrer</button></div>';
    if (keep && document.getElementById(keep)) document.getElementById(keep).focus();
    depCalc();
  }
  /* parts de chacun, phrase de résumé et validité */
  function depCalc() {
    var a = amtc(dep.a), w = depWeights(), k = Object.keys(w), libre = dep.mode === "amt" || dep.mode === "art", s = libre ? w : spSplit(a, w), o = k.filter(function (n) { return n !== dep.payer; });
    var left = a - k.reduce(function (t, n) { return t + w[n]; }, 0), ok = false, msg;
    spForm.querySelectorAll("[data-o]").forEach(function (e) { var n = sp.ps[+e.dataset.o]; e.textContent = dep.on[n] ? ce(a > 0 ? s[n] || 0 : 0) : "—"; });
    var trou = null;
    if (dep.mode === "art") {
      var e = artReste(), li = F("#sp-reste"), qui = function (x) { return sp.ps.some(function (n) { return x.q[n]; }); }; li.hidden = !e;
      var nomR = e > 0 ? "Reste du ticket" : -e === dep.bons ? "Bons d'achat, cartes cadeaux" : "Remise ou écart"; li.querySelector("span").textContent = nomR; li.querySelector("b").textContent = ce(e);
      trou = dep.art.filter(function (x) { return x.p && !qui(x); })[0] || (e && !qui({ q: dep.reste }) ? { n: nomR } : null);
    }
    if (!(a > 0)) msg = "Saisissez le montant.";
    else if (trou) msg = "Touchez qui a pris « " + trou.n + " ».";
    else if (dep.mode === "art" && left) msg = "Vérifiez le prix des articles : la part d'une personne tombe sous zéro.";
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
    var way = depWay(), ct = F("#sp-acc-t");
    if (ct && way) ct.textContent = !spAccName(dep.acc) ? "Choisissez un compte pour y inscrire l'opération, sauf si elle y est déjà." : (a > 0 ? ce(a) : "Le montant") + (way === "in" ? " en plus dans « " : " en moins dans « ") + spAccName(dep.acc) + " ».";
    F("#sp-say").textContent = msg; F("#sp-ok").disabled = !ok; return ok;
  }
  spForm.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return; var d = t.dataset;
    if (t.id === "sp-cam") depPhoto();
    else if (d.q) { var x = +d.q < 0 ? dep.reste : dep.art[+d.q].q, qn = sp.ps[+d.n]; x[qn] = !x[qn]; t.classList.toggle("on", x[qn]); t.setAttribute("aria-pressed", x[qn]); depCalc(); }
    else if (d.by) { dep.payer = sp.ps[+d.by]; depRender(); }
    else if (d.mode) {
      if (d.mode === "amt" && dep.mode !== "amt") { var s = spSplit(amtc(dep.a), depWeights()); sp.ps.forEach(function (n) { dep.v[n] = s[n] > 0 ? ctxt(s[n]) : ""; }); }
      dep.mode = d.mode; depRender();
    }
    else if (d.up || d.dn) { var n = sp.ps[+(d.up || d.dn)]; dep.pt[n] = Math.max(1, dep.pt[n] + (d.up ? 1 : -1)); depRender(); }
    else if (t.id === "sp-all") { var off = depAll(); sp.ps.forEach(function (n) { dep.on[n] = !off; if (off) dep.v[n] = ""; }); depRender(); }
    else if (t.id === "sp-no") depClose();
    else if (t.id === "sp-del") { var un = spUnlink(dep.id), del = dep.id; sp.items = sp.items.filter(function (x) { return x.id !== del; }); spGone("i:" + del); depClose(); spChanged(); spRender(); if (un) spToast("Dépense retirée, ici et dans votre compte"); }
  });
  function depExtra() { var o = {}; if (dep.date) o.date = dep.date; if (dep.art) o.ticket = dep.art.map(function (x) { return [x.n, x.p]; }); if (o.ticket && dep.bons && artReste() === -dep.bons) o.ticket.push(["Bons d'achat, cartes cadeaux", -dep.bons]); return o; }
  spForm.addEventListener("submit", function () {
    if (!dep || !depCalc()) return;
    var id = dep.id || spId(), it = { id: id, lab: dep.lab.trim(), amt: amtc(dep.a), payer: dep.payer, mode: dep.mode === "art" ? "amt" : dep.mode, w: depWeights() }; if (dep.r) it.r = 1;
    var way = depWay(), old = sp.tx[id], acc = spAccName(dep.acc);
    if (way && acc) {
      if (!dep.r && sp.ps.indexOf(sp.me) < 0) spSetMe(it.payer);      // payé avec son compte : on sait maintenant qui est l'utilisateur
      sp.tx[id] = window.RAT_ACC.put(dep.tx, dep.acc, (way === "in" ? it.amt : -it.amt) / 100, it.r ? "Remboursement " + (way === "in" ? "de " + it.payer : "à " + Object.keys(it.w)[0]) : it.lab || "Dépense partagée", depExtra());
      spToast("Noté dans « " + acc + " »");
    } else if (old && spAccs().length && spUnlink(id))        // comptes indisponibles : on ne touche à rien
      spToast("Opération retirée de votre compte");
    var k = sp.items.indexOf(spFind(id)); if (k < 0) sp.items.push(it); else sp.items[k] = it;
    spTouch("i:" + id); depClose(); spChanged(); spRender();
  });
  spForm.addEventListener("input", function (e) {
    var t = e.target; if (t.id === "sp-lab") dep.lab = t.value; else if (t.id === "sp-amt") { dep.a = t.value; depCalc(); }
    else if (t.dataset.ap) { dep.art[+t.dataset.ap].p = amtc(t.value); depCalc(); }
    else if (t.dataset.v) { var n = sp.ps[+t.dataset.v], row = t.parentNode; dep.v[n] = t.value; dep.on[n] = amtc(t.value) > 0; row.classList.toggle("off", !dep.on[n]); row.querySelector("[data-on]").checked = dep.on[n]; depCalc(); }
  });
  spForm.addEventListener("change", function (e) { var t = e.target; if (t.id === "sp-acc") { dep.acc = t.value; return depCalc(); } if (!t.dataset.on) return; var n = sp.ps[+t.dataset.on]; dep.on[n] = t.checked; if (!t.checked) dep.v[n] = ""; depRender(); });
  spDlg.addEventListener("click", function (e) { if (e.target === spDlg) depClose(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !spDlg.hidden) depClose(); });

  $("#sp-addp").addEventListener("submit", function (e) {
    e.preventDefault(); var i = $("#sp-name"), msg = "";
    i.value.split(",").forEach(function (n) { n = n.trim().slice(0, 60); if (!n) return; if (sp.ps.indexOf(n) >= 0) msg = n + " est déjà dans la liste."; else { sp.ps.push(n); spTouch("p:" + n); } });
    i.value = ""; spChanged(); spRender(msg); i.focus();
  });
  $("#sp-ps").addEventListener("click", function (e) {
    var b = e.target.closest("[data-rm]"); if (!b) return; var n = sp.ps[+b.dataset.rm];
    if (sp.items.some(function (it) { return it.payer === n || it.w[n]; })) return spRender(n + " figure dans une dépense : modifiez-la ou supprimez-la d'abord.");
    sp.ps.splice(+b.dataset.rm, 1); spGone("p:" + n); if (sp.me === n) spSetMe(""); spChanged(); spRender();
  });
  $("#sp-me").addEventListener("change", function () { spSetMe(this.value); spChanged(); });
  $("#sp-new").addEventListener("click", function () { depOpen(""); });
  $("#sp-list").addEventListener("click", function (e) { var b = e.target.closest("[data-ed]"); if (b) depOpen(b.dataset.ed); });
  $("#sp-out").addEventListener("click", function (e) {
    var b = e.target.closest("[data-pay]"); if (!b) return; var t = spTr[+b.dataset.pay], w = {}; w[t.to] = 1;
    var it = { id: spId(), r: 1, lab: "", amt: t.v, payer: t.from, mode: "eq", w: w };
    if (spAccs().length && sp.me && (t.from === sp.me || t.to === sp.me)) return depOpen("", it);   // avec quel compte ? à confirmer
    sp.items.push(it); spTouch("i:" + it.id); spChanged(); spRender();
  });
  /* ---------- groupes : plusieurs listes de dépenses, chacune partageable avec d'autres utilisateurs ----------
     Partagé : nom, participants, dépenses, et qui a rejoint. Jamais partagé : sp.me, et sp.tx (opérations dans mes comptes). */
  function GR() { return window.RAT_GRP; }
  function spId() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
  function spGroup(name) { return { id: spId(), n: name || "Mes dépenses", ps: [], items: [], me: "", tx: {}, st: {}, dels: {}, jo: {}, sh: null }; }
  function spTouch(k) { sp.st[k] = Math.max(Date.now(), (sp.st[k] || 0) + 1, (sp.dels[k] || 0) + 1); delete sp.dels[k]; }
  function spGone(k) { sp.dels[k] = Math.max(Date.now(), (sp.st[k] || 0) + 1); delete sp.st[k]; }
  function spFind(id) { return sp.items.filter(function (it) { return it.id === id; })[0] || null; }
  function spChanged() { if (sp.sh) { sp.sh.dirty = 1; spSoon(1200); } spSave(); }
  function spSetMe(n) { sp.me = n; if (sp.sh) spJoined(); }
  function spJoined() { sp.sh.k = sp.sh.k || spId(); sp.jo[sp.sh.k] = sp.me || ""; spTouch("m:" + sp.sh.k); }
  function spEnts(g) {
    var e = { n: g.n }; g.ps.forEach(function (n) { e["p:" + n] = 1; }); g.items.forEach(function (it) { e["i:" + it.id] = it; }); Object.keys(g.jo).forEach(function (k) { e["m:" + k] = g.jo[k]; });
    return e;
  }
  /* données reçues d'un autre utilisateur : on ne garde que ce qui a la bonne forme */
  function spClean(rem) {
    var out = { ents: {}, dels: {} }, str = function (s, max) { return typeof s === "string" && s.length <= max; }, pos = function (v) { return typeof v === "number" && isFinite(v) && v > 0 && Math.floor(v) === v; };
    if (!rem || typeof rem !== "object") return out; var E = rem.ents || {}, D = rem.dels || {};
    Object.keys(E).forEach(function (k) {
      var e = E[k], v = e && e.val, t = k.slice(0, 2), ok = false; if (!e || !isFinite(+e.ts) || +e.ts > Date.now() + 864e5) return;
      if (k === "n") ok = str(v, 80) && v.trim(); else if (t === "p:") { ok = k.length > 2 && k.length < 63; v = 1; } else if (t === "m:") ok = str(v, 60);
      else if (t === "i:" && v && typeof v === "object" && v.id === k.slice(2) && str(v.lab, 200) && str(v.payer, 60) && v.payer && pos(v.amt) && ["eq", "pt", "amt"].indexOf(v.mode) >= 0 && v.w && typeof v.w === "object") {
        var w = {}, names = Object.keys(v.w); ok = names.length > 0 && names.every(function (n) { w[n] = v.w[n]; return n && n.length <= 60 && pos(w[n]); });
        if (v.mode === "amt" && ok) ok = names.reduce(function (s, n) { return s + w[n]; }, 0) === v.amt;
        if (v.r && names.length !== 1) ok = false;
        v = { id: v.id, lab: v.lab, amt: v.amt, payer: v.payer, mode: v.mode, w: w }; if (e.val.r) v.r = 1;
      }
      if (ok) out.ents[k] = { ts: +e.ts, val: v };
    });
    Object.keys(D).forEach(function (k) { if (/^[pim]:/.test(k) && isFinite(+D[k]) && +D[k] <= Date.now() + 864e5) out.dels[k] = +D[k]; });
    return out;
  }
  function spApply(g, r) {
    g.ps = []; g.items = []; g.jo = {}; g.st = r.stamps; g.dels = r.dels;
    Object.keys(r.ordered).forEach(function (k) { var v = r.ordered[k], id = k.slice(2); if (k === "n") g.n = v; else if (k[0] === "p") g.ps.push(id); else if (k[0] === "i") g.items.push(v); else if (k[0] === "m") g.jo[id] = v; });
    g.items.forEach(function (it) { [it.payer].concat(Object.keys(it.w)).forEach(function (n) { if (g.ps.indexOf(n) < 0) { g.ps.push(n); delete g.dels["p:" + n]; g.st["p:" + n] = Date.now(); } }); });   // retiré par l'un pendant que l'autre l'utilisait
    if (g.me && g.ps.indexOf(g.me) < 0) g.me = "";
  }
  /* synchronisation du groupe affiché : une lecture à l'ouverture, puis une par minute tant que l'outil est à l'écran */
  var spTimer = null, spBusy = false, spLast = 0;
  function spOnScreen() { var v = document.getElementById("view-tools"); return document.visibilityState === "visible" && v && v.classList.contains("active") && !document.body.classList.contains("in-settings") && root.querySelector("#tl-split").open; }
  function spSoon(ms) { clearTimeout(spTimer); spTimer = setTimeout(function () { var d = spDirty(); spSync(d || sp).catch(function () {}); }, ms); }
  function spDirty() { return SG.gs.filter(function (g) { return g.sh && g.sh.dirty; })[0]; }
  function spSync(g, create) {
    if (!g.sh || !GR() || !GR().ready()) return Promise.resolve(); if (spBusy) { spSoon(1500); return Promise.resolve(); }
    spBusy = true; spLast = Date.now(); var sent = 0;
    return GR().sync(g.sh.c, {
      create: create, clean: spClean,
      get: function () { if (!spDlg.hidden && g === sp) return null; sent = g.sh.dirty ? 1 : 0; g.sh.dirty = 0; return { ents: spEnts(g), stamps: g.st, dels: g.dels }; },
      set: function (r) { if (r.localChanged) { spApply(g, r); if (g === sp) spRender($("#sp-msg").textContent); } }
    }).then(function (r) {
      if (r.skip) { spSoon(3000); return r; }
      if (r.gone) { g.sh = null; g.jo = {}; spToast("Le partage de « " + g.n + " » est arrêté. Vous gardez une copie du groupe."); }
      else { g.sh.own = r.owner; g.sh.at = Date.now(); g.sh.err = ""; }
      if (spDirty()) spSoon(800);
      return r;
    }, function (e) { if (g.sh) { if (sent) g.sh.dirty = 1; g.sh.err = e.message; } throw e; }).finally(function () { spBusy = false; spSave(); spHead(); });
  }
  function spQuiet() { spSync(sp).catch(function () {}); }
  setInterval(function () { if (sp.sh && spOnScreen() && Date.now() - spLast > 58000) spQuiet(); }, 5000);
  function spWake() { setTimeout(function () { if (sp.sh && spOnScreen() && Date.now() - spLast > 4000) spQuiet(); }, 60); }
  document.addEventListener("visibilitychange", spWake); $("#tl-split").addEventListener("toggle", spWake); window.addEventListener("online", spWake);
  function spReste() { if (spDirty()) spSoon(3000); }                          // dépenses notées sans réseau : envoyées dès son retour, même si l'outil est fermé
  window.addEventListener("online", spReste); setTimeout(spReste, 5000);
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest('.tabs [data-view="tools"]')) spWake(); });

  function spHead() {
    $("#sp-g").innerHTML = SG.gs.map(function (g) { return '<option value="' + esc(g.id) + '"' + (g === sp ? " selected" : "") + ">" + esc(g.n) + (g.sh ? " (partagé)" : "") + "</option>"; }).join("") + '<option value="+">+ Nouveau groupe</option><option value="@">Rejoindre avec un code</option>';
    var s = sp.sh, who = Object.keys(sp.jo).map(function (k) { return sp.jo[k]; }), nm = who.filter(Boolean), n = who.length;
    $("#sp-shared").hidden = !s; $("#sp-share").textContent = s ? "Inviter quelqu'un" : "Partager ce groupe"; $("#sp-share").disabled = false;
    if (s) $("#sp-shared").innerHTML = "<b>Groupe partagé</b><br>" + (n < 2 ? "Personne d'autre ne l'a encore rejoint." : n + " appareils l'utilisent" + (nm.length ? " : " + esc(etc(nm.filter(function (x, i) { return nm.indexOf(x) === i; }))) : "") + ".") +
      '<br><small class="' + (s.err ? "neg" : "muted") + '">' + (s.err ? esc(s.err) : s.at ? "À jour à " + new Date(s.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" }) : "Envoi…") + "</small>";
    $("#sp-reset").textContent = s ? s.own ? "Arrêter le partage" : "Quitter le groupe" : SG.gs.length > 1 ? "Supprimer ce groupe" : "Tout effacer";
    $("#sp-reset").hidden = !s && SG.gs.length < 2 && !sp.ps.length && !sp.items.length;
  }
  function spGo(g) { sp = g; SG.cur = g.id; spSave(); spRender(); spWake(); }
  function spDropGroup() { SG.gs = SG.gs.filter(function (g) { return g !== sp; }); if (!SG.gs.length) SG.gs.push(spGroup()); spGo(SG.gs[0]); }

  /* petite fenêtre : nouveau groupe, code à saisir, invitation à envoyer */
  var gDlg = document.createElement("div"); gDlg.className = "modal"; gDlg.id = "dlg-split-g"; gDlg.hidden = true;
  gDlg.innerHTML = '<form class="sheet" role="dialog" aria-modal="true" aria-labelledby="sg-title" onsubmit="return false" autocomplete="off"></form>'; document.body.appendChild(gDlg);
  var gForm = gDlg.firstChild, gMode = "", gq = function (s) { return gForm.querySelector(s); };
  function gOpen(mode, val) {
    gMode = mode; var inv = mode === "inv";
    gForm.innerHTML = inv ? '<h3 id="sg-title">Inviter dans « ' + esc(sp.n) + ' » ' + ratI("sg") + '</h3>' + ratIx("sg", "Envoyez ce lien à chaque personne du groupe. Elle le voit et y note ses dépenses depuis son téléphone, avec son propre compte Rat d'Or.") + '<div class="codebox" id="sg-code">' + esc(GR().pretty(sp.sh.c).replace(/^((?:[^-]+-){3}[^-]+)-/, "$1\n")) + '</div>' +
      '<div class="tl-sg-send"><button type="button" class="btn" data-sg="sms">SMS</button><button type="button" class="btn" data-sg="wa">WhatsApp</button><button type="button" class="btn ghost" data-sg="copy">Copier</button>' + (navigator.share ? '<button type="button" class="btn ghost" data-sg="send">Autre</button>' : "") + "</div>" +
      '<p class="muted small">Toute personne qui a ce lien peut rejoindre le groupe et modifier ses dépenses. Vos comptes ne sont jamais partagés.</p><div class="actions"><button type="button" class="btn ghost" id="sg-no">Fermer</button></div>'
      : '<h3 id="sg-title">' + (mode === "new" ? "Nouveau groupe" : "Rejoindre un groupe") + "</h3><label>" + (mode === "new" ? "Nom du groupe" : "Code d'invitation") + '<input id="sg-in" type="text" maxlength="' + (mode === "new" ? 40 : 60) + '" placeholder="' + (mode === "new" ? "ex. Week-end au ski" : "XXXX-XXXX-XXXX-…") + '" value="' + esc(val || "") + '"></label><p class="neg small" id="sg-msg" role="status"></p><div class="actions"><button type="button" class="btn ghost" id="sg-no">Annuler</button><button type="submit" class="btn" id="sg-ok">' + (mode === "new" ? "Créer" : "Rejoindre") + "</button></div>";
    gDlg.hidden = false; document.body.style.overflow = "hidden"; if (!inv && !val) gq("#sg-in").focus();
  }
  function gClose() { gDlg.hidden = true; document.body.style.overflow = ""; }
  function gText() { return "Rejoins le groupe de dépenses « " + sp.n + " » dans Rat d'Or. Ouvre ce lien et connecte-toi avec ton compte :\n" + GR().link(sp.sh.c) + "\nSi le lien ne s'ouvre pas dans l'appli : Outils › Partage de dépenses › Rejoindre avec un code, puis saisis " + GR().pretty(sp.sh.c); }
  gForm.addEventListener("click", function (e) {
    var t = e.target.closest("button"); if (!t) return; if (t.id === "sg-no") return gClose(); var k = t.dataset.sg;
    if (k === "sms") location.href = "sms:?&body=" + encodeURIComponent(gText());
    else if (k === "wa") window.open("https://wa.me/?text=" + encodeURIComponent(gText()), "_blank", "noopener");
    else if (k === "send") navigator.share({ title: "Rat d'Or", text: gText() }).catch(function () {});
    else if (k === "copy") navigator.clipboard.writeText(gText()).then(function () { spToast("Message copié"); }, function () { spToast("Copiez le code à la main"); });
  });
  gForm.addEventListener("submit", function () {
    if (gMode === "inv") return; var v = gq("#sg-in").value.trim(), msg = gq("#sg-msg"); if (!v) return gq("#sg-in").focus();
    if (gMode === "new") { var g = spGroup(v); SG.gs.push(g); gClose(); return spGo(g); }
    var c = GR().parse(v), had = c && SG.gs.filter(function (g) { return g.sh && g.sh.c === c; })[0];
    if (!c) { msg.textContent = "Le code d'invitation comporte 28 caractères."; return; }
    if (had) { gClose(); return spGo(had); }
    if (!GR().need()) return;
    var ng = spGroup("Groupe partagé"), b = gq("#sg-ok"); ng.st = {}; ng.sh = { c: c }; b.disabled = true; msg.textContent = "";
    spSync(ng).then(function (r) {
      b.disabled = false; if (!r) { msg.textContent = "Une synchronisation est en cours : réessayez."; return; }
      if (r.gone) { msg.textContent = "Groupe introuvable. Vérifiez le code, ou demandez une nouvelle invitation."; return; }
      SG.gs = SG.gs.filter(function (g) { return g.sh || g.ps.length || g.items.length; }); SG.gs.push(ng); gClose(); spGo(ng); spJoined(); spChanged(); spRender("");
      spToast("Vous avez rejoint « " + ng.n + " »");
    }, function (e) { b.disabled = false; msg.textContent = e.message; });
  });
  gDlg.addEventListener("click", function (e) { if (e.target === gDlg) gClose(); });
  $("#sp-g").addEventListener("change", function () {
    var v = this.value; if (v === "+" || v === "@") { spHead(); return v === "+" ? gOpen("new") : GR() && GR().need() ? gOpen("join") : 0; }
    SG.gs.forEach(function (g) { if (g.id === v) spGo(g); });
  });
  $("#sp-share").addEventListener("click", function () {
    if (sp.sh) return gOpen("inv"); if (!GR() || !GR().need()) return;
    var g = sp, b = this; g.sh = { c: GR().newCode(), own: true, dirty: 1 }; b.disabled = true; b.textContent = "Création…";
    spTouch("n"); g.ps.forEach(function (n) { spTouch("p:" + n); }); g.items.forEach(function (it) { spTouch("i:" + it.id); }); g.jo = {}; spJoined();
    spSync(g, true).then(function (r) { if (!r || r.skip) { g.sh = null; spSave(); spHead(); return spToast("Réessayez dans un instant"); } if (g === sp) gOpen("inv"); }, function (e) { g.sh = null; g.jo = {}; spSave(); spHead(); spToast(e.message); });
  });
  $("#sp-reset").addEventListener("click", function () {
    var s = sp.sh, g = sp, keep = Object.keys(sp.tx).some(function (k) { return spTx(sp.tx[k]); }) ? " Les opérations notées dans vos comptes y resteront." : "";
    if (!s) { if (confirm((SG.gs.length > 1 ? "Supprimer le groupe « " + sp.n + " » ?" : "Effacer tous les participants et dépenses ?") + keep)) spDropGroup(); return; }
    if (s.own) {
      if (!confirm("Arrêter le partage de « " + sp.n + " » ? Chacun gardera une copie, mais les changements ne seront plus envoyés aux autres.")) return;
      GR().stop(s.c).then(function () { g.sh = null; g.jo = {}; spSave(); spHead(); spToast("Partage arrêté"); }, function (e) { spToast(e.message); }); return;
    }
    if (!confirm("Quitter le groupe « " + sp.n + " » ? Il disparaîtra de votre appli, et restera chez les autres." + keep)) return;
    if (s.k) { delete g.jo[s.k]; spGone("m:" + s.k); s.dirty = 1; }
    spSync(g).catch(function () {}).then(function () { if (g === sp) spDropGroup(); });
  });
  /* lien d'invitation reçu : #groupe=CODE */
  (function () {
    var m = /[#&]groupe=([A-Za-z0-9-]{20,40})/.exec(location.hash || ""); if (!m) return;
    try { sessionStorage.setItem("rat-pend-grp", m[1]); history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
  })();
  setInterval(function () {
    var c = null; try { c = sessionStorage.getItem("rat-pend-grp"); } catch (e) {}
    if (!c || !GR() || !GR().ready() || document.querySelector(".modal:not([hidden]),dialog[open]") || document.documentElement.classList.contains("locked")) return;
    try { sessionStorage.removeItem("rat-pend-grp"); } catch (e) {}
    if (prefs.on.indexOf("split") < 0) { prefs.on.push("split"); pSave(); applyPrefs(); }
    var b = document.querySelector('.tabs [data-view="tools"]'); if (b) b.click(); $("#tl-split").open = true; gOpen("join", c);
  }, 1500);
  spRender();
  window.addEventListener("rat-render", function () { spSwitch(); spRender($("#sp-msg").textContent); });   // comptes modifiés ailleurs dans l'appli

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
    if (window.ratPane) window.ratPane("outils");
  });
  applyPrefs();

  /* appui long sur un outil : on le glisse pour changer l'ordre */
  var drag = null, press = null, swallow = false;
  function visibles() { return Array.prototype.filter.call(list.children, function (c) { return !c.hidden; }).sort(function (a, b) { return (+a.style.order) - (+b.style.order); }); }
  list.addEventListener("pointerdown", function (e) {
    var s = e.target.closest("summary"); if (!s || e.button > 0 || e.target.closest(".ib")) return;
    var el = s.parentNode, x = e.clientX, y = e.clientY, pid = e.pointerId;
    clearTimeout(press);
    press = setTimeout(function () {
      drag = { el: el, pid: pid, y: RAT_VUE.pt(e).y }; window.__toolDrag = true; el.classList.add("tl-drag"); swallow = true; if (navigator.vibrate) try { navigator.vibrate(15); } catch (e) {}
      if (el.open) el.open = false;
    }, 450);
    var cancel = function (ev) { if (!drag && Math.abs(ev.clientX - x) + Math.abs(ev.clientY - y) > 8) { clearTimeout(press); } };
    document.addEventListener("pointermove", cancel, { once: false });
    var up = function () { clearTimeout(press); document.removeEventListener("pointermove", cancel); document.removeEventListener("pointerup", up); document.removeEventListener("pointercancel", up); };
    document.addEventListener("pointerup", up); document.addEventListener("pointercancel", up);
  });
  document.addEventListener("pointermove", function (e) {
    if (!drag) return; var el = drag.el, vs = visibles(), i = vs.indexOf(el);
    el.style.transform = "translateY(" + (RAT_VUE.pt(e).y - drag.y) + "px)";
    var mid = milieu(el);
    var o = vs[i - 1], n = vs[i + 1];
    if (o && mid < milieu(o)) swap(el, o, e);
    else if (n && mid > milieu(n)) swap(el, n, e);
  });
  function milieu(x) { var r = RAT_VUE.rect(x); return r.top + r.height / 2; }
  function swap(a, b, e) {
    var ia = prefs.order.indexOf(a.id.slice(3)), ib = prefs.order.indexOf(b.id.slice(3));
    prefs.order[ia] = b.id.slice(3); prefs.order[ib] = a.id.slice(3);
    var oa = a.style.order; a.style.order = b.style.order; b.style.order = oa;
    drag.y = RAT_VUE.pt(e).y; a.style.transform = "";
  }
  function endDrag() { if (!drag) return; drag.el.classList.remove("tl-drag"); drag.el.style.transform = ""; drag = null; window.__toolDrag = false; pSave(); renderPick(); setTimeout(function () { swallow = false; }, 80); }
  document.addEventListener("pointerup", endDrag); document.addEventListener("pointercancel", endDrag);
  document.addEventListener("touchmove", function (e) { if (drag && e.cancelable) e.preventDefault(); }, { passive: false });
  list.addEventListener("contextmenu", function (e) { if (e.target.closest("summary")) e.preventDefault(); });
  /* le clic qui suit un glissement ne doit pas ouvrir/fermer la rubrique : on le bloque avant le gestionnaire d'ouverture */
  list.addEventListener("click", function (e) { if (swallow && e.target.closest("summary")) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
})();
