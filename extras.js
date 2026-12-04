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
    "#xt-news .xt-box{background:#fff;color:#16302a;border-radius:20px;padding:22px 20px 18px;max-width:400px;width:100%;max-height:86vh;overflow-y:auto;-webkit-overflow-scrolling:touch;box-shadow:0 18px 50px rgba(0,0,0,.35);font-family:inherit}" +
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
      d.hidden = true; var m = $("#mascot"); if (m) m.click();
      setTimeout(function () { var r = $('[data-go="bug"]'); if (r) r.click(); }, 450);
    };
    return d;
  }
  /* ---- (3) « Rat d'Or a été mis à jour » : une seule fois après chaque mise à jour du soir ---- */
  var NEWS = window.RAT_NEWS, nkey = "rat-news-seen" + (R.classList.contains("is-beta") ? "-beta" : ""), newsPending = false, newsDone = false;
  try {
    if (NEWS && NEWS.id && localStorage.getItem(nkey) !== NEWS.id) {
      if (localStorage.getItem(nkey) === null && localStorage.getItem("suivi-comptes-v1") === null) localStorage.setItem(nkey, NEWS.id);   // première installation : rien à annoncer
      else newsPending = true;
    }
  } catch (x) {}
  function buildNews() {
    var d = document.createElement("div"); d.id = "xt-news"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.hidden = true;
    var h = '<div class="xt-box"><h3><img src="mascot-accueil.png" alt="" class="xt-m"><span>' + NEWS.title + '</span></h3>';
    if (NEWS.items && NEWS.items.length) h += '<p style="margin-bottom:4px"><b>Du nouveau :</b></p><ul class="xt-list">' + NEWS.items.map(function (i) { return "<li><b>" + i.t + "</b><br>" + i.d + "</li>"; }).join("") + "</ul>";
    if (NEWS.fixes && NEWS.fixes.length) h += '<p style="margin:10px 0 4px"><b>Corrections :</b></p><ul class="xt-list">' + NEWS.fixes.map(function (f) { return "<li>" + f + "</li>"; }).join("") + "</ul>";
    d.innerHTML = h + '<div class="xt-act"><button type="button" class="pri" id="xt-news-ok">Compris</button></div></div>';
    document.body.appendChild(d);
    $("#xt-news-ok").onclick = function () { d.hidden = true; newsDone = true; try { localStorage.setItem(nkey, NEWS.id); } catch (x) {} };
    return d;
  }
  var ntries = 0, niv = setInterval(function () {
    if (!newsPending || ++ntries > 600) { newsDone = true; return clearInterval(niv); }
    if (!ready() || !document.body) return;
    clearInterval(niv); (document.getElementById("xt-news") || buildNews()).hidden = false;
  }, 800);
  var tries = 0, iv = setInterval(function () {
    if (newsPending && !newsDone) return;
    if (shown || R.classList.contains("is-beta") || ++tries > 600) return clearInterval(iv);
    if (!ready() || !document.body) return;
    clearInterval(iv); shown = true; try { sessionStorage.setItem("rat-tip-v1", "1"); } catch (x) {}
    var d = $("#xt-tip") || build(); d.hidden = false;
  }, 800);
})();
