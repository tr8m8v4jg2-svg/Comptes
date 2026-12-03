/* Traduction : français (langue des sources) -> English, Deutsch, Italiano, Español.
   Les textes de l'appli restent écrits en français ; ce moteur les traduit à l'affichage grâce aux tables
   RAT_T (texte exact) et RAT_P (modèles avec valeurs variables {}) chargées depuis i18n-data*.js. */
(function () {
  var LS = "rat-lang", ALL = ["fr", "en", "de", "it", "es"], IDX = { en: 0, de: 1, it: 2, es: 3 };
  var LOC = { fr: "fr-FR", en: "en-GB", de: "de-DE", it: "it-IT", es: "es-ES" };
  var NAMES = { fr: "Français", en: "English", de: "Deutsch", it: "Italiano", es: "Español" };
  var lang = "fr";
  try { lang = localStorage.getItem(LS) || ""; } catch (e) {}
  if (ALL.indexOf(lang) < 0) {
    var nav = String(navigator.language || "fr").slice(0, 2).toLowerCase();
    lang = ALL.indexOf(nav) >= 0 ? nav : "fr";
  }
  window.ratLang = lang; window.ratLangs = NAMES; window.ratLocale = function () { return LOC[lang]; };
  window.ratSetLang = function (l) { if (ALL.indexOf(l) < 0) return; try { localStorage.setItem(LS, l); } catch (e) {} };
  document.documentElement.lang = lang;
  var T = window.RAT_T || {}, PR = window.RAT_P || [], miss = window.__ratMiss = {};
  var pend = document.documentElement.classList;
  if (lang === "fr") { window.ratTr = function (s) { return s; }; pend.remove("i18n-pending"); return; }
  var ix = IDX[lang];
  var norm = function (s) { return String(s).replace(/\s+/g, " ").trim(); };
  var esc = function (s) { return s.replace(/[.*+?^$()|[\]\\]/g, "\\$&"); };
  var pats = PR.map(function (p) {
    var parts = p[0].split("{}"), re = new RegExp("^" + parts.map(esc).join("([\\s\\S]+?)") + "$");
    return { re: re, out: p[1][ix], n: parts.length - 1 };
  });
  var outs = {};
  Object.keys(T).forEach(function (k) { if (T[k][ix]) outs[T[k][ix]] = 1; });
  var cache = {};
  function find(k) {
    var r = cache[k];
    if (r !== undefined) return r;
    var hit = T[k];
    if (hit && hit[ix]) r = hit[ix];
    else {
      for (var i = 0; i < pats.length; i++) {
        var m = pats[i].re.exec(k);
        if (m) { r = pats[i].out.replace(/\{(\d+)\}/g, function (_, n) { return tr(m[+n] === undefined ? "" : m[+n]); }); break; }
      }
    }
    if (r === undefined) r = null;
    cache[k] = r; return r;
  }
  function tr(s) {
    if (s == null) return s; s = String(s);
    var k = norm(s); if (!k) return s;
    var r = find(k);
    if (r === null) { if (/[A-Za-zÀ-ÿ]{2}/.test(k) && !outs[k] && !/^[\d\s.,:;€$£%+\-–—/()·→←↔×x#]*$/.test(k)) miss[k] = 1; return s; }
    var lead = s.match(/^\s*/)[0], trail = s.match(/\s*$/)[0];
    return lead + r + trail;
  }
  // Messages de dialogue (confirm / alert / prompt) : texte entier d'abord, sinon ligne par ligne
  function trDlg(s) {
    if (s == null) return s; s = String(s);
    var k = norm(s), r = k ? find(k) : null; if (r !== null) return r;
    return s.split("\n").map(function (l) { return l.trim() ? tr(l) : l; }).join("\n");
  }
  window.ratTr = tr;
  var INLINE = { B: 1, I: 1, SPAN: 1, A: 1, SMALL: 1, STRONG: 1, CODE: 1, BR: 1, EM: 1, KBD: 1 };
  function inlineOnly(el) {
    for (var c = el.firstElementChild; c; c = c.nextElementSibling) { if (!INLINE[c.tagName]) return false; if (c.firstElementChild && !inlineOnly(c)) return false; }
    return true;
  }
  var staticPhase = true, textDone = new WeakMap(), attrDone = new WeakMap(), ATTRS = ["placeholder", "aria-label", "title", "alt", "label"];
  function doText(n) {
    var v = n.nodeValue; if (!v || !v.trim()) return;
    if (textDone.get(n) === v) return;
    var o = tr(v); textDone.set(n, o); if (o !== v) n.nodeValue = o;
  }
  function doAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var a = ATTRS[i]; if (!el.hasAttribute || !el.hasAttribute(a)) continue;
      var v = el.getAttribute(a), st = attrDone.get(el) || {};
      if (st[a] === v) continue;
      var o = tr(v); st[a] = o; attrDone.set(el, st); if (o !== v) el.setAttribute(a, o);
    }
  }
  function doEl(el) {
    if (el.nodeType !== 1) return;
    var t = el.tagName; if (t === "SCRIPT" || t === "STYLE" || t === "TEXTAREA" || el.hasAttribute("data-notr") || el.hasAttribute("data-trd")) return;
    doAttrs(el);
    if (el.firstElementChild && inlineOnly(el)) {
      var own = false; for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && c.nodeValue.trim()) { own = true; break; }
      if (own) {
        var k = norm(el.innerHTML), hit = T[k];
        if (hit && hit[ix]) { el.innerHTML = hit[ix]; el.setAttribute("data-trd", "1"); return; }
        for (var i = 0; i < pats.length; i++) {
          var m = pats[i].re.exec(k);
          if (m) { el.innerHTML = pats[i].out.replace(/\{(\d+)\}/g, function (_, n) { return m[+n]; }); el.setAttribute("data-trd", "1"); return; }
        }
        if (staticPhase) { if (!outs[k]) miss[k] = 1; return; }      // page statique : phrase mêlée de balises traduite d'un bloc
        // contenu dynamique : on traduit morceau par morceau ci-dessous
      }
    }
    for (var ch = el.firstChild; ch; ch = ch.nextSibling) { if (ch.nodeType === 3) doText(ch); else if (ch.nodeType === 1) doEl(ch); }
  }
  function inDone(n) { var e = n.nodeType === 1 ? n : n.parentElement; return !!(e && e.closest && e.closest("[data-trd],[data-notr]")); }
  var obs = new MutationObserver(function (list) {
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (r.type === "characterData") { if (!inDone(r.target)) doText(r.target); }
      else if (r.type === "attributes") { doAttrs(r.target); }
      else for (var j = 0; j < r.addedNodes.length; j++) { var n = r.addedNodes[j]; if (inDone(n)) continue; if (n.nodeType === 3) doText(n); else doEl(n); }
    }
  });
  function start() {
    doEl(document.body); staticPhase = false; document.title = tr(document.title);
    obs.observe(document.body, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ATTRS });
    pend.remove("i18n-pending");
  }
  window.ratRetranslate = function () { doEl(document.body); };
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
  var _confirm = window.confirm; window.confirm = function (m) { return _confirm.call(window, trDlg(m)); };
  var _alert = window.alert; window.alert = function (m) { return _alert.call(window, trDlg(m)); };
  var _prompt = window.prompt; window.prompt = function (m, d) { return _prompt.call(window, trDlg(m), d); };
})();
