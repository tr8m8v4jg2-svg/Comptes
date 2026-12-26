/* Photo d'un ticket : appareil photo ouvert dans l'appli, lecture sur le téléphone (ticket-worker.js), puis photo effacée.
   La photo n'est jamais un fichier : elle n'arrive ni dans la galerie, ni en ligne, ni dans les données de l'appli. */
window.RAT_TICKET = (function () {
  var W = null, pret = false, fin = null, minuterie = 0, boite = null, flux = null, essai = 0;
  var base = new URL(/\/beta\//.test(location.pathname) ? "../lecteur/" : "lecteur/", location.href).href;
  var CAM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h3L9 4.5h6L16.5 7h3A1.5 1.5 0 0 1 21 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 17.5Z"/><circle cx="12" cy="12.8" r="3.6"/></svg>';
  var q = function (s) { return boite.querySelector(s); };

  /* ---------- lecteur ---------- */
  var suite = null, echec = null, avance = function () {};
  function lecteur() {                                                          // chargé dès l'ouverture de l'appareil photo
    clearTimeout(minuterie); if (W) return;
    pret = false; echec = null; W = new Worker("ticket-worker.js");
    W.onmessage = function (e) { var d = e.data; if (d.p !== undefined) avance(d.p); else if (d.pret) { pret = true; avance(100); } else if (d.r) { if (suite) suite.ok(d.r); suite = null; } else rate(d.err); };
    W.onerror = function (e) { rate(e.message || "lecteur"); };
    W.postMessage({ base: base });
  }
  function rate(m) { if (W) W.terminate(); W = null; echec = new Error(m); if (suite) suite.ko(echec); suite = null; }
  function lire(c) {
    var d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, w = c.width, h = c.height; c.width = c.height = 0;
    return new Promise(function (ok, ko) { if (!W) lecteur(); suite = { ok: ok, ko: ko }; W.postMessage({ px: d, w: w, h: h, auj: jour() }, [d.buffer]); });
  }
  function jour() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function repos() { clearTimeout(minuterie); minuterie = setTimeout(function () { if (W && !suite && !fin) { W.terminate(); W = null; } }, 60000); }   // rend la mémoire au téléphone

  /* ---------- fenêtre ---------- */
  function creer() {
    boite = document.createElement("div"); boite.className = "tk"; boite.hidden = true; boite.setAttribute("role", "dialog"); boite.setAttribute("aria-modal", "true"); boite.setAttribute("aria-label", "Photographier le ticket");
    boite.innerHTML = '<div class="tk-vue"><video playsinline muted autoplay></video><canvas hidden></canvas><i hidden></i></div><p class="tk-dit" aria-live="polite"></p><div class="tk-bas"><button type="button" class="tk-non">Annuler</button><button type="button" class="tk-go" aria-label="Prendre la photo"></button><button type="button" class="btn tk-re" hidden>Reprendre</button><label class="btn tk-f" hidden>Ouvrir l\'appareil photo<input type="file" accept="image/*" capture="environment"></label></div>';
    document.body.appendChild(boite);
    q(".tk-non").onclick = function () { fermer(null); };
    q(".tk-go").onclick = function () { var v = q("video"); if (v.videoWidth) prendre(v, v.videoWidth, v.videoHeight); };
    q(".tk-re").onclick = viser;
    q("input").onchange = function () {
      var f = this.files[0]; this.value = ""; if (!f) return; var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () { URL.revokeObjectURL(u); if (fin) prendre(im, im.naturalWidth, im.naturalHeight); im.src = ""; }; im.onerror = function () { URL.revokeObjectURL(u); if (fin) dire("Cette image ne s'ouvre pas. Réessayez."); }; im.src = u;
    };
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && fin) { e.stopImmediatePropagation(); fermer(null); } }, true);
    document.addEventListener("visibilitychange", function () { if (document.hidden && fin && flux) fermer(null); });
  }
  function dire(t) { q(".tk-dit").textContent = t; }
  function montrer(go, re, f) { q(".tk-go").hidden = !go; q(".tk-re").hidden = !re; q(".tk-f").hidden = !f; }
  function eteindre() { if (flux) flux.getTracks().forEach(function (t) { t.stop(); }); flux = null; q("video").srcObject = null; }
  function viser() {
    var n = ++essai; eteindre(); q("canvas").hidden = q("i").hidden = true; q("video").hidden = false; montrer(false, false, false); dire("Ouverture de l'appareil photo…"); lecteur();
    var md = navigator.mediaDevices, secours = function () { if (n !== essai || !fin) return; montrer(false, false, true); dire("L'appli n'a pas accès à l'appareil photo. Autorisez-le dans les réglages du téléphone, ou passez par ce bouton : selon le téléphone, la photo peut alors rester dans votre galerie."); };
    if (!md || !md.getUserMedia) return secours();
    md.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 2560 }, height: { ideal: 1440 } } }).then(function (s) {
      if (n !== essai || !fin) return s.getTracks().forEach(function (t) { t.stop(); });
      flux = s; var v = q("video"); v.srcObject = s; var p = v.play(); if (p) p.catch(function () {}); montrer(true, false, false); dire("Cadrez tout le ticket, bien à plat et bien éclairé.");
    }, secours);
  }
  function prendre(src, w, h) {
    var n = ++essai, c = q("canvas"), m = Math.max(w, h), k = m > 2560 ? 2560 / m : m < 1100 ? 1100 / m : 1; c.width = Math.round(w * k); c.height = Math.round(h * k);
    var x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(src, 0, 0, c.width, c.height);
    eteindre(); q("video").hidden = true; c.hidden = q("i").hidden = false; montrer(false, false, false);
    var copie = document.createElement("canvas"); copie.width = c.width; copie.height = c.height; copie.getContext("2d").drawImage(c, 0, 0);
    var txt = function (p) { if (n === essai) dire(pret || p >= 100 ? "Lecture du ticket sur votre téléphone…" : "Première fois : téléchargement du lecteur, " + (p || 0) + " %. Ensuite, il reste sur l'appareil."); };
    avance = txt; txt(0);
    lire(copie).then(function (r) {
      if (n !== essai || !fin) return; if (!r.total && !r.magasin && !r.bons) return refaire("Je n'arrive pas à lire ce ticket. Rapprochez-vous, avec plus de lumière."); fermer(r);
    }, function () { if (n === essai && fin) refaire(navigator.onLine === false && !pret ? "La première fois, il faut internet pour télécharger le lecteur." : "La lecture n'a pas marché. Réessayez."); });
  }
  function refaire(t) { effacer(); dire(t); montrer(false, true, false); }
  function effacer() { var c = q("canvas"); c.width = c.height = 0; c.hidden = q("i").hidden = true; }
  function fermer(r) {
    essai++; eteindre(); effacer(); boite.hidden = true; document.body.classList.remove("tk-open"); avance = function () {};
    if (suite) { suite = null; if (W) W.terminate(); W = null; }                 // lecture abandonnée
    var f = fin; fin = null; repos(); if (f) f(r);
  }
  /* ouvre l'appareil photo ; donne { magasin, total (centimes, ce qui a vraiment été payé), bons (réglé en bons d'achat ou cartes cadeaux), date, articles: [[nom, centimes]], recu } ou null si on annule */
  function photo() { if (!boite) creer(); if (fin) fermer(null); if (document.activeElement) document.activeElement.blur(); boite.hidden = false; document.body.classList.add("tk-open"); return new Promise(function (ok) { fin = ok; viser(); }); }
  function somme(a) { return a.reduce(function (s, x) { return s + x[1]; }, 0); }
  /* phrase affichée en haut de la fiche remplie */
  function bilan(r, eur) {
    var n = r.articles.length, s = somme(r.articles), achats = r.total + r.bons, e = function (c) { return eur(c / 100); };
    if (r.recu) return ["Reçu de carte lu, photo effacée", "Seuls le magasin, la date et le total sont repris. Aucun numéro de carte n'est gardé."];
    var t = r.bons && !r.total ? "Ces " + e(achats) + " ont été réglés en entier avec des bons d'achat, cartes cadeaux ou tickets restaurant : rien n'est sorti de votre compte. "
      : r.bons ? e(achats) + " d'achats, dont " + e(r.bons) + " réglés avec des bons d'achat, cartes cadeaux ou tickets restaurant. Il vous restait " + e(r.total) + " à payer. " : r.total ? "" : "Le total n'a pas été trouvé : saisissez-le. ";
    if (!r.magasin) t += "Le magasin n'a pas été trouvé : saisissez-le. ";
    if (r.total) t += "Vérifiez, puis enregistrez.";
    if (n && achats && !(r.bons && s === achats)) t += s === achats ? " " + (n > 1 ? "Les " + n + " articles font" : "L'article fait") + " bien " + e(s) + "." : " Les articles lus font " + e(s) + " : le détail est peut-être incomplet.";
    return ["Ticket lu, photo effacée", t.trim()];
  }
  /* détail gardé avec l'opération : les articles, puis les bons d'achat en moins, pour que la somme soit bien ce qui a été payé */
  function detail(r) { return r.articles.length && r.bons ? r.articles.concat([["Bons d'achat, cartes cadeaux", -r.bons]]) : r.articles; }
  document.querySelectorAll(".cam-btn").forEach(function (b) { b.innerHTML = CAM; });
  return { photo: photo, bilan: bilan, detail: detail, somme: somme, icone: CAM };
})();
