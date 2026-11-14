#!/bin/sh
# Publie l'app sur https://focus.fabienjegu.fr/ (serveur nipoji, cluster k3s).
# Envoie les sources sur le serveur, y construit l'image nginx (deploy/Dockerfile), la pousse dans le
# registre local et applique deploy/k8s.yaml. Usage : sh tools/deploy.sh
# Penser à augmenter VERSION dans sw.js avant, sinon les appareils gardent l'ancienne version.
set -e
cd "$(dirname "$0")/.."

TAG=$(git rev-parse --short HEAD)
git diff --quiet HEAD || TAG="$TAG-modifie-$(date +%H%M%S)"

rsync -az --delete --delete-excluded \
  --exclude '.*' --exclude 'tests/' --exclude 'tools/' \
  ./ nipoji:focus-build/

ssh nipoji "set -e
  export KUBECONFIG=\$HOME/.kube/config
  cd focus-build
  docker build -q -t localhost:5000/focus:$TAG -f deploy/Dockerfile .
  docker push -q localhost:5000/focus:$TAG
  sed 's|IMAGE_TAG|$TAG|' deploy/k8s.yaml | kubectl apply -f -
  kubectl -n site rollout status deployment/focus --timeout=120s"

echo "Version $TAG publiée : https://focus.fabienjegu.fr/"
