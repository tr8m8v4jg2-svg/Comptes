/* Nouveautés affichées une fois à l'ouverture suivant une mise à jour (version publique). `id` change à chaque mise à jour du soir.
   Ne mettre ici QUE ce qui a changé depuis la dernière publication : jamais les anciennes mises à jour. */
window.RAT_NEWS = {
  id: "0.26121405",
  title: "Rat d'Or a été mis à jour",
  items: [
    { t: "Opérations regroupées par jour", d: "Dans l'onglet Opérations, les opérations sont rangées sous la date du jour (« Aujourd'hui », « Hier »…), avec le total de chaque journée." },
    { t: "Annuler une suppression", d: "Plus de question « Êtes-vous sûr ? » : après avoir supprimé une opération, touchez « Annuler » dans le message qui s'affiche quelques secondes pour la retrouver telle quelle." },
    { t: "Note sur une opération", d: "Dans la fenêtre d'une opération, ajoutez une note libre. Vous pouvez la retrouver avec la recherche, et elle est incluse dans l'export CSV." },
    { t: "Recherche plus simple", d: "Cherchez une opération par son montant (ex. 45), sans vous soucier des accents. Si rien n'est trouvé, un bouton « Effacer la recherche » vous ramène à la liste." },
    { t: "Petits calculs dans le montant", d: "Tapez par exemple 12,50+8,30 dans le champ du montant : Rat d'Or calcule 20,80 € pour vous (additions et soustractions)." },
    { t: "Catégorie retenue", d: "Quand vous saisissez ou importez un libellé déjà utilisé, Rat d'Or reprend la catégorie que vous aviez choisie la dernière fois." },
    { t: "Alerte de solde à venir", d: "Sur l'Accueil, un message vous prévient si le solde d'un compte risque de passer sous zéro dans les prochains jours, d'après vos opérations prévues et vos récurrents." },
    { t: "Budgets comparés au mois précédent", d: "Dans Opérations › Budgets, vous voyez si vous avez dépensé plus ou moins qu'au même moment de la période précédente." },
    { t: "Bilan de l'année", d: "Un résumé de votre année s'ouvre une fois en janvier. Vous le retrouvez à tout moment avec le bouton « Bilan de l'année » dans le suivi sur plusieurs périodes de l'Accueil." },
    { t: "Mode discret", d: "Touchez l'œil à côté du solde total pour masquer tous les montants (•••• €), par exemple dans un lieu public. Touchez-le de nouveau pour les afficher." },
    { t: "Projet d'épargne atteint", d: "Quand un projet d'épargne atteint son montant, une pluie de confettis le fête dans l'onglet Épargne." }
  ],
  fixes: [
    "Le solde pointé s'affiche maintenant sur sa propre ligne.",
    "Sur un petit téléphone, les dates sont écrites en plus court pour ne plus être coupées.",
    "Les pluriels sont corrects partout (« 1 opération », « 3 opérations »).",
    "Le message de confirmation s'affiche centré, juste au-dessus du bouton +.",
    "Sur l'Accueil, les deux boutons sous les comptes tiennent sur une seule ligne.",
    "Le nom des comptes partagés est désormais chiffré, comme le reste de vos données."
  ],
};
