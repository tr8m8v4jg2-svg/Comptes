/* Contenus longs (Tutoriel, À propos) par langue. Les autres textes de l'appli sont traduits dans i18n.js. */
// Vidéos VALIDÉES PAR JORIS (une par une) : nom du fichier → durée en secondes. Une vidéo absente d'ici n'apparaît nulle part dans l'appli.
window.RAT_VIDEOS = {
  "promo-11": 39.2, "presentation-13": 75.5,
  "premiers-pas-11": 32, "comptes-13": 33.1, "operations-11": 26.9, "virements-11": 26.1, "recurrentes-11": 24.7, "budgets-11": 38.8,
  "suivi-13": 27.9, "import-export-11": 34.6, "synchronisation-11": 40.9, "securite-11": 22.8, "partage-11": 28.3, "preferences-11": 43.4, "outils-11": 24.2, "partage-depenses-11": 46, "installer-11": 20.7, "questions-11": 30.6,
};
window.RAT_PROMO = "promo-11"; window.RAT_TOUR = "presentation-13";   // vidéo envoyée avec le lien ; tour de l'appli (première ouverture, haut du Tutoriel)
window.RAT_CONTENT = window.RAT_CONTENT || {};
window.RAT_CONTENT.fr = {
  about: {
    intro: "Rat d'Or est votre carnet de comptes personnel. Il est né d'une idée simple : suivre son argent en un coup d'œil, sans publicité, sans revendre ses données et sans dépendre d'une banque. Vous gardez la main sur tout.",
    why: [
      ["Simple", "Comptes, opérations, budgets, récurrents, épargne : l'essentiel, présenté clairement, pensé pour le téléphone et la tablette. En français et en euros."],
      ["Privé", "Vos chiffres vous appartiennent. Aucune publicité, aucun pistage, aucune revente."],
      ["Partout", "Même compte sur votre téléphone et votre tablette. L'appli fonctionne aussi sans connexion internet."],
      ["Toujours à jour", "L'appli se met à jour automatiquement, et une ligne dans vos notifications vous explique chaque changement."]
    ],
    secTitle: "Une sécurité de niveau bancaire",
    sec: [
      ["🔐 Chiffrement de bout en bout", "Avant de quitter votre appareil, chaque donnée est chiffrée (AES-256, le standard utilisé par les banques). La clé de chiffrement est créée sur votre appareil. Le serveur ne reçoit que des données illisibles : ni nous, ni l'hébergeur ne pouvons lire vos comptes."],
      ["🔑 Une clé que vous seul détenez", "La clé est protégée par votre mot de passe (renforcé par 250 000 calculs, ce qui rend les attaques par essais extrêmement lentes) et par un code de récupération personnel, affiché une seule fois à la création du compte."],
      ["👤 Un espace par personne", "Chaque utilisateur a son propre espace, fermé par des règles serveur : personne ne peut ouvrir l'espace d'un autre. L'adresse e-mail est vérifiée à la création du compte."],
      ["🔒 Verrouillage de l'appli", "Visage, empreinte, code de l'appareil ou code propre à l'appli : demandé à l'ouverture de l'appli (quand elle était fermée) ; en y revenant depuis une autre appli, rien à refaire."],
      ["📵 Aucun pistage", "Pas de publicité, pas de revente de données. Vos données restent d'abord sur votre appareil et fonctionnent sans connexion."],
      ["💬 Notifications", "L'appli vous les propose à la première ouverture ; rien n'est envoyé sans votre accord. Si vous les activez, le serveur garde l'adresse d'envoi de votre appareil, votre fuseau horaire, vos choix, le jour de votre dernière saisie (pour ne pas vous rappeler de noter ce qui l'est déjà) et, pour le rappel des dépenses récurrentes, les jours où il y en a une dans les 3 prochains mois (ni nom, ni montant) et, pour les budgets à ajuster, seulement le jour où vous prévenir. Tout est effacé quand vous les désactivez. Les messages passent par le service de notifications de votre appareil et ne contiennent ni montant, ni nom de compte."],
      ["🗑️ Durée de conservation", "Vos données en ligne sont gardées tant que vous utilisez votre compte. Après 6 mois sans connexion, le compte et ses données sont supprimés du serveur, définitivement. Vous recevez avant cela quatre e-mails, un par semaine : ouvrir l'appli et vous connecter suffit à tout garder. Pour cela, nous utilisons uniquement votre adresse e-mail et la date de votre dernière activité. Vous pouvez aussi supprimer votre compte vous-même, à tout moment, dans Réglages › Mon compte."],
      ["💾 Vos sauvegardes, vos règles", "L'appli garde sur votre appareil une copie de chacun de vos 7 derniers jours d'utilisation. Vous pouvez aussi enregistrer un fichier de sauvegarde : il est chiffré, et s'ouvre avec votre mot de passe ou votre code de récupération. L'export CSV, fait pour les tableurs, n'est pas chiffré."]
    ],
    secNote: "Important : comme personne d'autre que vous ne peut lire vos données, personne ne peut les récupérer à votre place. Gardez votre code de récupération en lieu sûr : sans lui et sans votre mot de passe, les données en ligne sont perdues.",
    host: "Hébergement : Google Firebase (Europe). Chiffrement : Web Crypto (AES-GCM, PBKDF2). Vidéos : voix de synthèse.",
    ver: "Version"
  },
  tuto: [
    { i: "🚀", v: "premiers-pas-11", t: "Premiers pas", p: [
      "<b>1.</b> Créez votre compte : touchez « Créer un compte », saisissez votre e-mail et votre mot de passe (deux fois), puis validez votre adresse en touchant le lien reçu par e-mail.",
      "<b>2.</b> Notez votre <b>code de récupération</b> affiché ensuite : il vous sauvera si vous oubliez votre mot de passe.",
      "<b>Un rappel le soir ?</b> L'appli vous propose de vous rappeler vers 19 h de noter vos dépenses : touchez <b>« Activer »</b>, puis acceptez la demande de votre appareil. Vous pouvez changer d'avis dans Réglages › Notifications.",
      "<b>3.</b> Sur l'accueil, touchez « + Ajouter un compte » pour créer votre premier compte (courant, épargne…) : donnez-lui un nom et indiquez son <b>solde actuel</b> comme solde initial.",
      "<b>4.</b> <b>Fixez vos budgets d'abord</b> : dans Opérations › Budgets, créez un plafond par catégorie (courses, loisirs…) pour chaque compte. Ainsi, chaque opération pourra être associée à son budget.",
      "<b>5.</b> Ajoutez ensuite vos opérations et vos récurrentes avec le bouton rond <b>+</b> : <b>choisissez à chaque fois leur budget</b>. <b>Inutile de ressaisir l'historique</b> des mois passés, le solde initial suffit.",
      "<b>Le guide « Prise en main »</b> en haut de l'accueil vous accompagne pas à pas. Il est facultatif : touchez <b>« Ignorer le guide »</b> pour le masquer pour de bon, ou <b>« Passer cette étape »</b> pour sauter une étape. Ce tutoriel reste toujours disponible dans Réglages › Aide › Tutoriel.",
      "<b>Astuce :</b> installez l'appli sur l'écran d'accueil (voir « Installer l'appli » plus bas) et ouvrez-la toujours depuis son icône."] },
    { i: "🏦", v: "comptes-13", t: "Les comptes", p: [
      "Touchez <b>« + Ajouter un compte »</b> : donnez un nom, choisissez le type (compte courant, argent liquide, épargne, carte, investissement) et le solde initial.",
      "Les comptes <b>épargne</b> ont leur propre onglet, <b>Épargne</b> : solde, <b>projets d'épargne</b> (un objectif avec un montant et une date), <b>intérêts</b> (indiquez le <b>taux annuel</b> : l'appli estime les intérêts jusqu'au 31 décembre), virement vers l'épargne et dernières opérations.",
      "Sous le solde de chaque compte, un petit <b>« Solde à venir »</b> montre où il sera une fois passées les opérations prévues (récurrents des prochains jours). Il apparaît aussi, en plus petit, sur la carte du compte.",
      "<b>Toucher une carte de compte</b> l'ouvre : son détail, ses budgets en cours et ses graphiques. Touchez à nouveau pour revenir à la vue globale.",
      "<b>Choisir les lignes du détail</b> : au départ, vous voyez le reste à dépenser, la somme à dépenser par jour, la prochaine dépense prévue et le solde prévu en fin de période. Faites un <b>appui prolongé</b> sur le détail pour en ajouter ou en retirer : entrées d'argent, déjà payé, solde le plus bas prévu… <b>« Épargne possible »</b> estime ce que vous pouvez mettre de côté sans manquer d'argent avant votre prochain revenu. <b>Chaque compte a son propre choix.</b> Il se trouve aussi dans Réglages › Affichage &amp; période › Détail des comptes.",
      "<b>La barre sous « Dépenses prévues »</b> montre en plein ce qui est déjà payé, et en <b>hachuré</b> ce qui arrive. Cochez « Dépenses prévues » pour la voir, puis choisissez juste dessous ce qui est hachuré : <b>les 4 prochains jours</b> ou <b>toute la période</b>.",
      "Le <b>solde total</b> (en haut à droite) additionne les comptes de votre choix : touchez-le pour cocher ceux à inclure.",
      "Pour <b>modifier ou supprimer</b> un compte, faites un <b>appui prolongé</b> sur sa carte.",
      "<b>L'appui prolongé marche aussi sur les autres cartes de l'accueil</b> et ouvre l'écran qui les règle : le détail d'un compte (choix des lignes), « Reste à dépenser » et « Total tous comptes » (choix des comptes), « Budgets en cours » (vos budgets).",
      "Dans l'onglet Opérations, un <b>appui prolongé</b> sur <b>« Opérations »</b>, <b>« Récurrentes »</b> ou <b>« Budgets »</b>, en haut, ouvre leurs réglages : la période, le coût sur un an, ou la comparaison et les catégories."] },
    { i: "💶", v: "operations-11", t: "Les opérations", p: [
      "Le bouton <b>+</b> ajoute un <b>débit</b> (argent qui sort) ou un <b>crédit</b> (argent qui entre) : montant, libellé, date, compte et catégorie.",
      "<b>Une calculette</b> s'ouvre quand vous touchez un montant : tapez par exemple 12,50 + 3 × 4,20, le résultat s'affiche dessous. <b>OK</b> le garde.",
      "<b>Lire un ticket avec l'appareil photo.</b> Touchez l'<b>appareil photo</b> à droite du montant et montrez tout le ticket : la lecture se fait en direct, sans bouton. À <b>100 %</b>, la caméra se coupe. Si le ticket est long, parcourez-le doucement, de haut en bas ou de bas en haut : les morceaux s'assemblent. L'appli remplit le magasin, la date, le total et le détail des articles : <b>vérifiez avant d'enregistrer</b>, un ticket peut être mal lu. La première fois, il faut internet pour télécharger le lecteur (environ 25 Mo).",
      "<b>Payé en partie avec un bon d'achat, une carte cadeau ou un ticket restaurant ?</b> L'appli les retire du total et garde <b>ce que vous avez vraiment payé</b>, par carte ou en espèces. Exemple : 175,90 € d'achats, 55 € de bons, l'opération est de 120,90 €. Pour une bonne lecture, le ticket doit être net et entier, du nom du magasin au paiement.",
      "<b>Votre photo reste chez vous</b> : elle est lue sur l'appareil, n'est envoyée à personne et est effacée aussitôt. D'un reçu de carte, l'appli ne garde que le magasin, la date et le total, jamais le numéro.",
      "Un <b>crédit</b> peut être <b>remis dans un budget</b> (choix facultatif) : un remboursement de courses remis dans le budget Courses diminue ce qui a été dépensé dans ce budget.",
      "Dans l'onglet <b>Opérations</b>, pensé pour vos comptes courants, cartes et argent liquide : les opérations s'affichent <b>10 par page</b> (boutons Précédent / Suivant en bas de liste). Recherchez par mot, touchez la <b>pastille d'un compte</b> pour ne voir que lui (touchez-la encore pour revenir à tous), puis filtrez par catégorie ou période. Le compte choisi devient celui proposé par défaut quand vous ajoutez une opération.",
      "<b>Combien dépensez-vous dans un magasin ?</b> Cherchez son nom et choisissez <b>Toutes les périodes</b> : une carte montre la moyenne par mois, la moyenne par achat et les dépenses des 6 derniers mois. La barre du mois en cours est plus claire, car il n'est pas terminé.",
      "Les opérations sont classées par <b>date</b>, puis dans l'<b>ordre où vous les avez saisies</b>.",
      "<b>Aucune catégorie n'est choisie d'office.</b> Une dépense sans catégorie s'affiche en gris, <i>« à associer à un budget »</i> : touchez-la pour lui choisir un budget (voir « Budgets et catégories »).",
      "Les opérations <b>récurrentes des 4 prochains jours</b> apparaissent déjà en haut de la liste, dans <b>« À venir »</b>, comme les autres opérations datées plus tard. Cette ligne est réduite et montre leur nombre et leur total : <b>touchez-la</b> pour voir les opérations, touchez-la encore pour les cacher. Elles ne comptent dans vos budgets et dans le total affiché au-dessus de la liste qu'une fois leur jour arrivé. Avec un compte choisi, vous y voyez aussi son <b>solde à venir</b>.",
      "<b>Glisser vers la droite</b> = pointer l'opération (la marquer comme vue sur votre relevé bancaire). Le « solde pointé » se compare à votre banque. Une opération <b>à venir</b> ne peut pas être pointée avant sa date.",
      "<b>Glisser vers la gauche</b> = supprimer. <b>Appui prolongé</b> = masquer ou réafficher (le bouton « Masquées » les retrouve).",
      "Le filtre <b>« Non pointées »</b> n'affiche que ce qu'il reste à vérifier.",
      "Touchez une opération pour la modifier."] },
    { i: "⇄", v: "virements-11", t: "Virements entre comptes", p: [
      "Depuis l'accueil, <b>« ⇄ Virement entre comptes »</b> déplace de l'argent d'un compte à l'autre : une seule saisie crée les deux opérations, liées entre elles.",
      "Un virement ne compte ni comme débit ni comme crédit dans vos statistiques, sauf si vous le rattachez à une catégorie de budget : sa sortie compte alors comme une dépense de cette catégorie.",
      "Pour un virement qui se répète (épargne mensuelle…), utilisez <b>« ⇄ Virement récurrent »</b> dans l'onglet Opérations › Récurrentes."] },
    { i: "🔁", v: "recurrentes-11", t: "Opérations récurrentes", p: [
      "Salaire, loyer, abonnements : saisissez-les une fois dans l'onglet <b>Opérations</b>, puis touchez <b>« Récurrentes »</b> en haut (tous les mois, semaines ou ans). Choisissez d'abord un compte avec sa pastille pour ne voir que les siens.",
      "Les échéances passées sont <b>créées automatiquement</b> à l'ouverture de l'appli, et celles des <b>4 prochains jours</b> s'affichent déjà en haut des Opérations, dans « À venir ». Les suivantes alimentent le « reste à dépenser » et le « solde prévu fin de période ».",
      "Les banques ne prélèvent ni le <b>samedi</b>, ni le <b>dimanche</b>, ni certains jours fériés (1er janvier, Vendredi saint, lundi de Pâques, 1er mai, 25 et 26 décembre). Une dépense prévue un de ces jours est datée du <b>jour ouvré suivant</b>. Les revenus, les virements entre vos comptes et l'argent liquide gardent leur date.",
      "Pour voir <b>ce que chaque dépense récurrente coûte en un an</b>, et leur total sur 12 mois, cochez <b>« Coût sur un an »</b> dans Réglages › Affichage &amp; période.",
      "Vous pouvez modifier ou supprimer un récurrent à tout moment sans toucher à ce qui a déjà été créé.",
      "Pour être prévenu <b>la veille d'une dépense récurrente</b>, même appli fermée : <b>Réglages › Notifications › Choix personnalisé › Dépenses récurrentes</b>."] },
    { i: "🎯", v: "budgets-11", t: "Budgets et catégories", p: [
      "Dans l'onglet <b>Opérations</b>, touchez <b>« Budgets »</b> en haut : fixez un montant prévu par catégorie et par compte. Il est reconduit chaque période ; le « réel » se calcule tout seul.",
      "<b>Dépensé</b> ne compte que les opérations déjà passées. Celles qui arrivent sont montrées à part : une partie <b>hachurée</b> dans la barre et une ligne <b>« + … € à venir »</b>, avec le dépassement prévu s'il y en a un. Dans <b>Réglages › Budgets &amp; outils › Budgets</b>, choisissez d'y voir <b>les 4 prochains jours</b> ou <b>toute la période</b>.",
      "Une alerte vous prévient quand un budget approche de sa limite ou la dépasse.",
      "Si des dépenses n'ont pas de catégorie, un encadré <b>« N opérations à associer à un budget »</b> apparaît en haut de la page Budgets : touchez-le, puis touchez une opération pour lui choisir son budget. « Hors budget » n'est pas un budget, seulement une indication.",
      "Quand vous ajoutez un budget, l'appli affiche ce que vous avez dépensé <b>en moyenne</b> dans cette catégorie, sur les 3 derniers mois au plus : touchez <b>« Mettre … € »</b> pour utiliser ce montant.",
      "<b>Budgets à ajuster</b> : une fois par mois, si la moyenne des 3 derniers mois s'écarte d'un budget d'au moins 5 % et 10 €, une pastille apparaît sur Budgets. Touchez <b>« Mettre à jour ces budgets »</b>, cochez ceux à changer, puis validez. Rien ne change sans vous : <b>« Garder mes budgets »</b> laisse tout en place jusqu'au mois suivant.",
      "Pour en être prévenu même appli fermée : <b>Réglages › Notifications › Choix personnalisé › Budgets à ajuster</b>.",
      "<b>Glisser une ligne vers la gauche</b> supprime un budget.",
      "Les catégories s'ajoutent et se retirent dans <b>Réglages › Budgets &amp; outils</b> (raccourci « Gérer les catégories » en bas de la page Budgets).",
      "<b>Comparer vos budgets</b> : dans <b>Réglages › Budgets &amp; outils › Budgets</b>, choisissez le mois précédent ou la moyenne des 2 ou 3 derniers mois, puis <b>la même date</b> ou <b>le mois entier</b>. Le résultat s'affiche sous chaque budget."] },
    { i: "📊", v: "suivi-13", t: "Suivi et graphiques", p: [
      "L'accueil résume la période : crédits, débits, solde, budgets en cours du compte choisi et évolution (par année ou par mois).",
      "Dans le graphique <b>Évolution</b>, touchez une barre pour lire ses <b>crédits</b> (moitié gauche) ou ses <b>débits</b> (moitié droite).",
      "Les rubriques de l'accueil se déplient en les touchant, et se replient en les touchant à nouveau.",
      "<b>Changer de période</b> : dans l'onglet Opérations, tirez le haut de la page vers le bas, ou touchez le petit trait sous le haut de l'écran. Un bandeau descend : ses flèches passent d'une période à l'autre, pour les opérations et les budgets. En quittant l'onglet, vous retrouvez la période d'avant. Pour choisir un mois, une année ou des dates libres (ex. du 5 janvier au 20 février), allez dans Réglages › Affichage &amp; période › Période.",
      "Le <b>jour de début de période</b> se règle dans Réglages › Affichage &amp; période › Période : mettez le jour de votre paie pour que vos périodes collent à votre budget."] },
    { i: "📥", v: "import-export-11", t: "Import, export et sauvegardes", p: [
      "<b>Importer un CSV bancaire</b> (Réglages › Sauvegardes &amp; fichiers › Import &amp; export) : choisissez le fichier de votre banque, l'appli reconnaît les colonnes date, libellé, montant. Vous pouvez <b>annuler le dernier import</b>.",
      "<b>Exporter en CSV</b> pour travailler dans un tableur, ou <b>enregistrer une sauvegarde</b> dans un fichier pour la garder à l'abri.",
      "<b>Sauvegarde automatique</b> : chaque jour où vous l'ouvrez, l'appli fait une copie sur l'appareil, sans rien vous demander. Elle garde les 7 dernières. Pour revenir en arrière : Réglages › Sauvegardes &amp; fichiers, choisissez le jour, puis « Restaurer cette copie ».",
      "<b>Le fichier de sauvegarde est chiffré</b> : pour l'ouvrir sur un autre appareil, saisissez le mot de passe de votre compte ou votre code de récupération, ceux du jour de la sauvegarde. L'export CSV, lui, reste lisible par tous."] },
    { i: "☁️", v: "synchronisation-11", t: "Compte et synchronisation", p: [
      "Connectez-vous avec le même e-mail et le même mot de passe sur chaque appareil : vous retrouvez les mêmes comptes partout, mis à jour automatiquement.",
      "<b>Rester connecté</b> évite de retaper le mot de passe à chaque ouverture ; décochez-le pour un maximum de discrétion.",
      "« Synchroniser maintenant » force une mise à jour ; « Se déconnecter » retire les données de l'appareil (elles restent dans votre compte).",
      "<b>Après 6 mois sans connexion</b>, le compte est supprimé du serveur. Un e-mail vous prévient chaque semaine pendant le dernier mois : il suffit d'ouvrir l'appli et de vous connecter pour le garder.",
      "<b>Supprimer votre compte</b> : Réglages › Mon compte › Supprimer mon compte. Vous choisissez de garder ou non les données de l'appareil ; pour les rouvrir ensuite, il faut recréer un compte avec la même adresse.",
      "L'appli reste utilisable sans internet : tout se synchronise au retour du réseau."] },
    { i: "🔒", v: "securite-11", t: "Sécurité", p: [
      "<b>Verrouillage</b> : Réglages › Sécurité › Verrouillage. Choisissez la sécurité de l'appareil (visage, empreinte ou code), ou un code à 4-8 chiffres propre à l'appli.",
      "<b>Chiffrement de bout en bout</b> : vos données sont chiffrées avant l'envoi. Seul votre mot de passe (ou votre code de récupération) les ouvre.",
      "<b>Mot de passe oublié ?</b> Touchez « Mot de passe oublié ? », saisissez le code à 6 chiffres reçu par e-mail, puis tapez deux fois votre nouveau mot de passe. Saisissez ensuite votre <b>code de récupération</b> : tout est retrouvé. Un appareil resté connecté demande seulement le nouveau mot de passe.",
      "Vous pouvez changer votre mot de passe ou générer un nouveau code de récupération dans Réglages › Mon compte."] },
    { i: "👥", v: "partage-11", t: "Partager un compte", p: [
      "Un compte commun (avec votre conjoint, par exemple) se partage depuis <b>Réglages › Comptes partagés</b>. Vos autres comptes restent privés.",
      "<b>1.</b> Touchez « Partager un compte », choisissez le compte et saisissez l'<b>adresse e-mail</b> de la personne : elle doit avoir son propre compte Rat d'Or.",
      "<b>2.</b> Un <b>code d'invitation</b> s'affiche. Donnez-le-lui par un autre moyen que l'e-mail (SMS, de vive voix) : c'est ce qui permet de déchiffrer le compte.",
      "<b>3.</b> Dans son appli, un <b>ruban doré</b> annonce l'invitation. Elle le touche, puis « Répondre », saisit le code, et le compte apparaît chez elle. Elle peut aussi passer par « Rejoindre un partage ».",
      "Vous pouvez tous les deux ajouter, modifier et supprimer des opérations : les changements se synchronisent entre vous. Le partage reste chiffré de bout en bout. Une opération ajoutée par l'autre personne porte le badge 👥 (seulement pour celles créées depuis cette version).",
      "Pour savoir quand l'autre personne modifie le compte, même appli fermée : <b>Réglages › Notifications › Choix personnalisé › Comptes partagés</b>.",
      "Pour arrêter, touchez « Arrêter le partage » (ou « Quitter le partage » côté invité) : le compte reste chez vous, l'autre personne n'y a plus accès et en garde une copie figée. Un compte partagé ne peut pas être supprimé tant que le partage est actif."] },
    { i: "⚙️", v: "preferences-11", t: "Préférences et affichage", p: [
      "<b>Début de période</b> (Réglages › Affichage &amp; période) : le jour du mois où votre période commence.",
      "<b>Partager Rat d'Or</b> : le bouton vert en haut des Réglages envoie l'appli à un proche, avec le lien et la marche à suivre pour l'installer.",
      "<b>Affichage</b> (Réglages › Affichage &amp; période) : choisissez votre type d'appareil (téléphone ou tablette) pour une mise en page adaptée à votre écran.",
      "<b>Rotation de l'écran</b> : dans Affichage, cochez pour que l'appli tourne quand vous couchez l'appareil. Au départ, c'est coché sur tablette et décoché sur téléphone.",
      "Pour ouvrir les Réglages à tout moment, <b>touchez le rat</b> en haut de l'écran.",
      "<b>Un rond « i »</b> à côté d'une commande ? Touchez-le pour lire son explication, et touchez-le encore pour la refermer.",
      "<b>Notifications</b> : dans Réglages › Notifications, un seul curseur les active ou les coupe toutes. Pour en garder seulement certaines, touchez <b>« Choix personnalisé »</b> : un <b>rappel pour noter vos dépenses</b> (chaque jour vers 19 h, ou le dimanche), un <b>message quand un compte partagé est modifié</b>, un <b>message la veille d'une dépense récurrente</b>, ou un <b>message quand un budget peut être ajusté</b>. Votre téléphone vous demande alors son autorisation. L'appli doit être installée sur l'écran d'accueil.",
      "L'appli est en <b>français et en euros</b>.",
      "<b>Le ruban doré</b> : il apparaît sous le haut de l'écran quand il y a quelque chose à voir (budget dépassé, solde qui passerait dans le rouge, invitation de partage, nouveautés après une mise à jour…). Touchez-le : tout est dans une seule liste, avec un bouton pour agir. Une ligne disparaît quand c'est réglé, la croix ✕ l'enlève tout de suite, et <b>« Tout effacer »</b> vide la liste d'un coup."] },
    { i: "🧮", v: "outils-11", t: "La boîte à outils", p: [
      "L'onglet <b>Outils</b> réunit de petits calculateurs : simulateur de crédit, capacité d'emprunt, remboursement anticipé, épargne, brut/net, convertisseur de devises (dans les deux sens), partage de dépenses, etc. Rien n'y est enregistré dans vos comptes, sauf si vous le demandez dans le partage de dépenses.",
      "Le <b>partage de dépenses</b> a son propre tutoriel, juste en dessous.",
      "Vous n'avez pas besoin de tout : dans <b>Réglages › Budgets &amp; outils › Outils</b> (ou avec le bouton « Choisir mes outils »), cochez seulement ceux qui vous servent.",
      "Pour <b>changer l'ordre</b>, gardez le doigt appuyé sur un outil, puis glissez-le à sa place : elle est mémorisée.",
      "Les taux de change viennent de la Banque centrale européenne et sont mis à jour chaque nuit. Les résultats sont des estimations indicatives."] },
    { i: "👥", v: "partage-depenses-11", t: "Le partage de dépenses", p: [
      "Un week-end, une colocation, un cadeau commun ? Chacun paie de son côté, et l'outil calcule <b>qui doit combien à qui</b>. Il est dans l'onglet <b>Outils</b>. S'il n'apparaît pas, touchez « Choisir mes outils » et cochez-le.",
      "<b>1. Les participants.</b> Ajoutez les prénoms, sans oublier le vôtre, puis choisissez le vôtre dans <b>« Vous êtes »</b>.",
      "<b>2. Une dépense.</b> Touchez <b>« + Ajouter une dépense »</b>. Indiquez le montant, <b>qui a payé</b>, et <b>pour qui</b>. Tout le monde est coché au départ : si la dépense est pour tous, il n'y a rien à changer.",
      "<b>Exemple : payé pour 2 personnes sur 4.</b> Alex loue du matériel à 64 € pour Sam et pour soi. Laissez cochés Alex et Sam, décochez les autres : Sam doit 32 € à Alex.",
      "<b>Exemple : une avance.</b> Alex paie le forfait de Nico, 42 €. Cochez seulement Nico : Nico doit 42 € à Alex, et les autres ne doivent rien.",
      "<b>Pas la même part pour tous ?</b> Touchez <b>« Parts »</b> : un couple peut compter pour 2, une personne seule pour 1. Ou touchez <b>« Montants »</b> pour saisir ce que chacun doit, par exemple au restaurant.",
      "<b>Avec le ticket.</b> Dans une dépense, touchez l'<b>appareil photo</b> à droite du montant et montrez le ticket : à <b>100 %</b>, le magasin et le total se remplissent. Pour partager selon ce que chacun a pris, touchez <b>« Articles »</b>, puis, sous chaque article, les personnes concernées. Vérifiez toujours les prix lus.",
      "<b>3. « Payé avec ».</b> Si c'est vous qui avez payé, choisissez votre argent liquide ou un autre de vos comptes : la dépense s'y inscrit toute seule. Si vous l'avez déjà notée dans ce compte, laissez <b>« Ne pas noter dans mes comptes »</b>, pour ne pas la compter deux fois.",
      "<b>4. Les remboursements.</b> En bas, <b>« Pour être à jour »</b> dit qui doit rembourser qui. Quand c'est fait, touchez <b>« C'est remboursé »</b>.",
      "<b>Une erreur ?</b> Touchez la dépense dans la liste pour la corriger ou la supprimer.",
      "<b>5. À plusieurs, chacun sur son téléphone.</b> Touchez <b>« Partager ce groupe »</b> et envoyez le lien par SMS ou WhatsApp. L'autre personne se connecte avec son propre compte Rat d'Or, touche « Rejoindre », puis choisit son prénom. Chacun voit alors les mêmes dépenses et peut en ajouter.",
      "<b>Vos comptes restent privés</b> : les autres voient les dépenses du groupe, jamais vos comptes ni vos soldes. Envoyez le lien seulement aux personnes du groupe, car toute personne qui l'a peut le rejoindre.",
      "<b>Un autre week-end ?</b> Dans la liste <b>« Groupe »</b>, choisissez « + Nouveau groupe » : chaque groupe garde ses propres dépenses."] },
    { i: "📲", v: "installer-11", t: "Installer l'appli", p: [
      "<b>Avec Safari :</b> ouvrez le site, touchez Partager, puis « Sur l'écran d'accueil ».",
      "<b>Avec Chrome (Android) :</b> ouvrez le site, menu ⋮, puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».",
      "Ouvrez ensuite toujours l'appli depuis son icône. Supprimer l'icône ou vider les données du navigateur efface les données de l'appareil : elles restent toutefois dans votre compte, tant que vous vous connectez au moins une fois tous les 6 mois."] },
    { i: "❓", v: "questions-11", t: "Questions fréquentes", p: [
      "<b>L'appli n'affiche pas la dernière version.</b> Attendez une ou deux minutes, fermez-la complètement et rouvrez-la deux fois.",
      "<b>Mes données ont disparu de l'appareil.</b> Reconnectez-vous : elles reviennent depuis votre compte, sauf s'il a été supprimé après 6 mois sans connexion.",
      "<b>J'ai perdu mon code de récupération.</b> Si vous êtes encore connecté ou connaissez votre mot de passe : Réglages › Mon compte › Code de récupération.",
      "<b>Je ne veux pas du guide de démarrage.</b> Touchez « Ignorer le guide » sur l'accueil.",
      "<b>Une opération est grise, « à associer à un budget ».</b> Elle n'a pas de catégorie : touchez-la pour lui en choisir une.",
      "<b>Un montant n'est pas au bon format.</b> Utilisez le point ou la virgule comme séparateur décimal, et seulement des chiffres et les signes + − × ÷."] }
  ]
};
