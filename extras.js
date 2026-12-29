/* Extras de la version publique : (1) bascule bêta/publique réservée au compte développeur ; (2) message d'invitation à signaler les problèmes à chaque ouverture de l'appli. Fichier autonome. */
(function () {
  var R = document.documentElement, beta = /\/beta\/?(index\.html)?$/.test(location.pathname);
  if (beta) R.classList.add("is-beta");
  var HASH = "07feddc7bc5809e14885ccb7edf356508c655f4bb90399a1b31a938d6ccf02ff";                                                   // empreinte du compte développeur (l'adresse n'apparaît pas dans le code)
  var $ = function (s) { return document.querySelector(s); };
  function base() { return location.origin + location.pathname.replace(/(beta\/)?(index\.html)?$/, ""); }
  var st = document.createElement("style");
  st.textContent = "html:not(.is-beta) #home-dev,html:not(.is-beta) #home-dev-h{display:none!important}" +
    "#xt-tip{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(10,30,26,.55);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}" +
    "#xt-tip[hidden]{display:none}#xt-tip .xt-box{background:#fff;color:#16302a;border-radius:20px;padding:22px 20px 18px;max-width:380px;width:100%;box-shadow:0 18px 50px rgba(0,0,0,.35);font-family:inherit;animation:xtpop .28s cubic-bezier(.2,.8,.3,1.2)}" +
    "@keyframes xtpop{from{transform:scale(.9);opacity:0}to{transform:none;opacity:1}}" +
    "#xt-tip h3{display:flex;align-items:center;gap:10px;margin:0 0 10px;font-size:1.2rem}#xt-tip .xt-m{width:64px;height:auto;flex:none}#xt-tip p{margin:0 0 10px;line-height:1.45;font-size:.98rem}#xt-tip ol{margin:0 0 14px;padding-left:1.3em;line-height:1.5;font-size:.98rem}" +
    "#xt-tip .xt-act{display:flex;flex-direction:column;gap:8px}#xt-tip button{font:inherit;font-weight:600;border:0;border-radius:12px;padding:13px 16px;cursor:pointer;background:#e0f1ec;color:#00614f;transition:transform .16s cubic-bezier(.2,.8,.3,1.4),filter .16s}" +
    "#xt-news{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(10,30,26,.55);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}#xt-news[hidden]{display:none}" +
    "#xt-news .xt-box{background:#fff;color:#16302a;border-radius:20px;padding:22px 20px 18px;max-width:400px;width:100%;max-height:calc(86*var(--vh));overflow-y:auto;-webkit-overflow-scrolling:touch;box-shadow:0 18px 50px rgba(0,0,0,.35);font-family:inherit}" +
    "#xt-news h3{display:flex;align-items:center;gap:10px;margin:0 0 10px;font-size:1.2rem}#xt-news .xt-m{width:64px;height:auto;flex:none}#xt-news p{margin:0 0 6px}#xt-news ul{margin:0;padding-left:1.1em;line-height:1.45;font-size:.95rem}#xt-news li{margin-bottom:8px}#xt-news .xt-act{margin-top:12px}" +
    "#xt-news button{width:100%;font:inherit;font-weight:600;border:0;border-radius:12px;padding:13px 16px;cursor:pointer;background:#00836a;color:#fff;transition:transform .16s,filter .16s}#xt-news button:active{transform:scale(.94);filter:brightness(.82)}" +
    "#xt-tip button.pri{background:#00836a;color:#fff}#xt-tip button:active{transform:scale(.94);filter:brightness(.82)}";
  document.head.appendChild(st);

  /* ---- (1) bascule bêta / publique : visible uniquement pour le compte développeur ---- */
  var lastEmail = null, isDev = false;
  function check() {
    var m = null, e = ""; try { m = JSON.parse(localStorage.getItem("rat-sync") || "null"); e = m && m.email ? String(m.email).trim().toLowerCase() : ""; } catch (x) {}
    if (e === lastEmail) return;
    lastEmail = e; isDev = false; show();
    if (!e || !window.crypto || !crypto.subtle) return;
    crypto.subtle.digest("SHA-256", new TextEncoder().encode(e)).then(function (b) {
      isDev = Array.prototype.map.call(new Uint8Array(b), function (v) { return ("0" + v.toString(16)).slice(-2); }).join("") === HASH; show();
    }).catch(function () {});
  }
  function show() {
    var pane = $('.spane[data-pane="home"]'); if (!pane) return;
    var g = $("#xt-sw");
    if (!isDev) { if (g) g.hidden = true; return; }
    if (!g) {
      g = document.createElement("div"); g.id = "xt-sw";
      g.innerHTML = '<h3 class="sgrp">Version de l\'application</h3><div class="scard"><button type="button" class="srow" id="xt-sw-b"><i class="sic" style="background:#d9822b">🔀</i><span><b id="xt-sw-t"></b><small id="xt-sw-s"></small></span></button></div>';
      pane.appendChild(g);
      $("#xt-sw-b").onclick = function () {
        if (!isDev) return;
        if (R.classList.contains("is-beta")) location.href = base() + "?public";
        else { try { sessionStorage.removeItem("rat-nobeta"); } catch (x) {} location.href = base() + "beta/"; }
      };
    }
    var b = R.classList.contains("is-beta");
    $("#xt-sw-t").textContent = b ? "Passer à la version publique" : "Passer à la version bêta";
    $("#xt-sw-s").textContent = b ? "Voir l'application comme vos utilisateurs" : "Les nouveautés, avant leur publication";
    g.hidden = false;
  }
  check(); setInterval(check, 3000); document.addEventListener("visibilitychange", check);

  /* ---- (2) message à chaque ouverture : invitation à signaler les problèmes ---- */
  var shown = false; try { shown = !!sessionStorage.getItem("rat-tip-v1"); } catch (x) {}
  /* Une seule fois par jour, à une ouverture tirée au hasard (1re, 2e ou 3e de la journée) ; les autres ouvertures ne l'affichent pas */
  var tipPlan = null;
  try {
    var n0 = new Date(), tday = n0.getFullYear() + "-" + (n0.getMonth() + 1) + "-" + n0.getDate();
    tipPlan = JSON.parse(localStorage.getItem("rat-tip-plan") || "null");
    if (!tipPlan || tipPlan.d !== tday) tipPlan = { d: tday, k: 1 + Math.floor(Math.random() * 3), n: 0, done: 0 };
    if (!sessionStorage.getItem("rat-tip-cnt")) { tipPlan.n++; sessionStorage.setItem("rat-tip-cnt", "1"); }
    localStorage.setItem("rat-tip-plan", JSON.stringify(tipPlan));
    if (tipPlan.done || tipPlan.n !== tipPlan.k) shown = true;
  } catch (x) {}
  function ready() {
    return !R.classList.contains("gated") && !R.classList.contains("locked") && document.visibilityState === "visible" && !document.querySelector(".modal:not([hidden]),dialog[open]");
  }
  function build() {
    var d = document.createElement("div"); d.id = "xt-tip"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.hidden = true;
    d.innerHTML = '<div class="xt-box"><h3><img src="mascot-accueil.png" alt="" class="xt-m"><span>Aidez-nous à améliorer Rat d\'Or</span></h3>' +
      '<p>Vous avez repéré un bug, un souci d\'affichage ou quelque chose qui ne va pas ? Votre retour nous aide beaucoup à améliorer l\'application, merci d\'avance !</p>' +
      '<p style="margin-bottom:4px"><b>Pour nous le signaler :</b></p>' +
      '<ol><li>Touchez la mascotte en haut à gauche pour ouvrir les <b>Réglages</b></li><li>Allez dans <b>Aide</b></li><li>Touchez <b>Signaler un problème</b>, décrivez-le, puis envoyez</li></ol>' +
      '<div class="xt-act"><button type="button" class="pri" id="xt-go">Signaler un problème</button><button type="button" id="xt-later">Plus tard</button></div></div>';
    document.body.appendChild(d);
    $("#xt-later").onclick = function () { d.hidden = true; };
    $("#xt-go").onclick = function () {
      d.hidden = true; if (window.ratPane) window.ratPane("bug");
    };
    return d;
  }
  /* ---- (3) « Rat d'Or a été mis à jour » : dans les notifications, après chaque mise à jour du soir ---- */
  var NEWS = window.RAT_NEWS, nkey = "rat-news-seen" + (R.classList.contains("is-beta") ? "-beta" : ""), newsPending = false;
  try {
    if (NEWS && NEWS.id && localStorage.getItem(nkey) !== NEWS.id) {
      if (localStorage.getItem(nkey) === null && localStorage.getItem("suivi-comptes-v1") === null) localStorage.setItem(nkey, NEWS.id);   // première installation : rien à annoncer
      else newsPending = true;
    }
  } catch (x) {}
  function buildNews() {
    var d = document.createElement("div"); d.id = "xt-news"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.hidden = true;
    var h = '<div class="xt-box"><h3><img src="mascot-accueil.png" alt="" class="xt-m"><span>' + NEWS.title + '</span></h3>';
    if (NEWS.items && NEWS.items.length) h += '<p style="margin-bottom:4px"><b>Du nouveau :</b></p><ul class="xt-list">' + NEWS.items.map(function (i) { return typeof i === "string" ? "<li>" + i + "</li>" : "<li><b>" + i.t + "</b><br>" + i.d + "</li>"; }).join("") + "</ul>";
    if (NEWS.fixes && NEWS.fixes.length) h += '<p style="margin:10px 0 4px"><b>Corrections :</b></p><ul class="xt-list">' + NEWS.fixes.map(function (f) { return "<li>" + f + "</li>"; }).join("") + "</ul>";
    d.innerHTML = h + '<div class="xt-act"><button type="button" class="pri" id="xt-news-ok">Compris</button></div></div>';
    document.body.appendChild(d);
    $("#xt-news-ok").onclick = function () { d.hidden = true; newsSeen(); };
    return d;
  }
  // annoncées dans la liste des notifications ; la fenêtre s'ouvre seulement si on touche « Lire »
  var dit = function () { try { window.dispatchEvent(new Event("rat-news")); } catch (x) {} };
  function newsSeen() { newsPending = false; try { localStorage.setItem(nkey, NEWS.id); } catch (x) {} dit(); }
  window.RAT_NOUV = { title: NEWS && NEWS.title, pending: function () { return newsPending; }, open: function () { (document.getElementById("xt-news") || buildNews()).hidden = false; }, seen: newsSeen, unseen: function () { newsPending = true; try { localStorage.setItem(nkey, ""); } catch (x) {} dit(); } };
  dit();
  var tries = 0, iv = setInterval(function () {
    if (shown || R.classList.contains("is-beta") || ++tries > 600) return clearInterval(iv);
    if (!ready() || !document.body) return;
    clearInterval(iv); shown = true; try { sessionStorage.setItem("rat-tip-v1", "1"); } catch (x) {} try { if (tipPlan) { tipPlan.done = 1; localStorage.setItem("rat-tip-plan", JSON.stringify(tipPlan)); } } catch (x) {}
    var d = $("#xt-tip") || build(); d.hidden = false;
  }, 800);
})();

