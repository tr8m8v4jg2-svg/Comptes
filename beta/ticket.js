/* Lecture d'un ticket : la caméra s'ouvre dans l'appli et lit en direct, sans bouton (ticket-worker.js, sur le téléphone). À 100 %, elle se coupe et la fiche se remplit.
   Aucune image n'est un fichier : rien n'arrive dans la galerie, ni en ligne, ni dans les données de l'appli. */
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
    W.onmessage = function (e) { var d = e.data; if (d.p !== undefined) avance(d.p); else if (d.k !== undefined) { if (vivant) vivant.pendant(d.k); } else if (d.etat || d.vide) { if (vivant) vivant.image(d); } else if (d.pret) { pret = true; avance(100); } else if (d.r) { if (suite) suite.ok(d.r); suite = null; } else rate(d.err); };
    W.onerror = function (e) { rate(e.message || "lecteur"); };
    W.postMessage({ base: base });
  }
  function rate(m) { if (W) W.terminate(); W = null; echec = new Error(m); if (suite) suite.ko(echec); suite = null; if (vivant) vivant.panne(); }
  function lire(c) {
    var d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, w = c.width, h = c.height; c.width = c.height = 0;
    return new Promise(function (ok, ko) { if (!W) lecteur(); suite = { ok: ok, ko: ko }; W.postMessage({ px: d, w: w, h: h, auj: jour() }, [d.buffer]); });
  }
  function jour() { var d = new Date(); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function repos() { clearTimeout(minuterie); minuterie = setTimeout(function () { if (W && !suite && !fin) { W.terminate(); W = null; } }, 60000); }   // rend la mémoire au téléphone

  /* ---------- fenêtre ---------- */
  function creer() {
    boite = document.createElement("div"); boite.className = "tk"; boite.hidden = true; boite.setAttribute("role", "dialog"); boite.setAttribute("aria-modal", "true"); boite.setAttribute("aria-label", "Lire le ticket");
    boite.innerHTML = '<div class="tk-vue"><video playsinline muted autoplay></video><canvas hidden></canvas><i hidden></i></div><div class="tk-pc" role="progressbar" aria-label="Lecture du ticket" aria-valuemin="0" aria-valuemax="100" hidden><b>0 %</b><span><em></em></span></div><p class="tk-dit" aria-live="polite"></p><div class="tk-bas"><button type="button" class="tk-non">Annuler</button><button type="button" class="btn tk-ok" hidden></button><button type="button" class="btn tk-re" hidden>Reprendre</button><label class="btn tk-f" hidden>Ouvrir l\'appareil photo<input type="file" accept="image/*" capture="environment"></label></div>';
    document.body.appendChild(boite);
    q(".tk-non").onclick = function () { fermer(null); };
    q(".tk-re").onclick = viser;
    q("input").onchange = function () {
      var f = this.files[0]; this.value = ""; if (!f) return; var u = URL.createObjectURL(f), im = new Image();
      im.onload = function () { URL.revokeObjectURL(u); if (fin) prendre(im, im.naturalWidth, im.naturalHeight); im.src = ""; }; im.onerror = function () { URL.revokeObjectURL(u); if (fin) dire("Cette image ne s'ouvre pas. Réessayez."); }; im.src = u;
    };
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && fin) { e.stopImmediatePropagation(); fermer(null); } }, true);
    document.addEventListener("visibilitychange", function () { if (document.hidden && fin && flux) fermer(null); });
  }
  function dire(t) { q(".tk-dit").textContent = t; }
  function montrer(ok, re, f) { q(".tk-ok").hidden = !ok; q(".tk-re").hidden = !re; q(".tk-f").hidden = !f; }
  function eteindre() { if (flux) flux.getTracks().forEach(function (t) { t.stop(); }); flux = null; q("video").srcObject = null; }
  function bouton(t, f) { var b = q(".tk-ok"); b.textContent = t; b.onclick = f; b.hidden = false; }
  var android = /Android/i.test(navigator.userAgent);
  function viser() {
    var n = ++essai; arreter(); eteindre(); q("canvas").hidden = q("i").hidden = q(".tk-pc").hidden = true; q("video").hidden = false; montrer(false, false, false); dire("Ouverture de l'appareil photo…"); lecteur();
    var md = navigator.mediaDevices, secours = function () { if (n !== essai || !fin) return; montrer(false, false, true); dire("L'appli n'a pas accès à l'appareil photo. Autorisez-le dans les réglages du téléphone, ou passez par ce bouton : selon le téléphone, la photo peut alors rester dans votre galerie."); };
    if (!md || !md.getUserMedia) return secours();
    var ouvrir = function () {
      if (n !== essai || !fin) return; montrer(false, false, false); dire("Ouverture de l'appareil photo…");
      md.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 2560 }, height: { ideal: 1440 } } }).then(function (s) {
        if (n !== essai || !fin) return s.getTracks().forEach(function (t) { t.stop(); });
        flux = s; var v = q("video"); v.srcObject = s; var p = v.play(); if (p) p.catch(function () {}); enDirect(n);
      }, secours);
    };
    // sur Android, le choix « cette fois » fait revenir la question à chaque ticket : on dit lequel choisir avant que le téléphone la pose. Une fois l'accès donné, cette étape disparaît
    if (!android || !navigator.permissions) return ouvrir();
    navigator.permissions.query({ name: "camera" }).then(function (e) {
      if (n !== essai || !fin) return; if (e.state !== "prompt") return ouvrir();
      dire("Votre téléphone va demander l'accès à la caméra. Choisissez «\u00a0lors de la visite du site\u00a0», et non «\u00a0cette fois\u00a0» : il ne le demandera plus."); bouton("Continuer", ouvrir);
    }, ouvrir);
  }

  /* ---------- lecture en direct ---------- */
  var vivant = null;                                                            // lecture en cours : { pendant(k), image(d), panne(), fini() }
  function arreter() { if (vivant) vivant.fini(); vivant = null; }
  function enDirect(n) {
    var v = q("video"), pc = q(".tk-pc"), pct = 0, base = 0, occupe = false, vides = 0, dernier = null, avantImg = null, calme = 0, attente = 0, debut = 0, bat = 0, ouvert = Date.now();
    var mini = document.createElement("canvas"); mini.width = 72; mini.height = 96; var mx = mini.getContext("2d", { willReadFrequently: true });
    var euros = function (c) { return (c / 100).toFixed(2).replace(".", ",") + " €"; };
    var montre = function (x) { pct = Math.max(pct, Math.round(x)); pc.firstChild.textContent = pct + " %"; pc.querySelector("em").style.width = pct + "%"; pc.setAttribute("aria-valuenow", pct); };
    pc.hidden = q("i").hidden = false; montrer(false, false, false); montre(0); W.postMessage({ neuf: 1 });
    avance = function (p) { if (!pret && p < 100) dire(Date.now() - ouvert < 1500 ? "Préparation du lecteur…" : "Première fois : téléchargement du lecteur, " + (p || 0) + " %. Ensuite, il reste sur l'appareil."); else if (!dernier && !vides) dire("Montrez tout le ticket, bien à plat. S'il est long, parcourez-le doucement, de haut en bas ou de bas en haut."); };
    avance(pret ? 100 : 0);
    function envoyer() {                                                        // une image nette part au lecteur ; elle est effacée dès qu'elle est lue
      var w = v.videoWidth, h = v.videoHeight, m = Math.max(w, h), k = m > 2560 ? 2560 / m : m < 1100 ? 1100 / m : 1, c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
      var x = c.getContext("2d", { willReadFrequently: true }); x.imageSmoothingQuality = "high"; x.drawImage(v, 0, 0, c.width, c.height);
      var d = x.getImageData(0, 0, c.width, c.height).data; occupe = true; calme = attente = 0; W.postMessage({ px: d, w: c.width, h: c.height, auj: jour(), direct: 1 }, [d.buffer]); c.width = c.height = 0;
    }
    function battre() {                                                         // attend que la main se pose : deux images presque pareilles de suite, ou une seconde et demie au plus
      if (!pret || !W || !v.videoWidth) return; if (!debut) debut = Date.now();
      if (Date.now() - debut > 25000 && q(".tk-ok").hidden && q(".tk-f").hidden) secoursLecture();
      if (occupe) return; mx.drawImage(v, 0, 0, 72, 96); var d = mx.getImageData(0, 0, 72, 96).data, e = 0, i;
      if (avantImg) for (i = 1; i < d.length; i += 4) e += Math.abs(d[i] - avantImg[i]); else e = 1e9; avantImg = d; attente++;
      calme = e / 6912 < 5 ? calme + 1 : 0; if (calme >= 2 || attente >= 12) envoyer();
    }
    function secoursLecture() {                                                 // ticket difficile : on ne laisse personne bloqué devant la caméra
      if (dernier && dernier.total) bouton("Garder " + euros(dernier.total), function () { dernier.doute = true; fermer(dernier); });
      else { montrer(false, false, true); }
    }
    bat = setInterval(battre, 120);
    vivant = {
      fini: function () { clearInterval(bat); pc.hidden = q("i").hidden = true; },
      panne: function () { arreter(); refaire(navigator.onLine === false && !pret ? "La première fois, il faut internet pour télécharger le lecteur." : "La lecture n'a pas marché. Réessayez."); },
      pendant: function (k) { montre(base + (Math.min(95, Math.max(base, 50) + 35) - base) * k * .9); },
      image: function (d) {
        occupe = false; if (n !== essai || !fin) return;
        if (d.vide) { if (++vides > 1 && !dernier) dire("Je ne vois pas encore de ticket. Placez-le bien en face, sur un fond sombre si possible."); return; }
        vides = 0; dernier = d.r; base = d.etat.n; montre(base);
        if (d.etat.sur) {
          arreter(); eteindre(); pc.hidden = false; dire("C'est lu."); if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) {}
          return setTimeout(function () { if (n === essai && fin) fermer(d.r); }, 450);
        }
        var t = d.r.total; if (!q(".tk-ok").hidden) secoursLecture();
if (d.etat.attend && q(".tk-ok").hidden) secoursLecture();           // haut du ticket coupé ou perdu : on peut garder ce qui est lu
        dire(d.etat.perdu ? "J'ai perdu la suite. Revenez un peu en arrière, puis avancez plus doucement." : !t && !d.r.bons ? "Continuez doucement vers le bas du ticket, jusqu'au paiement." : !d.etat.haut ? "Montant trouvé : " + euros(t) + ". Remontez doucement jusqu'en haut du ticket." : !d.r.preuve ? "Je vois " + euros(t) + ". Continuez vers le bas du ticket, jusqu'au paiement." : "Je vois " + euros(t) + " payés. Je vérifie encore, ne bougez pas.");
      }
    };
  }
  function prendre(src, w, h) {
    arreter(); var n = ++essai, c = q("canvas"), m = Math.max(w, h), k = m > 2560 ? 2560 / m : m < 1100 ? 1100 / m : 1; c.width = Math.round(w * k); c.height = Math.round(h * k);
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
    essai++; arreter(); if (W && !pret) avance = function () {}; eteindre(); q(".tk-pc").hidden = true; effacer(); boite.hidden = true; document.body.classList.remove("tk-open"); avance = function () {};
    if (suite) { suite = null; if (W) W.terminate(); W = null; }                 // lecture abandonnée
    var f = fin; fin = null; repos(); if (f) f(r);
  }
  /* ouvre l'appareil photo ; donne { magasin, total (centimes, ce qui a vraiment été payé), bons (réglé en bons d'achat ou cartes cadeaux), date, articles: [[nom, centimes]], recu } ou null si on annule */
  function photo() { if (!boite) creer(); if (fin) fermer(null); if (document.activeElement) document.activeElement.blur(); boite.hidden = false; document.body.classList.add("tk-open"); return new Promise(function (ok) { fin = ok; viser(); }); }
  function somme(a) { return a.reduce(function (s, x) { return s + x[1]; }, 0); }
  /* phrase affichée en haut de la fiche remplie */
  function bilan(r, eur) {
    var n = r.articles.length, s = somme(r.articles), achats = r.total + r.bons, e = function (c) { return eur(c / 100); };
    if (r.recu) return ["Reçu de carte lu, image effacée", "Seuls le magasin, la date et le total sont repris. Aucun numéro de carte n'est gardé."];
    var t = r.doute ? "Lecture incomplète : comparez bien le montant avec le ticket. " : ""; t += r.bons && !r.total ? "Ces " + e(achats) + " ont été réglés en entier avec des bons d'achat, cartes cadeaux ou tickets restaurant : rien n'est sorti de votre compte. "
      : r.bons ? e(achats) + " d'achats, dont " + e(r.bons) + " réglés avec des bons d'achat, cartes cadeaux ou tickets restaurant. Il vous restait " + e(r.total) + " à payer. " : r.total ? "" : "Le total n'a pas été trouvé : saisissez-le. ";
    if (!r.magasin) t += "Le magasin n'a pas été trouvé : saisissez-le. ";
    if (r.total) t += "Vérifiez, puis enregistrez.";
    if (n && achats && !(r.bons && s === achats)) t += s === achats ? " " + (n > 1 ? "Les " + n + " articles font" : "L'article fait") + " bien " + e(s) + "." : " Les articles lus font " + e(s) + " : le détail est peut-être incomplet.";
    return ["Ticket lu, image effacée", t.trim()];
  }
  /* détail gardé avec l'opération : les articles, puis les bons d'achat en moins, pour que la somme soit bien ce qui a été payé */
  function detail(r) { return r.articles.length && r.bons ? r.articles.concat([["Bons d'achat, cartes cadeaux", -r.bons]]) : r.articles; }
  document.querySelectorAll(".cam-btn").forEach(function (b) { b.innerHTML = CAM; });
  return { photo: photo, bilan: bilan, detail: detail, somme: somme, icone: CAM };
})();
