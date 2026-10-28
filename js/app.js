// Point d'entrée : routage par ancre (#/...), barre d'onglets, service worker.
import { h } from './ui.js';
import { icon } from './icons.js';
import { homeScreen } from './screens/home.js';
import { progressScreen } from './screens/progress.js';
import { settingsScreen, applyTheme } from './screens/settings.js';
import { seanceScreen } from './screens/seance.js';
import { exerciseScreen } from './screens/exercise.js';
import { soirScreen } from './screens/soir.js';
import { EXERCISES } from './exercises/index.js';
import { shouldLand } from './soir.js';

const TABS = [
  ['', 'Accueil', 'home'],
  ['progres', 'Progrès', 'chart'],
  ['reglages', 'Réglages', 'sliders'],
];

const routes = { '': homeScreen, progres: progressScreen, reglages: settingsScreen, seance: seanceScreen, soir: soirScreen };
for (const ex of EXERCISES) routes[`ex/${ex.id}`] = exerciseScreen(ex);

const app = document.getElementById('app');
const tabbar = document.getElementById('tabbar');
const tabLinks = TABS.map(([path, label, ic]) =>
  h('a', { href: `#/${path}`, 'data-path': path }, icon(ic), h('span', {}, label)));
tabbar.replaceChildren(...tabLinks);

const currentPath = () => location.hash.replace(/^#\/?/, '');
const isTab = path => TABS.some(([p]) => p === path);

let ctrl = null;
let reloadPending = false;

function route() {
  let path = currentPath();
  if (!routes[path]) path = '';
  if (reloadPending && isTab(path)) return location.reload();
  ctrl?.abort();
  ctrl = new AbortController();
  document.body.classList.remove('immersive');
  document.body.classList.toggle('no-tabs', !isTab(path));
  tabLinks.forEach(a => a.classList.toggle('active', a.dataset.path === path));
  app.replaceChildren();
  window.scrollTo(0, 0);
  routes[path](app, { signal: ctrl.signal });
}

applyTheme();
// Le soir, l'appli s'ouvre directement sur l'atterrissage (au lancement, ou en revenant dessus).
if (!currentPath() && shouldLand()) history.replaceState(null, '', '#/soir');
window.addEventListener('hashchange', route);
route();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && currentPath() === '' && shouldLand()) location.hash = '#/soir';
});

// Hors ligne + mise à jour. Pas de service worker en local (localhost) pour
// toujours voir la dernière version pendant le développement, sauf avec ?sw.
const local = ['localhost', '127.0.0.1'].includes(location.hostname) && !location.search.includes('sw');
if ('serviceWorker' in navigator && !local) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) return;
    // Nouvelle version : on recharge, mais jamais au milieu d'un exercice.
    if (isTab(currentPath()) && !document.body.classList.contains('immersive')) location.reload();
    else reloadPending = true;
  });
}
navigator.storage?.persist?.().catch(() => {});
