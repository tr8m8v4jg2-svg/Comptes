/* Contenus longs (Tutoriel, À propos) par langue. Les autres textes de l'appli sont traduits dans i18n.js. */
window.RAT_CONTENT = window.RAT_CONTENT || {};
window.RAT_CONTENT.fr = {
  about: {
    intro: "Rat d'Or est votre carnet de comptes personnel. Il est né d'une idée simple : suivre son argent en un coup d'œil, sans publicité, sans revendre ses données et sans dépendre d'une banque. Vous gardez la main sur tout.",
    why: [
      ["Simple", "Comptes, opérations, budgets, récurrents, épargne : l'essentiel, présenté clairement, pensé pour le téléphone et la tablette. En français et en euros."],
      ["Privé", "Vos chiffres vous appartiennent. Aucune publicité, aucun outil de suivi, aucune revente."],
      ["Partout", "Même compte sur votre téléphone et votre tablette. L'appli fonctionne aussi sans connexion internet."],
      ["Toujours à jour", "L'appli se met à jour automatiquement, et une fenêtre « Nouveautés » vous explique chaque changement."]
    ],
    secTitle: "Une sécurité de niveau bancaire",
    sec: [
      ["🔐 Chiffrement de bout en bout", "Avant de quitter votre appareil, chaque donnée est chiffrée (AES-256, le standard utilisé par les banques). La clé de chiffrement est créée sur votre appareil. Le serveur ne reçoit que des données illisibles : ni nous, ni l'hébergeur ne pouvons lire vos comptes."],
      ["🔑 Une clé que vous seul détenez", "La clé est protégée par votre mot de passe (renforcé par 250 000 calculs, ce qui rend les attaques par essais extrêmement lentes) et par un code de récupération personnel, affiché une seule fois à la création du compte."],
      ["👤 Un espace par personne", "Chaque utilisateur a son propre espace, fermé par des règles serveur : personne ne peut ouvrir l'espace d'un autre. L'adresse e-mail est vérifiée à la création du compte."],
      ["🔒 Verrouillage de l'appli", "Face ID, code de l'iPhone ou code propre à l'appli : demandé à l'ouverture de l'appli (quand elle était fermée) ; en y revenant depuis une autre appli, rien à refaire."],
      ["📵 Aucun pistage", "Pas de publicité, pas de statistiques d'usage, pas de revente. Vos données restent d'abord sur votre appareil et fonctionnent sans connexion."],
      ["💾 Vos sauvegardes, vos règles", "Vous pouvez exporter vos données à tout moment, et chiffrer ces exports avec un mot de passe."]
    ],
    secNote: "Important : comme personne d'autre que vous ne peut lire vos données, personne ne peut les récupérer à votre place. Gardez votre code de récupération en lieu sûr : sans lui et sans votre mot de passe, les données en ligne sont perdues.",
    host: "Hébergement : Google Firebase (Europe). Chiffrement : Web Crypto (AES-GCM, PBKDF2).",
    ver: "Version"
  },
  tuto: [
    { i: "🚀", t: "Premiers pas", p: [
      "<b>1.</b> Créez votre compte : touchez « Créer un compte », saisissez votre e-mail et votre mot de passe (deux fois), puis validez votre adresse en touchant le lien reçu par e-mail.",
      "<b>2.</b> Notez votre <b>code de récupération</b> affiché ensuite : il vous sauvera si vous oubliez votre mot de passe.",
      "<b>3.</b> Sur l'accueil, touchez « + Ajouter un compte » pour créer votre premier compte (courant, épargne…) : donnez-lui un nom et indiquez son <b>solde actuel</b> comme solde initial.",
      "<b>4.</b> C'est tout pour démarrer ! Ajoutez ensuite vos opérations au fur et à mesure avec le bouton rond <b>+</b> : <b>inutile de ressaisir l'historique</b> des mois passés, le solde initial suffit.",
      "<b>Le guide « Prise en main »</b> en haut de l'accueil vous accompagne pas à pas. Il est facultatif : touchez <b>« Ignorer le guide »</b> pour le masquer pour de bon, ou <b>« Passer cette étape »</b> pour sauter une étape. Ce tutoriel reste toujours disponible dans Réglages › Tutoriel.",
      "<b>Astuce :</b> installez l'appli sur l'écran d'accueil (voir « Installer l'appli » plus bas) et ouvrez-la toujours depuis son icône."] },
    { i: "🏦", t: "Les comptes", p: [
      "Touchez <b>« + Ajouter un compte »</b> : donnez un nom, choisissez le type (compte courant, épargne, carte, espèces, investissement) et le solde initial.",
      "Les comptes <b>épargne</b> ont leur propre onglet, <b>Épargne</b> : solde, <b>projets d'épargne</b> (un objectif avec un montant et une date), <b>intérêts</b> (indiquez le <b>taux annuel</b> : l'appli estime les intérêts jusqu'au 31 décembre), virement vers l'épargne et dernières opérations.",
      "Sous le solde de chaque compte, un petit <b>« Solde à venir »</b> montre où il sera une fois passées les opérations prévues (récurrents des prochains jours). Il apparaît aussi, en plus petit, sur la carte du compte.",
      "<b>Toucher une carte de compte</b> l'ouvre : son détail, ses prévisions de fin de période, ses opérations et ses graphiques. Touchez à nouveau pour revenir à la vue globale.",
      "Le <b>solde total</b> (en haut à droite) additionne les comptes de votre choix : touchez-le pour cocher ceux à inclure.",
      "Pour <b>modifier ou supprimer</b> un compte, faites un <b>appui prolongé</b> sur sa carte."] },
    { i: "💶", t: "Les opérations", p: [
      "Le bouton <b>+</b> ajoute une dépense ou un revenu : montant, libellé, date, compte et catégorie.",
      "Dans l'onglet <b>Opérations</b>, pensé pour vos comptes courants, cartes et espèces : les opérations s'affichent <b>10 par page</b> (boutons Précédent / Suivant en bas de liste). Recherchez par mot, touchez la <b>pastille d'un compte</b> pour ne voir que lui (touchez-la encore pour revenir à tous), puis filtrez par catégorie ou période. Le compte choisi devient celui proposé par défaut quand vous ajoutez une opération.",
      "Les opérations sont classées par <b>date</b>, puis dans l'<b>ordre où vous les avez saisies</b>.",
      "<b>Aucune catégorie n'est choisie d'office.</b> Une dépense sans catégorie s'affiche en gris, <i>« à associer à un budget »</i> : touchez-la pour lui choisir un budget (voir « Budgets et catégories »).",
      "Les opérations <b>récurrentes des 3 prochains jours</b> apparaissent déjà dans la liste, marquées <i>« (solde à venir) »</i> : elles se déduisent tout de suite de vos budgets.",
      "<b>Glisser vers la droite</b> = pointer l'opération (la marquer comme vue sur votre relevé bancaire). Le « solde pointé » se compare à votre banque.",
      "<b>Glisser vers la gauche</b> = supprimer. <b>Appui prolongé</b> = masquer ou réafficher (le bouton « Masquées » les retrouve).",
      "Le filtre <b>« Non pointées »</b> n'affiche que ce qu'il reste à vérifier.",
      "Touchez une opération pour la modifier."] },
    { i: "⇄", t: "Virements entre comptes", p: [
      "Depuis l'accueil, <b>« ⇄ Virement entre comptes »</b> déplace de l'argent d'un compte à l'autre : une seule saisie crée les deux opérations, liées entre elles.",
      "Un virement ne compte ni comme dépense ni comme revenu dans vos statistiques, sauf si vous le rattachez à une catégorie de budget : sa sortie compte alors comme une dépense de cette catégorie.",
      "Pour un virement qui se répète (épargne mensuelle…), utilisez <b>« ⇄ Virement récurrent »</b> dans l'onglet Opérations › Récurrentes."] },
    { i: "🔁", t: "Opérations récurrentes", p: [
      "Salaire, loyer, abonnements : saisissez-les une fois dans l'onglet <b>Opérations</b>, puis touchez <b>« Récurrentes »</b> en haut (tous les mois, semaines ou ans). Choisissez d'abord un compte avec sa pastille pour ne voir que les siens.",
      "Les échéances passées sont <b>créées automatiquement</b> à l'ouverture de l'appli, et celles des <b>3 prochains jours</b> s'affichent déjà dans Opérations (« solde à venir »). Les suivantes alimentent le « reste à dépenser » et le « solde prévu fin de période ».",
      "Vous pouvez modifier ou supprimer un récurrent à tout moment sans toucher à ce qui a déjà été créé."] },
    { i: "🎯", t: "Budgets et catégories", p: [
      "Dans l'onglet <b>Opérations</b>, touchez <b>« Budgets »</b> en haut : fixez un montant prévu par catégorie et par compte. Il est reconduit chaque période ; le « réel » se calcule tout seul.",
      "Une alerte vous prévient quand un budget approche de sa limite ou la dépasse.",
      "Si des dépenses n'ont pas de catégorie, un encadré <b>« N opérations à associer à un budget »</b> apparaît en haut de la page Budgets : touchez-le, puis touchez une opération pour lui choisir son budget. « Hors budget » n'est pas un budget, seulement une indication.",
      "<b>Glisser une ligne vers la gauche</b> supprime un budget.",
      "Le menu <b>Catégories</b> (en bas de la page Budgets) permet d'ajouter ou de retirer des catégories."] },
    { i: "📊", t: "Suivi et graphiques", p: [
      "L'accueil résume la période : revenus, dépenses, solde, dépenses par catégorie et évolution (par année ou par mois).",
      "Dans le graphique <b>Évolution</b>, touchez une barre pour lire ses <b>revenus</b> (moitié gauche) ou ses <b>dépenses</b> (moitié droite).",
      "Les rubriques de l'accueil se déplient en les touchant, et se replient en les touchant à nouveau.",
      "Changez de période avec les flèches de la barre de période (tirez la languette en haut pour l'afficher) ; touchez le nom du mois pour choisir un mois et une année. Pour une période libre (ex. du 5 janvier au 20 février), allez dans Réglages › Préférences.",
      "Le <b>jour de début de période</b> se règle dans Réglages › Préférences : mettez le jour de votre paie pour que vos périodes collent à votre budget."] },
    { i: "📥", t: "Import, export et sauvegardes", p: [
      "<b>Importer un CSV bancaire</b> (Réglages › Stockage & sauvegardes) : choisissez le fichier de votre banque, l'appli reconnaît les colonnes date, libellé, montant. Vous pouvez <b>annuler le dernier import</b>.",
      "<b>Exporter en CSV</b> pour travailler dans un tableur, ou <b>enregistrer une sauvegarde</b> dans Fichiers pour la garder à l'abri.",
      "L'appli garde aussi <b>une copie automatique par jour pendant 7 jours</b> sur l'appareil, restaurable en un geste.",
      "Vous pouvez <b>chiffrer vos exports</b> avec un mot de passe (Réglages › Sécurité)."] },
    { i: "☁️", t: "Compte et synchronisation", p: [
      "Connectez-vous avec le même e-mail et le même mot de passe sur chaque appareil : vous retrouvez les mêmes comptes partout, mis à jour automatiquement.",
      "<b>Rester connecté</b> évite de retaper le mot de passe à chaque ouverture ; décochez-le pour un maximum de discrétion.",
      "« Synchroniser maintenant » force une mise à jour ; « Se déconnecter » retire les données de l'appareil (elles restent dans votre compte).",
      "L'appli reste utilisable sans internet : tout se synchronise au retour du réseau."] },
    { i: "🔒", t: "Sécurité", p: [
      "<b>Verrouillage</b> : Réglages › Sécurité › Verrouillage. Choisissez Face ID / code de l'iPhone, ou un code à 4-8 chiffres propre à l'appli.",
      "<b>Chiffrement de bout en bout</b> : vos données sont chiffrées avant l'envoi. Seul votre mot de passe (ou votre code de récupération) les ouvre.",
      "<b>Mot de passe oublié ?</b> Touchez « Mot de passe oublié ? », choisissez un nouveau mot de passe via l'e-mail reçu, reconnectez-vous puis saisissez votre <b>code de récupération</b> : tout est retrouvé.",
      "Vous pouvez changer votre mot de passe ou générer un nouveau code de récupération dans Réglages › Sécurité › Mon compte."] },
    { i: "👥", t: "Partager un compte", p: [
      "Un compte commun (avec votre conjoint, par exemple) se partage depuis <b>Réglages › Confidentialité & partage</b>. Vos autres comptes restent privés.",
      "<b>1.</b> Touchez « Partager un compte », choisissez le compte et saisissez l'<b>adresse e-mail</b> de la personne : elle doit avoir son propre compte Rat d'Or.",
      "<b>2.</b> Un <b>code d'invitation</b> s'affiche. Donnez-le-lui par un autre moyen que l'e-mail (SMS, de vive voix) : c'est ce qui permet de déchiffrer le compte.",
      "<b>3.</b> Elle touche « Rejoindre un partage », saisit le code, et le compte apparaît chez elle.",
      "Vous pouvez tous les deux ajouter, modifier et supprimer des opérations : les changements se synchronisent entre vous. Le partage reste chiffré de bout en bout. Une opération ajoutée par l'autre personne porte le badge 👥 (seulement pour celles créées depuis cette version).",
      "Pour arrêter, touchez « Arrêter le partage » (ou « Quitter le partage » côté invité) : le compte reste chez vous, l'autre personne n'y a plus accès et en garde une copie figée. Un compte partagé ne peut pas être supprimé tant que le partage est actif."] },
    { i: "⚙️", t: "Préférences et affichage", p: [
      "<b>Début de période</b> : le jour du mois où votre période commence.",
      "<b>Affichage</b> : choisissez votre type d'appareil (téléphone ou tablette) pour une mise en page adaptée à votre écran.",
      "Pour ouvrir les Réglages à tout moment, <b>touchez le rat</b> en haut de l'écran.",
      "L'appli est en <b>français et en euros</b>.",
      "Après une mise à jour, une fenêtre <b>« Nouveautés »</b> vous présente une seule fois ce qui change et comment s'en servir."] },
    { i: "🧮", t: "La boîte à outils", p: [
      "L'onglet <b>Outils</b> réunit de petits calculateurs : simulateur de crédit, capacité d'emprunt, remboursement anticipé, épargne, brut/net, convertisseur de devises (dans les deux sens), partage de dépenses, etc. Rien n'y est enregistré dans vos comptes.",
      "Vous n'avez pas besoin de tout : dans <b>Réglages › Boîte à outils</b> (ou avec le bouton « Choisir mes outils »), cochez seulement ceux qui vous servent.",
      "Pour <b>changer l'ordre</b>, gardez le doigt appuyé sur un outil, puis glissez-le à sa place : elle est mémorisée.",
      "Les taux de change viennent de la Banque centrale européenne et sont mis à jour chaque nuit. Les résultats sont des estimations indicatives."] },
    { i: "💳", t: "Enregistrer mes paiements Apple Pay (iPhone)", p: [
      "Chaque paiement fait avec Apple Pay peut s'ajouter tout seul dans Rat d'Or grâce à l'appli <b>Raccourcis</b> de l'iPhone (iOS 17 ou plus récent). À faire une seule fois.",
      "1. Ouvrez <b>Raccourcis › Automatisation › + › Transaction</b> et choisissez vos cartes. Puis <b>Exécuter immédiatement</b> et touchez Suivant.",
      "2. Ajoutez l'action <b>Ouvrir les URL</b> avec ce texte, en touchant les mots entre crochets pour les remplacer par les variables du paiement (Montant, Commerçant) : <br><b>https://tr8m8v4jg2-svg.github.io/Comptes/?pay=1&amp;montant=[Montant]&amp;libelle=[Commerçant]&amp;compte=Courant</b>",
      "3. Remplacez « Courant » par le nom exact du compte à utiliser (sans « &compte=… », c'est le premier compte hors épargne). Ajoutez « &amp;type=in » pour un remboursement reçu.",
      "À chaque paiement, Rat d'Or s'ouvre, ajoute l'opération du jour dans la catégorie « à associer à un budget » et affiche une confirmation. Un même paiement n'est jamais ajouté deux fois.",
      "Vous n'avez rien d'autre à faire : touchez simplement l'opération plus tard pour lui choisir son budget."], beta: true },
    { i: "📲", t: "Installer l'appli", p: [
      "<b>iPhone / iPad :</b> ouvrez le site dans Safari, touchez Partager, puis « Sur l'écran d'accueil ».",
      "<b>Android :</b> ouvrez le site dans Chrome, menu ⋮, puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».",
      "Ouvrez ensuite toujours l'appli depuis son icône. Supprimer l'icône ou vider les données du navigateur efface les données de l'appareil : elles restent toutefois dans votre compte."] },
    { i: "❓", t: "Questions fréquentes", p: [
      "<b>L'appli n'affiche pas la dernière version.</b> Attendez une ou deux minutes, fermez-la complètement et rouvrez-la deux fois.",
      "<b>Mes données ont disparu de l'appareil.</b> Reconnectez-vous : elles reviennent depuis votre compte.",
      "<b>J'ai perdu mon code de récupération.</b> Si vous êtes encore connecté ou connaissez votre mot de passe : Réglages › Sécurité › Nouveau code de récupération.",
      "<b>Je ne veux pas du guide de démarrage.</b> Touchez « Ignorer le guide » sur l'accueil.",
      "<b>Une opération est grise, « à associer à un budget ».</b> Elle n'a pas de catégorie : touchez-la pour lui en choisir une.",
      "<b>Un montant n'est pas au bon format.</b> Utilisez le point ou la virgule comme séparateur décimal."] }
  ]
};
