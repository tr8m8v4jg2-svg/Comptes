/* Appli toujours en portrait. iPhone et navigateurs ne permettent pas de bloquer la rotation : quand l'appareil est couché, la page entière est
   tournée en sens inverse, et l'appli reste debout par rapport à l'appareil. app.js (applyOrientation) décide quand ; ce fichier fait la géométrie.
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
        [].forEach.call(rs, function (r) { var m = r.media && /^\(?\s*(max|min)-width:\s*(\d+)px\s*\)?$/.exec(r.media.mediaText.replace(/^\(|\)$/g, "")); if (m) medias.push({ r: r, t: r.media.mediaText, max: m[1] === "max", v: +m[2] }); }); });
    }
    medias.forEach(function (m) { m.r.media.mediaText = !sens ? m.t : (m.max ? W <= m.v : W >= m.v) ? "all" : "not all"; });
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
    var champ = document.activeElement, saisie = champ && /^(INPUT|TEXTAREA)$/.test(champ.tagName);
    if (s === sens && (!s || (saisie && innerWidth === H) || (innerHeight === W && innerWidth === H))) return;   // clavier ouvert : la fenêtre rétrécit, l'appli garde sa taille
    var y = sens ? document.body.scrollTop : y0, avant = sens;
    sens = s;
    if (s) { W = innerHeight; H = innerWidth; R.style.setProperty("--pw", W + "px"); R.style.setProperty("--ph", H + "px"); }
    R.classList.toggle("tourne", !!s); R.classList.toggle("tourne-g", s > 0); R.classList.toggle("tourne-d", s < 0);
    regles();
    if (!avant !== !s) ecoute(!!s);
    if (s) window.scrollTo(0, 0);
    if (!avant !== !s) aller(y);
  }
  // position de lecture en portrait : la fenêtre peut déjà avoir bougé quand on apprend la rotation
  window.addEventListener("scroll", function () { if (!sens && innerWidth < innerHeight) y0 = window.scrollY; }, { passive: true });
  // le clavier du téléphone peut décaler la page : on la remet en place quand il se ferme
  document.addEventListener("focusout", function () { if (sens) setTimeout(function () { var a = document.activeElement; if (sens && !(a && /^(INPUT|TEXTAREA)$/.test(a.tagName))) window.scrollTo(0, 0); }, 200); });
  window.RAT_VUE = { pt: pt, rect: rect, haut: haut, aller: aller, tourner: tourner, w: function () { return sens ? W : innerWidth; }, h: function () { return sens ? H : innerHeight; }, sens: function () { return sens; } };
})();
