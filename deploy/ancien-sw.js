// Service worker de remplacement pour l'ancienne adresse fabienjegu.fr/focus/ (servi par deploy/nginx.conf).
// Les appareils qui y ont installé Focus gardaient l'ancienne version en cache sans pouvoir la mettre à jour.
// Celui-ci prend sa place, efface ce cache, se désinstalle et emmène les fenêtres ouvertes vers le sous-domaine.
const NOUVELLE_ADRESSE = 'https://focus.fabienjegu.fr/';

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await self.clients.claim();
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('focus-') || k.startsWith('ambiance-sons')).map(k => caches.delete(k)));
    const windows = await self.clients.matchAll({ type: 'window' });
    await Promise.all(windows.map(w => w.navigate(NOUVELLE_ADRESSE).catch(() => {})));
    await self.registration.unregister();
  })());
});
// Pas de gestionnaire « fetch » : tout repart vers le réseau, qui redirige vers focus.fabienjegu.fr.
