/* Bulle de la mascotte (Accueil) : une phrase tirée au hasard à chaque démarrage, fixe ensuite. */
(function(){
  var P=[
    "Mon ami Rémy cuisine comme un chef. Moi, je gère ton budget !",
    "Splinter forme des tortues ninja. Moi, je forme tes économies !",
    "Mon cousin Roddy vit à Londres. Moi, je vis dans ton téléphone !",
    "Croûtard a vécu 12 ans chez les Weasley. Moi, j'ai ton budget !",
    "Rizzo a toujours un plan. Moi aussi : ton budget !",
    "Templeton déniche toujours à manger. Moi, tes abonnements !",
    "Les rats de NIMH sont malins. Moi, je suis malin avec tes chiffres !",
    "Émile, frère de Rémy, adore manger. Moi, ton budget resto !",
    "Pizza Rat a traîné sa part en haut des marches. Courage, toi aussi !",
    "Les rats rient quand on les chatouille. Moi, quand tu épargnes !",
    "Un rat n'oublie pas un chemin. Moi, aucune de tes opérations !",
    "Nous rejouons nos parcours en dormant. Moi, je compte la nuit !",
    "Nous, les rats, sommes débrouillards. Ton budget aussi, avec moi !",
    "Nous, les rats, adorons vivre à plusieurs. J'aime tes comptes partagés !",
    "Le chat guette, mais moi je prévois tes dépenses !",
    "Je trouve toujours la petite issue. Toi, la bonne économie !",
    "Je connais toutes les sorties. Surtout celles de tes frais cachés !",
    "Moi, je ne mets jamais tout dans le même trou. Pense à ton épargne !",
    "Je fais des réserves pour l'hiver. Et toi ?",
    "Pas de panique : je sors toujours d'un mauvais pas. Ton solde aussi !",
    "Je repère le piège de loin. Et les dépenses de trop aussi !",
    "Je ne touche jamais à l'appât. Résiste aux achats impulsifs !",
    "Le chat dort ? Moi, je compte mes économies !",
    "Je me faufile partout, même dans tes comptes. Pour t'aider !",
    "Quand tout va mal, je trouve un autre chemin. Ajustons ton budget !",
    "Ma ruse : garder une petite réserve pour les coups durs.",
    "Un petit virement vers l'épargne vaut mieux qu'un gros regret.",
    "Vérifie tes abonnements : certains dorment au fond du trou !",
    "Classe tes opérations « À définir » : je me sentirai plus utile !",
    "Un budget par catégorie, et le chat n'a plus rien à croquer !",
    "Crée un projet d'épargne : sa barre passera du rouge au vert !",
    "Tes récurrentes se font toutes seules. Je dors tranquille !",
    "Un budget réaliste vaut mieux qu'un budget parfait.",
    "Ajoute tes dépenses tout de suite, avant qu'elles ne s'échappent !",
    "Regarde l'onglet Épargne : tes projets avancent peut-être bien !",
    "Petit à petit, je fais mon nid. Petit à petit, tu fais ton épargne !",
    "Un coup d'œil à tes budgets, et le mois se passe sans surprise !",
    "Bravo d'ouvrir l'appli : un rat averti en vaut deux !",
    "Le fromage, c'est bon. Le budget fromage, c'est mieux !",
    "Un rat d'or, ça se mérite : un peu d'épargne chaque mois !",
    "Aucun chat à l'horizon : faisons le point ensemble !",
    "Bonne journée de la part de ton rat préféré, Rat d'Or !"
  ];
  var el=document.getElementById("ratsay");if(!el)return;
  var last=-1;try{last=+localStorage.getItem("rat-say")}catch(e){}
  var i;do{i=Math.floor(Math.random()*P.length)}while(i===last&&P.length>1);
  try{localStorage.setItem("rat-say",i)}catch(e){}
  el.textContent=P[i];
})();
