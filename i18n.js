/* Appli en français uniquement (langue des sources). Ce fichier garde l'interface historique (ratTr, ratLocale…) ;
   pour ajouter des langues plus tard, on réintroduira le moteur de traduction à cet endroit. */
(function () {
  window.ratLang = "fr";
  window.ratTr = function (s) { return s; };
  window.ratLocale = function () { return "fr-FR"; };
  window.ratSetLang = function () {};
})();
