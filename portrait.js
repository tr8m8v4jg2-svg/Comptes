/* Appli toujours en portrait. iPhone et navigateurs ne permettent pas de bloquer la rotation : quand l'appareil est couché, la page entière est
   tournée en sens inverse, et l'appli reste debout par rapport à l'appareil.
   Page tournée : <html> est la fenêtre (largeur W, hauteur H, fixe) et <body> défile. Tout code qui lit une position du doigt, un rectangle
   ou le défilement de la page passe par RAT_VUE, qui répond dans le repère de l'appli. */
(function () {
  var R = document.documentElement, sens = 0, W = 0, H = 0, y0 = 0, medias = null;
  // sens : 90 = haut de l'appareil à gauche, -90 = haut à droite (comme window.orientation), 0 = page normale
  function pt(e) { var x = e.clientX, y = e.clientY; return !sens ? { x: x, y: y } : sens > 0 ? { x: W - y, y: x } : { x: y, y: H - x }; }
  function rect(el) {
    var r = el.getBoundingClientRect(); if (!sens) return r;
    var l = sens > 0 ? W - r.bottom : r.top, t = sens > 0 ? r.left : H - r.right;
    return { left: l, top: t, width: r.height, height: r.width, right: l + r.height, bottom: t + r.width };
  }
  function haut() { return sens ? document.body.scrollTop : window.scrollY; }
  function aller(y) { if (sens) document.body.scrollTop = y; else window.scrollTo(0, y); }
  // les règles « max-width » suivent la largeur de l'appli, pas celle de l'écran couché
  function regles() {
    if (!medias) {
      medias = [];
      [].forEach.call(document.styleSheets, function (s) { var rs; try { rs = s.cssRules; } catch (_) { return; }
        [].forEach.call(rs, function (r) { var m = r.media && /^\(?\s*(max|min)-width:\s*(\d+)px\s*\)?$/.exec(r.media.mediaText.replace(/^\(|\)$/g, "")); if (m) medias.push({ r: r, t: r.media.mediaText, c: m[1], v: +m[2] }); }); });
    }
    medias.forEach(function (m) {
      m.r.media.mediaText = fige ? "(orientation:portrait) and (" + m.c + "-width:" + m.v + "px),(orientation:landscape) and (" + m.c + "-height:" + m.v + "px)"
        : !sens ? m.t : (m.c === "max" ? W <= m.v : W >= m.v) ? "all" : "not all";
    });
  }
  /* iPhone et iPad : attendre l'événement de rotation laisse voir l'appli en paysage. La mise en page tournée est donc prête d'avance, en CSS : les règles
     « html.tourne » sont recopiées dans @media (orientation:landscape), et iOS dessine directement l'appli debout. iOS anime toujours la rotation de l'écran :
     un voile uni la couvre. Le côté n'est connu qu'après coup : on suppose le dernier utilisé, corrigé sous le voile. */
  var fige = false, copie = null, couche = window.matchMedia("(orientation:landscape)");
  function enCouche() { return getComputedStyle(R).transform !== "none"; }              // ce qui est vraiment affiché : Safari peut répondre en retard à matchMedia
  function cote(s) { R.classList.toggle("cote-g", s > 0); R.classList.toggle("cote-d", s < 0); try { localStorage.setItem("rat-cote", s); } catch (_) {} }
  function figer(on) {
    if (on === fige) return; fige = on;
    if (on && !copie) {
      var t = "";
      [].forEach.call(document.styleSheets, function (f) { var rs; try { rs = f.cssRules; } catch (_) { return; }
        [].forEach.call(rs, function (r) { if (r.selectorText && r.selectorText.indexOf("html.tourne") >= 0) t += r.cssText.replace(/html\.tourne-g/g, "html.fige.cote-g").replace(/html\.tourne-d/g, "html.fige.cote-d").replace(/html\.tourne/g, "html.fige"); }); });
      copie = document.createElement("style"); copie.textContent = "@media (orientation:landscape){" + t + "}"; document.head.appendChild(copie);
      var d = 90; try { d = +localStorage.getItem("rat-cote") || 90; } catch (_) {} cote(d);
    }
    R.classList.toggle("fige", on); regles();
  }
  // défilement au doigt : les navigateurs suivent l'écran, pas la page tournée (Chrome ne défile plus du tout). On le fait donc nous-mêmes, élan compris
  var g = null, elan = 0;
  function defile(el, axe, d) {
    for (; el && el !== R; el = el.parentElement) {
      var c = getComputedStyle(el), k = axe === "y" ? "scrollTop" : "scrollLeft", max = axe === "y" ? el.scrollHeight - el.clientHeight : el.scrollWidth - el.clientWidth;
      if (max > 0 && /auto|scroll/.test(axe === "y" ? c.overflowY : c.overflowX) && (d > 0 ? el[k] < max - 1 : el[k] > 0)) return { el: el, k: k };
    }
    return null;
  }
  function stop() { var on = !!elan; cancelAnimationFrame(elan); elan = 0; return on; }
  function debut(e) {
    if (stop() && e.cancelable) e.preventDefault();                                   // toucher pendant l'élan : arrête la page, sans ouvrir ce qui est dessous
    var t = e.touches[0], p = pt(t); g = e.touches.length > 1 || t.target.type === "range" ? null : { x: p.x, y: p.y, x0: p.x, y0: p.y, s: null, axe: "", m: [] };
  }
  function bouge(e) {
    if (!g) return; if (window.__hswipe || window.__toolDrag) { g = null; return; }   // glissement d'une ligne ou d'un outil en cours
    var p = pt(e.touches[0]);
    if (!g.axe) {
      var dx = g.x0 - p.x, dy = g.y0 - p.y; if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      g.axe = Math.abs(dy) >= Math.abs(dx) ? "y" : "x"; g.s = defile(e.target, g.axe, g.axe === "y" ? dy : dx);
    }
    if (g.s) { if (e.cancelable) e.preventDefault(); g.s.el[g.s.k] += g[g.axe] - p[g.axe]; g.m.push([e.timeStamp, p[g.axe]]); if (g.m.length > 6) g.m.shift(); }
    g.x = p.x; g.y = p.y;
  }
  function fin(e) {
    var c = g; g = null; if (!c || !c.s || c.m.length < 2) return;
    var a = c.m[0], b = c.m[c.m.length - 1], v = e.timeStamp - b[0] > 60 ? 0 : (a[1] - b[1]) / Math.max(1, b[0] - a[0]), t0 = 0, pos = c.s.el[c.s.k];
    if (Math.abs(v) < .15) return; v = Math.max(-4, Math.min(4, v));
    elan = requestAnimationFrame(function pas(t) {
      if (!t0) t0 = t; var k = Math.exp((t0 - t) / 325), vise = pos + v * 325 * (1 - k); c.s.el[c.s.k] = vise;
      elan = sens && k > .01 && Math.abs(c.s.el[c.s.k] - vise) < 2 ? requestAnimationFrame(pas) : 0;
    });
  }
  function ecoute(on) {                                                              // seulement page tournée : debout, le défilement reste celui du téléphone
    var f = on ? "addEventListener" : "removeEventListener", o = { passive: false, capture: true };
    stop(); g = null; document[f]("touchstart", debut, o); document[f]("touchmove", bouge, { passive: false }); document[f]("touchend", fin, o); document[f]("touchcancel", fin, o);
  }
  function tourner(s) {
    if (fige) { s = enCouche() ? s || sens || 90 : 0; if (s && !R.classList.contains(s > 0 ? "cote-g" : "cote-d")) cote(s); }
    var champ = document.activeElement, saisie = champ && /^(INPUT|TEXTAREA)$/.test(champ.tagName);
    if (!fige && s === sens && (!s || (saisie && innerWidth === H) || (innerHeight === W && innerWidth === H))) return;   // clavier ouvert : la fenêtre rétrécit, l'appli garde sa taille
    var y = y0, avant = sens;
    sens = s;
    if (s) { W = fige ? R.offsetWidth : innerHeight; H = fige ? R.offsetHeight : innerWidth; }
    if (s && !fige) { R.style.setProperty("--pw", W + "px"); R.style.setProperty("--ph", H + "px"); }
    if (s) R.classList.add("a-tourne");
    R.classList.toggle("tourne", !!s && !fige); R.classList.toggle("tourne-g", s > 0 && !fige); R.classList.toggle("tourne-d", s < 0 && !fige);
    if (!fige) { R.classList.remove("cote-g", "cote-d"); copie && (copie.remove(), copie = null); regles(); }
    if (!avant === !s) return;
    ecoute(!!s); if (s) window.scrollTo(0, 0);
    else setTimeout(function () { if (!sens) R.classList.remove("a-tourne"); }, 900);   // voile fini : on l'enlève
    aller(y);
  }
  // position de lecture, notée au fil du défilement : la page peut déjà avoir changé de forme quand on apprend la rotation
  document.addEventListener("scroll", function (e) {
    if (sens ? e.target === document.body && (!fige || enCouche()) : e.target === document && innerWidth < innerHeight && !(fige && enCouche())) y0 = haut();
  }, { passive: true, capture: true });
  // le clavier du téléphone peut décaler la page : on la remet en place quand il se ferme
  document.addEventListener("focusout", function () { if (sens) setTimeout(function () { var a = document.activeElement; if (sens && !(a && /^(INPUT|TEXTAREA)$/.test(a.tagName))) window.scrollTo(0, 0); }, 200); });

  // --- Rotation de l'écran (Réglages › Affichage) : par défaut, active sur tablette et désactivée sur téléphone ---
  // Désactivée : Android (appli installée) verrouille l'écran en hauteur. Le manifeste ne convient pas : son « orientation » vaudrait pour tous les appareils.
  // La valeur par défaut suit la taille réelle de l'écran, pas le choix « Appareil ».
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1), verrou = false;
  function tactile() { return window.matchMedia("(pointer: coarse)").matches; }
  function libre() { var v = null; try { v = localStorage.getItem("rat-rotate"); } catch (_) {} return v === null ? Math.min(screen.width, screen.height) >= 600 : v === "1"; }
  // Orientation de l'appareil, et non de la fenêtre : avec le clavier ouvert, une fenêtre en hauteur peut devenir plus large que haute
  function estCouche() { var o = screen.orientation; return o && o.type ? /^landscape/.test(o.type) : Math.abs(window.orientation || 0) === 90; }
  function appliquer() {
    var bloque = tactile() && !libre(), o = screen.orientation, a = typeof window.orientation === "number" ? window.orientation : o ? o.angle : 0, s = a === -90 || a === 270 ? -90 : a === 90 ? 90 : 0;
    figer(bloque && ios);
    tourner(fige ? s : bloque && innerWidth > innerHeight && estCouche() ? s || 90 : 0);
    try {
      if (bloque) { verrou = true; var r = screen.orientation.lock("portrait"); if (r && r.catch) r.catch(function () {}); }
      else if (verrou) { verrou = false; screen.orientation.unlock(); }
    } catch (_) {}
  }
  if (document.body) appliquer(); else { figer(tactile() && !libre() && ios); document.addEventListener("DOMContentLoaded", appliquer); }
  // iOS annonce parfois des mesures dépassées pendant la rotation : on revérifie ensuite
  var plus = [];
  function suivre() { plus.forEach(clearTimeout); appliquer(); plus = [setTimeout(appliquer, 150), setTimeout(appliquer, 600)]; }
  ["orientationchange", "pageshow"].forEach(function (n) { window.addEventListener(n, suivre); });
  window.addEventListener("resize", suivre);
  if (couche.addEventListener) couche.addEventListener("change", suivre);
  window.RAT_VUE = { appliquer: appliquer, libre: libre, tactile: tactile, pt: pt, rect: rect, haut: haut, aller: aller, tourner: tourner, w: function () { return sens ? W : innerWidth; }, h: function () { return sens ? H : innerHeight; }, sens: function () { return sens; } };
})();
