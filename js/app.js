// Point d'entrée : routage par ancre (#/...), barre d'onglets, service worker.
import { h } from './ui.js';
import { icon } from './icons.js';
import { homeScreen } from './screens/home.js';
import { progressScreen } from './screens/progress.js';
import { settingsScreen, applyTheme } from './screens/settings.js';
import { seanceScreen } from './screens/seance.js';
import { exerciseScreen } from './screens/exercise.js';
import { relaxScreen } from './screens/relax.js';
import { EXERCISES } from './exercises/index.js';
import { mixer } from './sons.js';
import { playbackSession } from './audio.js';

const TABS = [
  ['', 'Exercices', 'home'],
  ['relaxation', 'Relaxation', 'moon'],
  ['progres', 'Progrès', 'chart'],
  ['reglages', 'Réglages', 'sliders'],
];

const routes = { '': homeScreen, progres: progressScreen, reglages: settingsScreen, seance: seanceScreen, relaxation: relaxScreen };
for (const ex of EXERCISES) routes[`ex/${ex.id}`] = exerciseScreen(ex);

const app = document.getElementById('app');
const tabbar = document.getElementById('tabbar');
const tabLinks = TABS.map(([path, label, ic]) =>
  h('a', { href: `#/${path}`, 'data-path': path }, icon(ic), h('span', {}, label)));
tabbar.replaceChildren(...tabLinks);

// Les sons d'ambiance continuent d'un écran à l'autre : un point sur l'onglet rappelle qu'ils jouent.
const relaxTab = tabLinks.find(a => a.dataset.path === 'relaxation');
mixer.subscribe(() => {
  relaxTab.classList.toggle('playing', mixer.playing);
  if (!mixer.playing && currentPath() !== 'relaxation') playbackSession(false);
});

const currentPath = () => location.hash.replace(/^#\/?/, '');
const isTab = path => TABS.some(([p]) => p === path);

let ctrl = null;
let reloadPending = false;

function route() {
  let path = currentPath();
  if (!routes[path]) path = '';
  if (reloadPending && isTab(path) && !mixer.playing) return location.reload();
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
if (currentPath() === 'soir') history.replaceState(null, '', '#/relaxation'); // ancienne adresse
window.addEventListener('hashchange', route);
route();

// Hors ligne + mise à jour. Pas de service worker en local (localhost) pour
// toujours voir la dernière version pendant le développement, sauf avec ?sw.
const local = ['localhost', '127.0.0.1'].includes(location.hostname) && !location.search.includes('sw');
if ('serviceWorker' in navigator && !local) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) return;
    // Nouvelle version : on recharge, mais jamais au milieu d'un exercice ni pendant que les sons jouent.
    if (isTab(currentPath()) && !document.body.classList.contains('immersive') && !mixer.playing) location.reload();
    else reloadPending = true;
  });
}
navigator.storage?.persist?.().catch(() => {});
