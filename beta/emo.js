/* Les émojis de l'appli sont remplacés par les rats d'Or dessinés (dossier emo/). Le texte d'origine reste dans l'attribut alt. */
(function () {
  var MAP = {"🗓": "calendar", "📊": "chart", "📈": "trend", "💾": "save", "☑": "select", "🏷": "tag", "👤": "account", "⚙": "prefs", "🖥": "display", "🔒": "lock", "👥": "share", "💌": "invite", "📖": "book", "ℹ": "info", "📅": "dates", "🔐": "encrypt", "📵": "notrack", "📱": "phone", "🤖": "android", "✅": "ok", "❓": "help", "🚀": "rocket", "📸": "camera", "🎉": "party", "➕": "plus", "⚠": "warn", "⏳": "wait", "🔑": "key", "🏦": "bank", "💶": "euro", "🔁": "recur", "🎯": "target", "📥": "import", "☁": "cloud", "📲": "install", "🐞": "bug", "💬": "sms", "💳": "card", "🐷": "piggy", "🛠": "dev", "🔀": "switch", "🧮": "t-credit", "💱": "t-conv", "🏠": "t-loan", "💼": "t-brut", "⚖": "t-price", "📆": "t-due", "🍽": "t-bill", "🚗": "t-km", "🛋": "t-flat", "✈": "t-trip", "🥧": "t-rule", "⏩": "t-early"};
  var re = new RegExp("(" + Object.keys(MAP).join("|") + ")\\uFE0F?", "g");
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, OPTION: 1, INPUT: 1, TITLE: 1, SELECT: 1 };
  function fix(node) {
    var p = node.parentNode; if (!p || SKIP[p.nodeName]) return;
    var v = node.nodeValue; re.lastIndex = 0; if (!re.test(v)) return;
    var frag = document.createDocumentFragment(), last = 0, m; re.lastIndex = 0;
    while ((m = re.exec(v))) {
      if (m.index > last) frag.appendChild(document.createTextNode(v.slice(last, m.index)));
      var img = document.createElement("img"); img.className = "emo"; img.src = "emo/" + MAP[m[1]] + ".png"; img.alt = m[1]; img.draggable = false;
      frag.appendChild(img); last = m.index + m[0].length;
    }
    if (last < v.length) frag.appendChild(document.createTextNode(v.slice(last)));
    p.replaceChild(frag, node);
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) return fix(root);
    if (root.nodeType !== 1 || SKIP[root.nodeName]) return;
    var w = document.createTreeWalker(root, 4, null), list = [], n;
    while ((n = w.nextNode())) list.push(n);
    list.forEach(fix);
  }
  function start() {
    walk(document.body);
    new MutationObserver(function (l) {
      for (var i = 0; i < l.length; i++) {
        var r = l[i];
        if (r.type === "characterData") walk(r.target);
        else for (var j = 0; j < r.addedNodes.length; j++) walk(r.addedNodes[j]);
      }
    }).observe(document.body, { childList: true, characterData: true, subtree: true });
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();
