// Service worker : met toute l'app en cache pour qu'elle marche hors connexion.
// À CHAQUE MISE À JOUR DU SITE : augmenter VERSION (sinon les appareils gardent l'ancienne).
const VERSION = '1.17.0';
const CACHE = `focus-${VERSION}`;
// Les sons d'ambiance sont gros : ils sont mis en cache à la première écoute, dans un cache à part
// qui survit aux mises à jour (pas besoin de tout retélécharger à chaque version).
// Changer ce nom quand les fichiers de sons/ sont refaits (même nom dans js/sons.js) : l'ancien cache est effacé.
const SOUNDS = 'ambiance-sons-2';
const ASSETS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'fonts/lexend.woff2',
  'js/app.js',
  'js/store.js',
  'js/ui.js',
  'js/audio.js',
  'js/icons.js',
  'js/charts.js',
  'js/bilan.js',
  'js/gauge.js',
  'js/runner.js',
  'js/relax.js',
  'js/sons.js',
  'js/exercises/index.js',
  'js/exercises/nback.js',
  'js/exercises/sequence.js',
  'js/exercises/calcul.js',
  'js/exercises/lecture.js',
  'js/exercises/textes.js',
  'js/exercises/gonogo.js',
  'js/exercises/stroop.js',
  'js/exercises/schulte.js',
  'js/exercises/suivi.js',
  'js/exercises/veille.js',
  'js/screens/home.js',
  'js/screens/exercise.js',
  'js/screens/seance.js',
  'js/screens/progress.js',
  'js/screens/settings.js',
  'js/screens/relax.js',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => (k.startsWith('focus-') && k !== CACHE) || (k.startsWith('ambiance-sons') && k !== SOUNDS)).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;
  if (url.pathname.includes('/sons/')) {
    event.respondWith(caches.open(SOUNDS).then(cache => cache.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.status === 200) cache.put(req, res.clone());
      return res;
    }))));
    return;
  }
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).catch(() =>
      req.mode === 'navigate' ? caches.match('index.html') : Response.error())),
  );
});
