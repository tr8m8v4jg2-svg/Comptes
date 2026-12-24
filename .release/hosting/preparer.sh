#!/usr/bin/env bash
# Rassemble dans .release/hosting/site ce que Firebase Hosting met en ligne : la version publique à la racine, la bêta dans beta/.
set -euo pipefail
cd "$(dirname "$0")/../.."
rm -rf .release/hosting/site && mkdir -p .release/hosting/site
git archive HEAD | tar -x -C .release/hosting/site --exclude='.release' --exclude='.github' --exclude='beta/.pub'
echo "$(find .release/hosting/site -type f | wc -l) fichiers prêts"