/* Listes déroulantes : un nouveau toucher sur la liste (ou ailleurs) la referme */
(function () {
  var pop = null, cur = null;
  var css = document.createElement("style");
  css.textContent = ".xs-pop{position:fixed;z-index:9500;background:var(--card,#fff);color:var(--ink,#16302a);border:1px solid var(--line,#d5dcd9);border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,.28);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}.xs-pop button{display:block;width:100%;box-sizing:border-box;min-height:44px;padding:10px 14px;border:0;border-bottom:1px solid var(--line,#e6ebe9);background:none;color:inherit;font:inherit;font-size:16px;text-align:left;cursor:pointer}.xs-pop button:last-child{border-bottom:0}.xs-pop button[aria-selected=true]{font-weight:700;background:rgba(46,125,100,.12)}.xs-pop button[disabled]{opacity:.45}";
  document.head.appendChild(css);
  function close() { if (pop) { pop.remove(); pop = null; } cur = null; if (settle) { clearTimeout(settle.max); settle = null; } }
  var settle = null;                                     // clavier en train de se refermer : la liste attend que la page ait fini de bouger
  function open(sel) {
    close(); cur = sel;
    var fa = document.activeElement;
    if (fa && fa !== sel && (fa.tagName === "INPUT" || fa.tagName === "TEXTAREA")) {
      fa.blur();                                           // le champ texte quitté ne ramène plus le clavier
      if (!(window.matchMedia && matchMedia("(pointer: coarse)").matches)) { build(sel); return; }   // souris : pas de clavier à l'écran
      var vv = window.visualViewport, me = {}, t = null, end = function () {
        clearTimeout(t); clearTimeout(me.max); if (vv) vv.removeEventListener("resize", on); window.removeEventListener("resize", on);
        if (settle !== me) return; settle = null; if (cur === sel) build(sel);
      }, on = function () { clearTimeout(t); t = setTimeout(end, 120); };          // la liste s'ouvre quand la page a cessé de bouger
      settle = me; me.max = setTimeout(end, 700); t = setTimeout(end, 250);         // aucun clavier ne se ferme (clavier physique…) : pas d'attente au-delà de 250 ms
      if (vv) vv.addEventListener("resize", on); window.addEventListener("resize", on);
      return;
    }
    build(sel);
  }
  function build(sel) {
    var host = sel.closest("dialog,.modal") || document.body, r = RAT_VUE.rect(sel), vh = RAT_VUE.h();
    pop = document.createElement("div"); pop.className = "xs-pop"; pop.setAttribute("role", "listbox");
    Array.prototype.forEach.call(sel.options, function (o, i) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = o.textContent; b.disabled = o.disabled;
      b.setAttribute("role", "option"); b.setAttribute("aria-selected", i === sel.selectedIndex ? "true" : "false");
      b.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        var ch = sel.selectedIndex !== i; sel.selectedIndex = i; close();
        if (ch) { sel.dispatchEvent(new Event("input", { bubbles: true })); sel.dispatchEvent(new Event("change", { bubbles: true })); }
      });
      pop.appendChild(b);
    });
    host.appendChild(pop);
    var h = Math.min(pop.scrollHeight, Math.floor(vh * 0.5)), below = vh - r.bottom - 8, top = below >= h || below >= r.top ? r.bottom + 4 : r.top - h - 4;
    if (top + h > vh - 8) { h = vh - 8 - top; } if (top < 8) { top = 8; h = Math.min(h, vh - 16); }
    pop.style.cssText += ";left:" + Math.max(8, Math.min(r.left, RAT_VUE.w() - r.width - 8)) + "px;width:" + r.width + "px;top:" + top + "px;max-height:" + h + "px";
    var sb = pop.querySelector("[aria-selected=true]"); if (sb) pop.scrollTop = Math.max(0, sb.offsetTop - 44);
  }
  function selOf(e) { var t = e.target; return t && t.closest ? t.closest("select") : null; }
  function intercept(e) { var s = selOf(e); if (s && !s.disabled && !s.hidden && s.options.length) e.preventDefault(); }
  document.addEventListener("mousedown", intercept, true);
  document.addEventListener("touchstart", function (e) { if (pop && !pop.contains(e.target) && !selOf(e)) close(); }, true);
  document.addEventListener("click", function (e) {
    var s = selOf(e);
    if (s && !s.disabled && !s.hidden && s.options.length) { e.preventDefault(); e.stopPropagation(); if (cur === s) close(); else open(s); return; }
    if (pop && !pop.contains(e.target)) close();
  }, true);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && pop) { close(); return; }
    var s = e.target && e.target.tagName === "SELECT" ? e.target : null;
    if (s && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); cur === s ? close() : open(s); }
  }, true);
  window.addEventListener("scroll", function (e) { if (pop && !pop.contains(e.target)) close(); }, true);
  window.addEventListener("resize", function () { if (!settle) close(); });
})();

