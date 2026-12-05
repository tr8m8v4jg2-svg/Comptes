/* Bulle de la mascotte (Accueil) : une phrase tirée au hasard à chaque démarrage, fixe ensuite. */
(function(){
  var P=[
    "Mon ami Rémy cuisine comme un chef. Moi, je gère ton budget !",
    "Splinter formait des tortues ninja. Moi, je forme tes économies !",
    "Roddy vivait à Londres. Moi, je vis dans ton téléphone !",
    "Croûtard a vécu 12 ans chez les Weasley. Un vrai rat de longue vie !",
    "Rizzo, le rat de Muppets, a toujours un plan. Moi aussi !",
    "Templeton déniche toujours à manger. Moi, tes abonnements !",
    "Les rats de NIMH étaient très malins. Je fais mieux avec tes chiffres !",
    "Émile, frère de Rémy, adorait manger. Surveille le budget resto !",
    "Pizza Rat a traîné sa part jusqu'en haut des marches. Courage, toi aussi !",
    "Un vrai rat rit quand on le chatouille. Moi, je ris quand tu épargnes !",
    "Un rat n'oublie pas un chemin. Moi, aucune de tes opérations !",
    "Les rats rejouent leurs parcours dans leur sommeil. Moi, je compte la nuit !",
    "Un rat est débrouillard. Avec moi, ton budget aussi !",
    "Les rats sont très sociaux. Tes comptes partagés me font plaisir !",
    "Le chat guette, le rat prévoit. Moi, je prévois tes dépenses !",
    "Un rat trouve toujours la petite issue. Et toi, la bonne économie !",
    "Un rat connaît toutes les sorties. Moi, tes frais cachés !",
    "Le rat ne met jamais tout dans le même trou. Pense à ton épargne !",
    "Un rat malin fait des réserves pour l'hiver. Et toi ?",
    "Pas de panique : un rat sort toujours d'un mauvais pas. Ton solde aussi !",
    "Le rat repère le piège de loin. Moi, les dépenses de trop !",
    "Un rat prudent ne touche pas à l'appât. Résiste aux achats impulsifs !",
    "Le chat dort ? Le rat compte ses économies !",
    "Un rat se faufile partout. Je me faufile dans tes comptes pour toi !",
    "Quand tout va mal, le rat trouve un autre chemin. Change de budget !",
    "Ruse du rat : garder une petite réserve pour les coups durs.",
    "Un petit virement vers l'épargne vaut mieux qu'un gros regret.",
    "Pense à vérifier tes abonnements : certains dorment au fond du trou !",
    "Classe tes opérations « À définir » : je me sens plus utile !",
    "Un budget par catégorie, et le chat n'a plus rien à croquer !",
    "Crée un projet d'épargne : sa barre passera du rouge au vert !",
    "Les opérations récurrentes se font toutes seules. Moi, je dors tranquille !",
    "Un budget réaliste vaut mieux qu'un budget parfait.",
    "Ajoute tes dépenses tout de suite, avant qu'elles ne s'échappent !",
    "Regarde l'onglet Épargne : tes projets avancent peut-être mieux que tu crois !",
    "Petit à petit, le rat fait son nid. Petit à petit, tu fais ton épargne !",
    "Un coup d'œil à tes budgets, et le mois se passe sans surprise !",
    "Bravo d'ouvrir l'appli : un rat averti en vaut deux !",
    "Le fromage, c'est bon. Le budget fromage, c'est mieux !",
    "Un rat d'or, ça se mérite : un peu d'épargne chaque mois !",
    "Aucun chat à l'horizon : profites-en pour faire le point !",
    "Bonne journée de la part de ton rat préféré !"
  ];
  var el=document.getElementById("ratsay");if(!el)return;
  var last=-1;try{last=+localStorage.getItem("rat-say")}catch(e){}
  var i;do{i=Math.floor(Math.random()*P.length)}while(i===last&&P.length>1);
  try{localStorage.setItem("rat-say",i)}catch(e){}
  el.textContent=P[i];
})();
