#!/usr/bin/env bash
# Met en ligne les fonctions Firebase de Rat d'Or. À lancer dans Google Cloud Shell, avec le compte propriétaire du projet :
#   https://shell.cloud.google.com
# Peut être relancé sans risque. Ne touche ni aux règles de la base, ni aux données.
set -uo pipefail
cd "$(dirname "$0")"
P=rat-d-or
echo "1/4  Base de données…"
gcloud services enable firestore.googleapis.com cloudfunctions.googleapis.com run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com eventarc.googleapis.com pubsub.googleapis.com cloudscheduler.googleapis.com --project "$P" --quiet || { echo "ARRÊT : la formule Blaze est-elle active ?"; exit 1; }
L=$(gcloud firestore databases describe --database='(default)' --project "$P" --format='value(locationId)') && [ -n "$L" ] || { echo "ARRÊT : région de la base introuvable"; exit 1; }
case "$L" in eur3) R=europe-west4 ;; nam5|nam7) R=us-central1 ;; *) R=$L ;; esac
printf '{ "region": "%s" }\n' "$R" > functions/region.json
echo "     base : $L, fonctions : $R"
echo "2/4  Préparation…"
(cd functions && npm ci --no-audit --no-fund --loglevel=error) || { echo "ARRÊT : installation impossible"; exit 1; }
F="npx --yes firebase-tools@16.0.1"
echo "3/4  Index…"
$F deploy --only firestore:indexes --project "$P" --non-interactive || { echo "ARRÊT : index refusé"; exit 1; }
echo "4/4  Fonctions (quelques minutes)…"
for i in 1 2 3; do
  if $F deploy --only functions:default --project "$P" --non-interactive --force; then echo; echo "TERMINÉ : les notifications partent maintenant de Firebase."; exit 0; fi
  # au premier passage, Google met quelques minutes à ouvrir les droits d'Eventarc
  [ "$i" -lt 3 ] && { echo "Nouvel essai dans 90 secondes…"; sleep 90; }
done
echo "ARRÊT : la mise en ligne a échoué. Copiez les dernières lignes à Claude."; exit 1