/* Clavier ouvert : la barre d'onglets (et le bouton +) se cachent au lieu de flotter au-dessus du clavier */
(function () {
  var st = document.createElement("style");
  st.textContent = "body.kb-open .tabs,body.kb-open .fab{display:none!important}";
  document.head.appendChild(st);
  var TXT = /^(text|search|number|tel|email|url|password|date|time|datetime-local|month|week|)$/;
  var timer = null;
  function isField(e) { var t = e && e.tagName; return t === "TEXTAREA" || (t === "INPUT" && TXT.test((e.getAttribute("type") || "text").toLowerCase())); }
  function set(on) { if (document.body) document.body.classList.toggle("kb-open", on); }
  document.addEventListener("focusin", function (e) { clearTimeout(timer); set(isField(e.target)); });
  document.addEventListener("focusout", function (e) { clearTimeout(timer); if (isField(e.relatedTarget)) return; timer = setTimeout(function () { set(isField(document.activeElement)); }, 150); });
  /* filet de sécurité : fenêtre visuelle nettement plus petite que l'écran = clavier */
  if (window.visualViewport) window.visualViewport.addEventListener("resize", function () {
    var kb = window.visualViewport.height < window.innerHeight * 0.8 && isField(document.activeElement);
    if (!kb && !isField(document.activeElement)) set(false);
  });
})();

