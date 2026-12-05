/* Bulle de la mascotte : une phrase par onglet, tirée au hasard à chaque démarrage, puis fixe. */
(function(){
  var P={
 "dashboard": [
  "Salut ! Ici Rat d'Or, ton rat préféré. On fait le point ?",
  "Mon ami Rémy cuisine comme un chef. Moi, je gère ton budget !",
  "Splinter forme des tortues ninja. Moi, je forme tes économies !",
  "Mon cousin Roddy vit à Londres. Moi, je vis dans ton téléphone !",
  "Croûtard a vécu 12 ans chez les Weasley. Moi, j'ai ton budget !",
  "Rizzo a toujours un plan. Moi aussi : ton budget !",
  "Templeton déniche toujours à manger. Moi, tes bonnes affaires !",
  "Les rats de NIMH sont malins. Moi, je suis malin avec tes chiffres !",
  "Pizza Rat a traîné sa part en haut des marches. Courage, toi aussi !",
  "Les rats rient quand on les chatouille. Moi, quand tu t'organises !",
  "Un rat n'oublie pas un chemin. Moi, aucune de tes opérations !",
  "Le chat guette, mais moi je prévois tout !",
  "Je trouve toujours la petite issue. Toi, la bonne solution !",
  "Je repère le piège de loin. Et les mauvaises surprises aussi !",
  "Le chat dort ? Moi, je veille sur tes comptes !",
  "Je me faufile partout, même dans tes comptes. Pour t'aider !",
  "Bravo d'ouvrir l'appli : un rat averti en vaut deux !",
  "Un coup d'œil de temps en temps, et plus de mauvaise surprise !",
  "Un rat sait garder un secret. Tes comptes sont en sécurité !",
  "Ensemble, on voit clair dans tes comptes. Allez, c'est parti !",
  "Un rat d'or, ça se mérite. Tu es sur la bonne voie !",
  "Pas de panique : avec moi, tout est sous contrôle !",
  "Un peu d'ordre aujourd'hui, beaucoup de sérénité demain !",
  "Bonne journée de la part de ton rat préféré, Rat d'Or !"
 ],
 "transactions": [
  "Ajoute tes dépenses tout de suite, avant qu'elles ne s'échappent !",
  "Une opération notée, c'est une surprise en moins en fin de mois !",
  "Classe tes opérations « À définir » : je me sentirai plus utile !",
  "Un budget par catégorie, et le chat n'a plus rien à croquer !",
  "Un budget réaliste vaut mieux qu'un budget parfait.",
  "Touche un budget : je te montre toutes ses opérations !",
  "Je sais déjà ce que tu vas dépenser le mois prochain. Merci les récurrentes !",
  "Loyer, abonnements : note-les en récurrentes, je m'en souviens pour toi !",
  "Tes récurrentes se font toutes seules. Je dors tranquille !",
  "Avec tes récurrentes, je vois le mois à venir comme dans une boule de cristal !",
  "Certains abonnements dorment au fond du trou. Vérifie les tiens !",
  "Cherche une dépense en tapant un mot : je la retrouve en un clin d'œil !",
  "Dépense du jour ? Une ligne, deux secondes, et je m'en occupe !",
  "Je flaire les dépenses de trop à des kilomètres !",
  "Reste dans ton budget, je reste dans mon trou : tout le monde est content !",
  "Je ne touche jamais à l'appât. Résiste aux achats impulsifs !",
  "Plus tu notes, plus mon flair s'aiguise !",
  "Un budget qui tient, c'est la fin des fins de mois qui piquent !",
  "Ton budget courses est-il encore au vert ? Jette-y un œil !",
  "Une dépense partagée ? Mets-la sur le compte commun !",
  "Un virement vers l'épargne se note aussi. Je fais le tri !",
  "Les petites dépenses font les gros totaux. Je les repère toutes !",
  "Pas de stress : même un rat se trompe. Tu peux modifier une opération !",
  "Le chat guette tes frais. Moi, je les ai déjà notés !",
  "Chaque euro a sa place. Je m'occupe de lui trouver son trou !",
  "Une récurrente de plus et ton mois est plus prévisible !",
  "Ton mois, en clair : ce qui sort, ce qui rentre, ce qui reste !",
  "Les rats comptent tout. C'est notre côté chef comptable !",
  "Une dépense oubliée, c'est une surprise de plus. Note-la !",
  "Ouf, je vois enfin où file ton argent !"
 ],
 "savings": [
  "Un petit virement vers l'épargne vaut mieux qu'un gros regret.",
  "Moi, je ne mets jamais tout dans le même trou. Pense à ton épargne !",
  "Je fais des réserves pour l'hiver. Et toi ?",
  "Crée un projet d'épargne : sa barre passera du rouge au vert !",
  "Une barre qui verdit, c'est mon spectacle préféré !",
  "Ma ruse : garder une petite réserve pour les coups durs.",
  "Petit à petit, je fais mon nid. Petit à petit, tu fais ton épargne !",
  "Même 10 € par mois, ça fait un joli tas de fromage !",
  "Un projet, un objectif, une date : et c'est parti !",
  "Un rat d'or, ça se mérite : un peu d'épargne chaque mois !",
  "Les intérêts travaillent pendant que tu dors. Comme moi la nuit !",
  "Vacances, voiture, imprévus : donne un nom à chaque projet !",
  "Épargner d'abord, dépenser ensuite : la ruse du rat prévoyant !",
  "Quand le chat rôde, la réserve me sauve la mise !",
  "Pas besoin d'être riche pour épargner. Il faut juste commencer !",
  "Je garde un œil sur tes projets d'épargne. Ils avancent bien !",
  "Chaque euro mis de côté, c'est un grain de plus au grenier !",
  "Une récurrente vers l'épargne, et elle grossit sans effort !",
  "Un coussin d'épargne, et les coups durs deviennent des petits tracas !",
  "Tes économies grandissent. Mon museau frétille !",
  "Regarde où en sont tes projets : peut-être mieux que tu crois !",
  "Un objectif atteint, c'est une barre toute verte. Je vise la tienne !",
  "Épargner, c'est se faire un cadeau pour plus tard !",
  "Aucun chat à l'horizon : profites-en pour épargner un peu !",
  "Un rat prudent amasse. Un rat malin amasse tôt !"
 ],
 "tools": [
  "Un jour, un crédit m'embêtait. Le simulateur m'a tiré d'affaire !",
  "Voyage à l'étranger ? Le convertisseur de devises m'a sauvé la mise !",
  "Entre amis, qui doit quoi ? Le partage de dépenses règle tout !",
  "Le simulateur d'épargne m'a montré où j'allais. Essaie, c'est bluffant !",
  "Brut ou net ? Un outil m'a évité de me prendre la tête !",
  "Remboursement anticipé : un petit calcul m'a fait gagner gros !",
  "Mes frais de route m'embêtaient. L'outil kilomètres a tout calculé !",
  "Un voyage à budgéter ? Mon outil voyage me sauve à chaque fois !",
  "Une fois coincé devant un calcul, un outil m'a sorti du trou !",
  "Pas besoin de calculette : j'ai tout ce qu'il faut ici !",
  "Avant de signer un crédit, simule-le : je l'ai fait, je m'en suis félicité !",
  "Les outils, c'est ma caisse à outils de rat malin !",
  "Un doute sur un montant ? Un outil, et c'est réglé !",
  "Un calcul compliqué m'a tiré d'une situation délicate. Merci l'outil !",
  "Essaie un outil : mieux vaut simuler que regretter !",
  "Un crédit, une épargne, un voyage : j'ai un outil pour chaque coup !",
  "Calculer avant d'agir : c'est la ruse du rat prudent !",
  "Les devises m'embrouillaient. Maintenant, je convertis en deux secondes !",
  "Partager les frais sans se disputer ? Mon outil préféré !",
  "Mon marteau, mes outils, mes calculs : tout est là pour toi !",
  "Un outil de plus dans la caisse, et un souci de moins !",
  "Petit tour dans mes outils ? Tu y trouveras peut-être ta solution !"
 ]
};
  var el=document.getElementById("ratsay"),mas=document.getElementById("mascot");if(!el||!mas)return;
  var pick={};
  function get(k){
    var a=P[k];if(!a)return "";
    if(pick[k]==null){
      var last=-1;try{last=+localStorage.getItem("rat-say-"+k)}catch(e){}
      var i;do{i=Math.floor(Math.random()*a.length)}while(i===last&&a.length>1);
      try{localStorage.setItem("rat-say-"+k,i)}catch(e){}
      pick[k]=i;
    }
    return a[pick[k]];
  }
  function upd(){var on=mas.querySelector(".m.on");el.textContent=on?get(on.dataset.m):""}
  upd();
  new MutationObserver(upd).observe(mas,{attributes:true,attributeFilter:["class"],subtree:true});
})();
