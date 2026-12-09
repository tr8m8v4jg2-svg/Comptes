/* Nouveautés affichées une fois à l'ouverture suivant une mise à jour (version publique). `id` change à chaque mise à jour du soir.
   Ne mettre ici QUE ce qui a changé depuis la dernière publication : jamais les anciennes mises à jour. */
window.RAT_NEWS = {
  id: "0.26120906",
  title: "Rat d'Or a été mis à jour",
  items: [
    { t: "Associer les dépenses « À définir »", d: "Dans Budgets, touchez « À définir » sous « Hors budget » : vous choisissez le budget de chaque dépense, ou un même budget pour toutes d'un coup." },
    { t: "Virements internes et externes", d: "Dans la fenêtre Virement, choisissez Interne pour passer de l'argent entre vos comptes, ou Externe pour payer une facture : indiquez le bénéficiaire et le budget, le virement compte alors comme une dépense." }
  ],
  fixes: [
    "Masquer un virement entre vos comptes ne le masque plus que sur le compte où vous l'avez masqué : il reste visible sur l'autre.",
    "Dans Épargne, « Voir ses opérations » affiche maintenant la liste du compte juste en dessous, virements compris, 10 par page. La liste « Dernières opérations d'épargne » est retirée.",
    "Le lien « Comment mes données sont-elles protégées ? » est plus facile à toucher.",
    "Si vous utilisez Rat d'Or sur plusieurs appareils (téléphone et tablette), les copies vides d'un même compte (même nom, 0 €, aucune opération) disparaissent d'elles-mêmes."
  ],
};