/* Android : clavier ouvert, le pop-up s'arrête au-dessus du clavier pour qu'on puisse y défiler jusqu'en bas
   (la balise viewport « interactive-widget=resizes-content » le fait déjà sur Chrome récent ; ceci couvre les autres navigateurs Android) */
(function () {
  var vv = window.visualViewport, H = document.documentElement;
  if (!vv || !/Android/i.test(navigator.userAgent)) return;
  var st = document.createElement("style");
  st.textContent = ".modal{bottom:var(--kb,0px)}";
  document.head.appendChild(st);
  function upd() { var kb = RAT_VUE.sens() ? 0 : Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)); H.style.setProperty("--kb", (kb > 80 ? kb : 0) + "px"); }
  vv.addEventListener("resize", upd); vv.addEventListener("scroll", upd); window.addEventListener("resize", upd);
})();

/* Pop-up ouvert (nouveautés, « Aidez-nous », fenêtres de saisie) : la page derrière ne défile plus ; seul le contenu de la fenêtre défile si besoin */
(function () {
  var SEL = "#xt-news:not([hidden]),#xt-tip:not([hidden]),.modal:not([hidden])", H = document.documentElement, st = document.createElement("style");
  // seul html est bloqué : avec overflow:hidden aussi sur body, le bandeau du haut (sticky) disparaissait une fois la page défilée
  st.textContent = "html.xt-lock{overflow:hidden!important}html.xt-lock body{overflow:visible!important}#xt-news,#xt-tip,.modal{overscroll-behavior:contain}";
  document.head.appendChild(st);
  function chk() { H.classList.toggle("xt-lock", !!document.querySelector(SEL)); }
  function go() { chk(); new MutationObserver(chk).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden", "class"] }); }
  if (document.body) go(); else document.addEventListener("DOMContentLoaded", go);
  // anciens iPhone/iPad : on bloque le glissement sur le fond, pas dans le contenu de la fenêtre
  document.addEventListener("touchmove", function (e) {
    if (!H.classList.contains("xt-lock")) return;
    var box = e.target.closest && e.target.closest(".xt-box,.modal > *,.modal"); 
    if (!box) { e.preventDefault(); return; }
    if (box.classList.contains("modal")) return;
    var s = box; while (s && s !== document.body) { if (s.scrollHeight > s.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(s).overflowY)) return; s = s.parentNode; }
    if (!e.target.closest(".modal")) e.preventDefault();
  }, { passive: false });
})();
