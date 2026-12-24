/* Bulle de la mascotte : une phrase par onglet, tirée au hasard (par thème) à chaque fois qu'on ouvre l'onglet ou qu'on revient dans l'appli.
   Tirage « sans remise » : toutes les phrases du thème passent avant qu'une revienne, et jamais deux fois la même d'affilée. */
(function(){
  var P={
 "dashboard": [
  "Salut ! Ici Rat d'Or, ton rat préféré. On fait le point ?",
  "Mon ami Rémy cuisine comme un chef. Moi, je gère ton budget !",
  "Splinter forme des tortues ninja. Moi, je forme tes économies !",
  "Mon cousin Roddy vit à Londres. Moi, je vis dans ton téléphone !",
  "Rizzo a toujours un plan. Moi aussi : ton budget !",
  "Templeton déniche toujours à manger. Moi, tes bonnes affaires !",
  "Les rats de NIMH sont malins. Moi, je suis malin avec tes chiffres !",
  "Pizza Rat a traîné sa part en haut des marches. Courage, toi aussi !",
  "Les rats rient quand on les chatouille. Moi, quand tu t'organises !",
  "Un rat n'oublie pas un chemin. Moi, aucune de tes opérations !",
  "Le chat guette, mais toi, tu peux tout prévoir. Je t'aide !",
  "Je trouve toujours la petite issue. Toi, la bonne solution !",
  "Je repère le piège de loin. Et les mauvaises surprises aussi !",
  "Le chat dort ? Profite-en pour faire le point sur tes comptes !",
  "Un conseil d'ami : faire ses comptes, ça fait du bien !",
  "Bravo d'ouvrir l'appli : un rat averti en vaut deux !",
  "Un coup d'œil de temps en temps, et plus de mauvaise surprise !",
  "Chiffrées de bout en bout, tes données restent secrètes. Un rat sait se taire !",
  "Ensemble, on voit clair dans tes comptes. Allez, c'est parti !",
  "Un rat d'or, ça se mérite. Tu es sur la bonne voie !",
  "Pas de panique : avec moi, tout est sous contrôle !",
  "Un peu d'ordre aujourd'hui, beaucoup de sérénité demain !",
  "Bonne journée de la part de ton rat préféré, Rat d'Or !",
  "Croûtard se cachait chez les Weasley. Moi, je ne cache rien !",
  "Queudver a trahi. Moi, je reste fidèle à tes comptes !",
  "Je jure solennellement de t'aider à bien tenir tes comptes !",
  "Le Vif d'or vaut 150 points. Moi, je vaux de l'or !",
  "Comme Fievel, j'ai quitté mon trou pour tenter ma chance !",
  "Bernard et Bianca sauvent des orphelins. Moi, ton budget !",
  "Gus et Jaq cousent une robe. Moi, je couds tes comptes !",
  "Tout le monde peut cuisiner. Et tout le monde peut gérer son budget !",
  "Et ce soir, Cerveau ? Comme chaque soir : les comptes !",
  "Joueur de flûte, pas la peine : je suis déjà là !",
  "Une souris verte, moi ? Non : un rat d'or !",
  "Au clair de la lune, mon ami, je compte tes dépenses !",
  "Promenons-nous dans tes comptes, tant que le chat n'y est pas !",
  "Hakuna matata : avec moi, ton budget est carré !",
  "Roquefort adore le fromage. Moi, les budgets bien tenus !",
  "Minnie a son nœud rose. Moi, mon nœud papillon !",
  "Que le budget soit avec toi !",
  "La vie est comme une boîte de chocolats. Ton budget, sans surprise !",
  "Jacquouille voulait retrouver sa fortune. Toi, suis la tienne !",
  "Obélix a sa potion magique. Ta potion, c'est ton budget !",
  "Quand c'est fini, ça recommence : chaque mois, un nouveau départ !",
  "Ra traversait le ciel chaque jour. Moi, je traverse ton mois avec toi !",
  "Rat d'Or, comme Ra : un rayon de soleil sur tes comptes !",
  "Ra se lève chaque matin. Et toi, un coup d'œil à tes comptes ?"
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
  "Avec tes récurrentes, tu vois le mois à venir comme dans une boule de cristal !",
  "Certains abonnements dorment au fond du trou. Vérifie les tiens !",
  "Cherche une dépense en tapant un mot : je la retrouve en un clin d'œil !",
  "Dépense du jour ? Une ligne, deux secondes, et je m'en occupe !",
  "Conseil d'ami : repère toi-même les dépenses de trop !",
  "Reste dans ton budget, je reste dans mon trou : tout le monde est content !",
  "Je ne touche jamais à l'appât. Résiste aux achats impulsifs !",
  "Plus tu notes, plus mon flair s'aiguise !",
  "Un budget qui tient, c'est la fin des fins de mois qui piquent !",
  "Ton budget courses est-il encore au vert ? Jette-y un œil !",
  "Une dépense partagée ? Mets-la sur le compte commun !",
  "Un virement vers l'épargne se note aussi. Je fais le tri !",
  "Les petites dépenses font les gros totaux. Repère-les toutes !",
  "Pas de stress : même un rat se trompe. Tu peux modifier une opération !",
  "Le chat guette tes frais. Note-les, et tu gardes la main !",
  "Chaque euro a sa place. Je m'occupe de lui trouver son trou !",
  "Une récurrente de plus et ton mois est plus prévisible !",
  "Ton mois, en clair : ce qui sort, ce qui rentre, ce qui reste !",
  "Les rats comptent tout. C'est notre côté chef comptable !",
  "Une dépense oubliée, c'est une surprise de plus. Note-la !",
  "Ouf, tu vois enfin où file ton argent !",
  "Gallions, mornilles, noises : chez moi, tout se compte en euros !",
  "Hermione planifie tout. Moi, ton budget !",
  "Pas besoin de Felix Felicis : un bon budget suffit !",
  "Pas de Polynectar : aucune dépense ne se déguise quand tu la notes !",
  "Ma Pensine, c'est ton historique : tous tes souvenirs de dépenses !",
  "Jerry déjoue toujours Tom. Moi, les dépenses de trop !",
  "Basil mène l'enquête. Mène la tienne : où va ton argent ?",
  "Dormez-vous ? Fais tes comptes, tu dormiras mieux !",
  "Le Loup de Wall Street dépensait sans compter. Toi, compte !",
  "« Vends-moi ce stylo » ? Non : note-le dans tes dépenses !",
  "Quand c'est fini, ça recommence : c'est le mois suivant !",
  "Il va falloir un plus gros budget courses ? Regarde où ça passe !",
  "Mission impossible ? Rester dans ton budget est tout à fait possible !",
  "Les Égyptiens notaient tout sur papyrus. Toi, note tes dépenses ici !",
  "Les scribes de l'Égypte ancienne comptaient tout. Moi, je t'aide à compter !"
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
  "Un rat prudent amasse. Un rat malin amasse tôt !",
  "Accio économies !",
  "Stuart Little est petit mais déterminé. Comme tes petites économies !",
  "Despereaux était petit mais courageux. Comme ton épargne !",
  "Il pleut, il pleut, bergère : j'ai mis ton épargne à l'abri !",
  "Pas besoin d'un braquage à la Ocean's Eleven : une réserve suffit !",
  "Comme Rocky, un peu chaque jour, et tu montes les marches !",
  "Mon précieux… c'est ton épargne. Prends-en soin !",
  "Pour les Égyptiens, l'or brillait comme le soleil. Fais briller ton épargne !",
  "Une pyramide se bâtit pierre par pierre. Ton épargne aussi !"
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
  "Les devises m'embrouillaient. Je convertis maintenant en deux secondes !",
  "Partager les frais sans se disputer ? Mon outil préféré !",
  "Mon marteau, mes outils, mes calculs : tout est là pour toi !",
  "Un outil de plus dans la caisse, et un souci de moins !",
  "Petit tour dans mes outils ? Tu y trouveras peut-être ta solution !",
  "Mon simulateur de crédit, c'est un Retourneur de Temps !",
  "Poudlard a ses cours. Moi, j'ai ma caisse à outils !",
  "Mon simulateur d'épargne, c'est ma DeLorean : direction ton futur !",
  "Ce message ne s'autodétruira pas : mes outils sont toujours là !",
  "Les Visiteurs ont traversé le temps. Mon simulateur te montre demain !",
  "Un voyage ? Le convertisseur de devises, c'est mon passeport !",
  "Un calcul de crédit, et même un loup de Wall Street réfléchirait !",
  "Les Égyptiens prévoyaient les crues du Nil. Toi, simule ton avenir !",
  "Bâtir une pyramide demande des calculs. Mes outils t'aident aux tiens !"
 ]
};
  var E={
 "nouvelan": {
  "dashboard": [
   "Bonne année ! Cette année, on fait les comptes ensemble ?",
   "Nouvelle année, nouveau départ pour tes comptes !",
   "Bonne année ! Je te souhaite des comptes clairs et un budget serein !"
  ],
  "transactions": [
   "Bonne année ! Une résolution : noter tes dépenses chaque semaine ?",
   "Nouvelle année : le bon moment pour fixer tes budgets !",
   "Un nouveau mois commence : repars sur de bonnes bases !"
  ],
  "savings": [
   "Bonne année ! Et si ton projet d'épargne était ta résolution ?",
   "Une bonne résolution : mettre un peu de côté chaque mois !"
  ],
  "tools": [
   "Bonne année ! Un simulateur pour préparer tes projets ?",
   "Nouvelle année : simule ton épargne des douze prochains mois !"
  ]
 },
 "stvalentin": {
  "dashboard": [
   "Joyeuse Saint-Valentin ! Je t'aime bien, toi et ton budget !",
   "Amoureux ou non, prends soin de tes comptes aujourd'hui !",
   "Un petit mot doux de ton rat préféré : tu gères bien !"
  ],
  "transactions": [
   "Saint-Valentin : un joli geste, oui, mais dans ton budget !",
   "Un dîner à deux ? Note-le, sans culpabiliser !",
   "Un cadeau, c'est une attention. Le budget, c'est une autre !"
  ],
  "savings": [
   "Le plus bel élan : épargner à deux pour un projet commun !",
   "Saint-Valentin : offre-toi un peu d'épargne !"
  ],
  "tools": [
   "Un projet à deux ? Le partage de dépenses évite les disputes !",
   "Saint-Valentin : simule ton projet à deux !"
  ]
 },
 "paques": {
  "dashboard": [
   "Joyeuses Pâques ! Je pars à la chasse aux œufs… de bonnes habitudes !",
   "Bon week-end de Pâques ! Du chocolat, et des comptes à jour !",
   "Un week-end de printemps : respire, tes comptes sont à jour !"
  ],
  "transactions": [
   "Chasse aux œufs : et si tu chassais les dépenses oubliées ?",
   "Week-end de Pâques : note tes repas et tes sorties !",
   "Chocolats, repas de famille : note-les sans stress !"
  ],
  "savings": [
   "Chaque œuf trouvé, un peu d'épargne ! Joyeuses Pâques !",
   "Pas tous les œufs dans le même panier : vieux proverbe, bon conseil !"
  ],
  "tools": [
   "Un week-end en famille ? L'outil voyage t'aide à budgéter !",
   "Pâques : un coup de convertisseur pour tes voyages !"
  ]
 },
 "avril": {
  "dashboard": [
   "Poisson d'avril ! Mais je ne plaisante jamais avec tes comptes !",
   "Poisson d'avril : le rat qui rit, c'est moi !",
   "Poisson d'avril ! Mon conseil, lui, est sérieux : fais tes comptes !"
  ],
  "transactions": [
   "Poisson d'avril ! Ta dépense oubliée, elle, n'est pas une blague !",
   "Aujourd'hui, pas de blague : note tes dépenses !",
   "Même un jour de blague, un budget reste un budget !"
  ],
  "savings": [
   "Poisson d'avril ? Non : ton épargne est bien réelle !",
   "Pas de blague : chaque euro épargné compte !"
  ],
  "tools": [
   "Poisson d'avril ! Mais mes calculs, eux, sont sérieux !",
   "Pas de blague : simule en toute confiance !"
  ]
 },
 "musique": {
  "dashboard": [
   "Fête de la musique ! Mon rythme : un budget en cadence !",
   "Bonne fête de la musique ! Gardons la mesure de tes comptes !",
   "Fête de la musique : que la soirée soit belle et le budget léger !"
  ],
  "transactions": [
   "Fête de la musique : concerts gratuits, budget sorties ménagé !",
   "Ce soir on danse : note tes sorties, sans fausse note !",
   "Le plaisir, ça se prévoit : garde une petite enveloppe sorties !"
  ],
  "savings": [
   "Épargner régulièrement, c'est garder le tempo !",
   "Un petit refrain pour l'épargne : chaque mois, un peu !"
  ],
  "tools": [
   "Un budget festival ? Mes outils gardent la mesure !",
   "Fête de la musique : simule ton budget sorties !"
  ]
 },
 "juillet": {
  "dashboard": [
   "Bonne fête nationale ! Que ce jour soit joyeux !",
   "Feux d'artifice ce soir ? Pour tes comptes, le calme est de mise !",
   "Bon jour férié ! Profite, et reviens faire le point plus tard !"
  ],
  "transactions": [
   "Pique-nique, sorties : note les dépenses de ce jour férié !",
   "Jour férié : le budget aussi peut souffler !",
   "Un jour de fête, une petite enveloppe sorties, et c'est parfait !"
  ],
  "savings": [
   "Jour férié, une pensée pour ton projet d'épargne !",
   "Jour de fête : un petit virement vers ton projet ?"
  ],
  "tools": [
   "Jour férié : prends le temps d'une simulation !",
   "Un voyage cet été ? Le convertisseur de devises m'accompagne !"
  ]
 },
 "halloween": {
  "dashboard": [
   "Joyeux Halloween ! Seule peur autorisée : celle des frais cachés !",
   "Bouh ! Ne crains rien : tes comptes sont à ta portée !",
   "Bonbons pour les enfants, budget pour les parents : tout est prévu !"
  ],
  "transactions": [
   "Halloween : bonbons et déguisements, ça se note aussi !",
   "Fais peur aux dépenses de trop : fixe un budget !",
   "Même un jour de frissons, un budget rassure !"
  ],
  "savings": [
   "Le plus effrayant, c'est de n'avoir rien de côté. Commence !",
   "Un petit magot, ce n'est pas effrayant : c'est rassurant !"
  ],
  "tools": [
   "Un simulateur de crédit, c'est moins effrayant qu'on croit !",
   "Pas de peur : mes outils éclairent tes calculs !"
  ]
 },
 "blackfriday": {
  "dashboard": [
   "Black Friday : un rat malin réfléchit avant d'acheter !",
   "Promos partout ! Garde la tête froide, je t'aide !",
   "Une promo n'est une affaire que si elle était prévue !"
  ],
  "transactions": [
   "Une promo n'est une économie que si tu avais besoin de l'achat !",
   "Avant de cliquer sur « acheter », vérifie ton budget !",
   "Le vrai prix, c'est ce qui sort de ton compte !"
  ],
  "savings": [
   "La meilleure promo, c'est l'épargne que tu gardes !",
   "Résiste aux promos : ton projet d'épargne te dira merci !"
  ],
  "tools": [
   "Black Friday : simule avant de t'engager !",
   "Un achat à crédit ? Simule d'abord !"
  ]
 },
 "fetes": {
  "dashboard": [
   "Joyeuses fêtes ! Que tes comptes soient aussi doux que les chocolats !",
   "Bonnes fêtes de fin d'année de la part de Rat d'Or !",
   "Bonnes fêtes ! Profite de tes proches, tes comptes sont à jour !"
  ],
  "transactions": [
   "Cadeaux, repas de fête : note tout, ton janvier te dira merci !",
   "Les fêtes, c'est généreux. Reste dans ton budget cadeaux !",
   "Les fêtes sont généreuses : un budget cadeaux garde la sérénité !"
  ],
  "savings": [
   "Le plus beau cadeau : une épargne qui grossit !",
   "Offre-toi un cadeau pour demain : un virement vers l'épargne !"
  ],
  "tools": [
   "Un voyage pour les fêtes ? Le convertisseur de devises t'aide !",
   "Des cadeaux à plusieurs ? Le partage de dépenses règle tout !"
  ]
 },
 "rentree": {
  "dashboard": [
   "C'est la rentrée ! Bonne reprise, on remet les comptes à jour ?",
   "Rentrée : nouvelle énergie, nouveaux budgets !",
   "Nouvelle rentrée, nouvelles bonnes habitudes : on y va ?"
  ],
  "transactions": [
   "Rentrée : fournitures, assurances, abonnements… note tout !",
   "Après l'été, refais le point sur tes abonnements !",
   "La rentrée coûte : prévois ton budget fournitures et abonnements !"
  ],
  "savings": [
   "Rentrée : et si ton projet d'épargne reprenait du service ?",
   "Un petit virement de rentrée vers ton épargne ?"
  ],
  "tools": [
   "Rentrée : un simulateur pour planifier l'année !",
   "Reprise : un outil, un calcul, et tout est clair !"
  ]
 },
 "ete": {
  "dashboard": [
   "Bonnes vacances ! Un budget bien préparé, et l'été est serein.",
   "Profite de l'été : un petit budget vacances, et tout roule !",
   "Soleil et sérénité : voilà mon programme de l'été !",
   "Ra est au zénith : profite du soleil de l'été !",
   "Soleil de Ra, soleil d'été : budget prêt, vacances sereines !"
  ],
  "transactions": [
   "Vacances : note tes dépenses au fil de l'eau, zéro surprise au retour !",
   "Glaces, restos, terrasses : un petit budget loisirs te protège !",
   "Une enveloppe vacances, et tu profites l'esprit tranquille !"
  ],
  "savings": [
   "Un peu d'épargne cet été, c'est une rentrée plus tranquille !",
   "Les vacances, c'est bien. Un coussin pour la rentrée, c'est mieux !"
  ],
  "tools": [
   "Vacances à l'étranger ? Le convertisseur de devises est ton ami !",
   "Un voyage cet été ? L'outil voyage prépare ton budget !"
  ]
 },
 "fin": {
  "dashboard": [
   "Les fêtes approchent : préparons-les sereinement !",
   "La fin d'année file : on fait le point sur tes comptes ?",
   "Bientôt la nouvelle année : un petit bilan de tes comptes ?"
  ],
  "transactions": [
   "Cadeaux, repas, sorties : prévois ton budget de fêtes !",
   "Les fêtes coûtent : fixe un budget cadeaux avant d'acheter !",
   "Note tes achats de cadeaux au fur et à mesure !"
  ],
  "savings": [
   "Un petit virement avant les fêtes : ton futur te dira merci !",
   "Fin d'année : fais le point sur tes projets d'épargne !"
  ],
  "tools": [
   "Un voyage en fin d'année ? Prépare ton budget avec mes outils !",
   "Des cadeaux à plusieurs ? Le partage de dépenses est là !"
  ]
 },
 "soldes": {
  "dashboard": [
   "C'est les soldes ! Un rat malin fait une liste avant d'y aller !",
   "Soldes : les bonnes affaires, oui. Les achats inutiles, non !",
   "Soldes en vue : prépare ton budget avant d'y aller !"
  ],
  "transactions": [
   "Soldes : fixe-toi un plafond et note tes achats !",
   "Une affaire n'en est une que si tu en avais besoin !",
   "Après les soldes, vérifie que ton budget a tenu !"
  ],
  "savings": [
   "Soldes : la meilleure affaire, c'est de garder un peu pour ton épargne !",
   "Un virement avant les soldes, et tu dépenses l'esprit tranquille !"
  ],
  "tools": [
   "Un gros achat pendant les soldes ? Simule d'abord ton budget !",
   "Soldes : calcule avant de craquer !"
  ]
 },
 "m_matin": {
  "dashboard": [
   "Bonjour ! Un café et un coup d'œil à tes comptes ?",
   "Belle journée à toi ! On démarre par un petit point ?"
  ],
  "transactions": [
   "Bonjour ! Une dépense hier ? Note-la tant que tu t'en souviens !",
   "Le matin, c'est idéal pour noter les dépenses de la veille !"
  ],
  "savings": [
   "Bonjour ! Un petit pas vers ton projet d'épargne aujourd'hui ?",
   "Un bon réveil : une barre d'épargne qui avance !"
  ],
  "tools": [
   "Bonjour ! Un calcul en tête ? Mes outils sont prêts !",
   "Journée neuve, calculs neufs : essaie un simulateur !"
  ]
 },
 "m_soir": {
  "dashboard": [
   "Bonsoir ! Une minute pour tes comptes avant de te détendre ?",
   "Bonne soirée ! Un petit point rapide et tu es tranquille !"
  ],
  "transactions": [
   "Bonsoir ! As-tu noté tes dépenses du jour ?",
   "Le soir, c'est le bon moment pour faire le bilan de la journée !"
  ],
  "savings": [
   "Bonsoir ! Et si tu mettais un peu de côté avant de te détendre ?",
   "Une soirée sereine : ton épargne avance doucement !"
  ],
  "tools": [
   "Bonsoir ! Un voyage en tête ? Prépare-le avec mes outils !",
   "Un soir calme, c'est parfait pour simuler un projet !"
  ]
 },
 "m_nuit": {
  "dashboard": [
   "Il se fait tard : tes comptes attendront demain, bonne nuit !",
   "Les rats sont des oiseaux de nuit, mais toi, repose-toi !"
  ],
  "transactions": [
   "Il est tard : note ta dernière dépense et va dormir !",
   "Une dernière opération, puis au lit !"
  ],
  "savings": [
   "Dors bien : ton épargne travaille pendant ton sommeil !",
   "Bonne nuit ! Ton projet d'épargne t'attend demain !"
  ],
  "tools": [
   "Il est tard : le simulateur sera encore là demain !",
   "Bonne nuit ! Les calculs peuvent attendre !"
  ]
 },
 "m_lundi": {
  "dashboard": [
   "C'est lundi ! Une nouvelle semaine, de nouveaux bons réflexes !",
   "Bon début de semaine ! On remet les comptes à jour ?"
  ],
  "transactions": [
   "Lundi : note les dépenses du week-end !",
   "Nouvelle semaine : un œil sur tes budgets pour bien démarrer !"
  ],
  "savings": [
   "Lundi : et si tu programmais ton épargne de la semaine ?",
   "Nouvelle semaine, nouveau petit pas vers ton projet !"
  ],
  "tools": [
   "Lundi : un outil pour planifier ta semaine ?",
   "Nouvelle semaine : simule un projet pour te motiver !"
  ]
 },
 "m_vendredi": {
  "dashboard": [
   "C'est vendredi ! Un petit point sur tes comptes avant le week-end ?",
   "Bientôt le week-end ! Tes comptes sont à jour ?"
  ],
  "transactions": [
   "Vendredi : note tes dépenses de la semaine avant le week-end !",
   "Un week-end prévu ? Fixe-lui une petite enveloppe !"
  ],
  "savings": [
   "Vendredi : un petit virement vers ton épargne avant de souffler ?",
   "Fin de semaine : ton épargne mérite un coup de pouce !"
  ],
  "tools": [
   "Un week-end en vue ? Calcule ton budget avec mes outils !",
   "Vendredi : l'outil voyage prépare ton escapade !"
  ]
 },
 "m_weekend": {
  "dashboard": [
   "Bon week-end ! Prends du bon temps, tes comptes sont en forme !",
   "Week-end : profite, et reviens quand tu veux !"
  ],
  "transactions": [
   "Sorties du week-end ? Note-les en quelques secondes !",
   "Week-end : une enveloppe loisirs, et zéro stress !"
  ],
  "savings": [
   "Week-end : un moment calme pour regarder tes projets d'épargne !",
   "Un dimanche tranquille, c'est parfait pour épargner un peu !"
  ],
  "tools": [
   "Week-end : le moment idéal pour essayer un simulateur !",
   "Un projet pour le week-end ? Mes outils t'aident !"
  ]
 },
 "m_debutmois": {
  "dashboard": [
   "Un nouveau mois commence : repars du bon pied !",
   "C'est le début du mois : fixe le cap !"
  ],
  "transactions": [
   "Début de mois : jette un œil à tes budgets !",
   "Un nouveau mois, un budget tout frais !"
  ],
  "savings": [
   "Début de mois : et si tu épargnais en premier ?",
   "Nouveau mois : un petit virement vers ton projet ?"
  ],
  "tools": [
   "Nouveau mois : simule ton épargne des prochains mois !",
   "Début de mois : prépare tes projets avec mes outils !"
  ]
 },
 "m_finmois": {
  "dashboard": [
   "Fin de mois : fais le point, tu gardes la main !",
   "Le mois touche à sa fin : un bilan rapide ?"
  ],
  "transactions": [
   "Fin de mois : vérifie tes budgets avant de tourner la page !",
   "Il reste quelques jours : où en sont tes budgets ?"
  ],
  "savings": [
   "Fin de mois : un petit virement avant de tourner la page ?",
   "Chaque fin de mois est une occasion d'épargner un peu !"
  ],
  "tools": [
   "Fin de mois : un outil pour vérifier ton prochain gros achat !",
   "Un calcul avant le mois prochain ? Mes outils t'attendent !"
  ]
 },
 "rat": {
  "dashboard": [
   "4 avril : Journée mondiale du rat ! C'est un peu ma fête !",
   "Aujourd'hui, c'est la fête des rats ! Merci de m'avoir ouvert !"
  ],
  "transactions": [
   "Journée mondiale du rat : offre un cadeau à ton budget, note tout !",
   "Fête des rats : un rat malin note ses dépenses !"
  ],
  "savings": [
   "Journée mondiale du rat : un rat malin épargne !",
   "Fête des rats : un petit virement vers ton épargne ?"
  ],
  "tools": [
   "Journée mondiale du rat : mes outils sont ma fierté !",
   "Fête des rats : un rat malin simule avant d'agir !"
  ]
 },
 "epargne": {
  "dashboard": [
   "Journée mondiale de l'épargne : un petit pas aujourd'hui ?",
   "31 octobre : c'est aussi la fête de l'épargne !"
  ],
  "transactions": [
   "Journée mondiale de l'épargne : un budget, c'est déjà épargner !",
   "31 octobre : note tes dépenses, c'est le premier pas pour épargner !"
  ],
  "savings": [
   "Journée mondiale de l'épargne ! C'est ta fête, rat prévoyant !",
   "Aujourd'hui, chaque euro épargné compte double dans mon cœur !"
  ],
  "tools": [
   "Journée mondiale de l'épargne : essaie le simulateur d'épargne !",
   "31 octobre : simule ton épargne de demain !"
  ]
 }
};
  var el=document.getElementById("ratsay"),mas=document.getElementById("mascot");if(!el||!mas)return;
  /* Périodes de fêtes (laïques) : en dehors, on ne voit jamais de phrase de saison. */
  function easter(y){var a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=(h+l-7*m+114)%31+1;return new Date(y,mo-1,da)}
  function season(){
    var n=new Date(),y=n.getFullYear(),m=n.getMonth()+1,d=n.getDate(),day=new Date(y,m-1,d).getTime(),D=86400000;
    if((m===12&&d>=31)||(m===1&&d<=2))return "nouvelan";
    if(m===2&&d>=13&&d<=14)return "stvalentin";
    var p=easter(y).getTime();if(day>=p-D&&day<=p+D)return "paques";
    if(m===4&&d===1)return "avril";
    if(m===6&&d===21)return "musique";
    if(m===7&&(d===13||d===14))return "juillet";
    if(m===9&&d<=15)return "rentree";
    if(m===10&&d===31&&Math.random()<.5)return "epargne";
    if(m===10&&d>=30)return "halloween";
    if(m===11){var f=new Date(y,10,1),t4=1+((4-f.getDay()+7)%7)+21;if(d>=t4&&d<=t4+4)return "blackfriday"}
    if(m===4&&d===4)return "rat";
    if(m===12&&d>=23&&d<=26)return "fetes";
    var w=function(y,mo,nth){var f=new Date(y,mo,1).getDay();return 1+((3-f+7)%7)+7*(nth-1)};   /* n-ième mercredi */
    var sw=w(y,0,2);
    var s0=new Date(y,0,sw).getTime();if(day>=s0&&day<s0+28*D)return "soldes";
    var lw=new Date(y,5,30);lw=30-((lw.getDay()-3+7)%7);var u0=new Date(y,5,lw).getTime();if(day>=u0&&day<u0+28*D)return "soldes";
    if(m===7||m===8)return "ete";
    if(m===12&&d>=15||(m===1&&d<=6))return "fin";
    return "";
  }
  /* Hors fêtes : un moment de la vie courante (heure, jour de semaine, début/fin de mois), une fois sur trois. */
  function moment(){
    var n=new Date(),h=n.getHours(),w=n.getDay(),d=n.getDate(),l=new Date(n.getFullYear(),n.getMonth()+1,0).getDate(),c=[];
    if(d<=3)c.push("m_debutmois"); if(d>=l-2)c.push("m_finmois");
    if(w===1&&h<14)c.push("m_lundi"); if(w===5&&h>=12)c.push("m_vendredi"); if(w===0||w===6)c.push("m_weekend");
    if(h>=5&&h<11)c.push("m_matin"); else if(h>=18&&h<22)c.push("m_soir"); else if(h>=22||h<5)c.push("m_nuit");
    return c.length&&Math.random()<.34?c[Math.floor(Math.random()*c.length)]:"";
  }
  function rnd(n){try{var u=new Uint32Array(1);crypto.getRandomValues(u);return u[0]%n}catch(e){return Math.floor(Math.random()*n)}}
  var SEA="";
  function theme(){try{SEA=season()||moment()}catch(e){SEA=""}}
  /* Paquet mélangé par thème et par onglet, gardé d'une ouverture à l'autre : on pioche dedans jusqu'à l'épuiser, puis on remélange. */
  function draw(k){
    var a=(SEA&&E[SEA]&&E[SEA][k])||P[k];if(!a||!a.length)return -1;
    var key="rat-bag-"+(SEA||"")+k,st=null;
    try{st=JSON.parse(localStorage.getItem(key)||"null")}catch(e){}
    if(!st||!Array.isArray(st.b)||st.n!==a.length)st={n:a.length,b:[],l:-1};
    st.b=st.b.filter(function(i){return i>=0&&i<a.length});
    if(!st.b.length){
      for(var i=0;i<a.length;i++)st.b.push(i);
      for(var j=st.b.length-1;j>0;j--){var r=rnd(j+1),t=st.b[j];st.b[j]=st.b[r];st.b[r]=t}
      if(st.b.length>1&&st.b[st.b.length-1]===st.l){var x=rnd(st.b.length-1),t2=st.b[x];st.b[x]=st.b[st.b.length-1];st.b[st.b.length-1]=t2}
    }
    var i2=st.b.pop();st.l=i2;
    try{localStorage.setItem(key,JSON.stringify(st))}catch(e){}
    return i2;
  }
  var cur="";
  function show(force){
    var on=mas.querySelector(".m.on"),k=on?on.dataset.m:"";
    if(!k){cur="";el.textContent="";return}
    if(k===cur&&!force)return;
    cur=k;var a=(SEA&&E[SEA]&&E[SEA][k])||P[k],i=draw(k);
    el.textContent=(a&&i>=0)?a[i].replace(/ ([!?:;»])/g,"\u00a0$1"):"";
  }
  theme();show(true);
  new MutationObserver(function(){show(false)}).observe(mas,{attributes:true,attributeFilter:["class"],subtree:true});
  /* Retour dans l'appli (elle reste souvent ouverte en arrière-plan) : nouveau thème du moment et nouvelle phrase. */
  document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible"){theme();show(true)}});
})();
