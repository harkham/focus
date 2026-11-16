# Image de Focus : nginx + les fichiers de l'app, à la racine. Contexte de build : la racine du dépôt.
FROM nginxinc/nginx-unprivileged:stable-alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY deploy/ancien-sw.js /usr/share/nginx/html/ancien-sw.js
COPY index.html manifest.webmanifest sw.js /usr/share/nginx/html/
COPY css /usr/share/nginx/html/css
COPY fonts /usr/share/nginx/html/fonts
COPY icons /usr/share/nginx/html/icons
COPY js /usr/share/nginx/html/js
COPY sons /usr/share/nginx/html/sons
