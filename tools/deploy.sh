#!/bin/sh
# Publie l'app sur https://fabienjegu.fr/focus/ (serveur nipoji, dossier ~/www/focus,
# servi tel quel par Caddy avec la page d'accueil). Usage : sh tools/deploy.sh
# Penser à augmenter VERSION dans sw.js avant, sinon les appareils gardent l'ancienne version.
set -e
cd "$(dirname "$0")/.."
rsync -az --delete --delete-excluded \
  --exclude '.*' --exclude 'tests/' --exclude 'tools/' \
  ./ nipoji:www/focus/
echo "Publié : https://fabienjegu.fr/focus/"
