#!/usr/bin/env bash
# Met en ligne Focus depuis la copie de travail de nipoji (~/projets/focus) : construit l'image, la pousse dans
# le registre local (localhost:5000) et applique deploy/k8s.yaml. Usage, sur nipoji : deploy/deploy.sh
set -euo pipefail
cd "$(dirname "$0")/.."
export KUBECONFIG="$HOME/.kube/config"

git diff --quiet HEAD || { echo "Des modifications ne sont pas commitées : commite d'abord, la version en ligne doit correspondre à un commit."; exit 1; }
TAG="$(git rev-parse --short HEAD)"

docker build -q -f deploy/Dockerfile -t "localhost:5000/focus:$TAG" .
docker push -q "localhost:5000/focus:$TAG"
sed "s/IMAGE_TAG/$TAG/" deploy/k8s.yaml | kubectl apply -f -
kubectl -n site rollout status deploy/focus --timeout=120s
echo "En ligne : https://focus.fabienjegu.fr/ (version $TAG)"
