// Accueil : la cible de la séance du jour en premier, puis les exercices en accès libre.
import { h, formatLong, focusTarget } from '../ui.js';
import { icon } from '../icons.js';
import { store, streak, dayKey } from '../store.js';
import { EXERCISES } from '../exercises/index.js';
import { planFor, planMinutes } from './seance.js';
import { soirTeaser, tonight } from '../soir.js';

function greeting() {
  const hr = new Date().getHours();
  if (hr < 5) return 'Bonne nuit';
  if (hr < 12) return 'Bonjour';
  if (hr < 18) return 'Bon après-midi';
  return 'Bonsoir';
}

export const isStandalone = () =>
  matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

export function homeScreen(root) {
  const today = dayKey();
  const doneToday = store.seances.some(s => s.day === today);
  const days = streak();
  // Avancement de la séance du jour : un anneau par exercice, plein une fois l'exercice fait.
  const seanceRuns = store.sessions.filter(s => s.day === today && s.seance);
  const plan = planFor();
  const steps = plan.filter(s => !s.warmup).map(({ ex }) => ({
    ex,
    f: doneToday || seanceRuns.some(s => s.ex === ex.id) ? 1 : 0,
  }));

  // Le soir, l'atterrissage passe avant tout le reste.
  const evening = tonight().evening;

  root.replaceChildren(h('div', { class: 'screen' },
    h('header', { class: 'home-head' },
      h('div', {},
        h('p', { class: 'date cap' }, formatLong(new Date())),
        h('h1', {}, greeting())),
      days > 0 && h('div', { class: 'streak', 'aria-label': `${days} jours d’affilée` },
        icon('flame', 18), h('strong', {}, days), days > 1 ? 'jours' : 'jour')),

    evening && soirTeaser(),

    h('a', { class: 'daily', href: '#/seance' },
      focusTarget(steps.map(s => ({ id: s.ex.id, f: s.f })), icon(doneToday ? 'check' : 'play', 34), { breathe: !doneToday }),
      h('div', { class: 'daily-text' },
        h('h2', {}, doneToday ? 'Séance faite, bravo' : 'Séance du jour'),
        h('p', {}, doneToday ? 'Tu peux en refaire une si tu en as envie.' : `Environ ${planMinutes(plan)} minutes, tout est guidé.`),
        h('ul', { class: 'daily-steps' }, steps.map(({ ex, f }) =>
          h('li', { class: `t-${ex.id}${f >= 1 ? ' full' : ''}` }, h('i'), ex.title, f >= 1 && icon('check', 16)))))),

    !evening && soirTeaser(),

    h('h2', { class: 'section-title' }, 'Exercices libres'),
    h('div', { class: 'tiles' }, EXERCISES.map(ex => {
      const opts = store.getOpts(ex.id, ex.defaults);
      const level = store.getLevel(ex.levelKey(opts), ex.defaultLevel(opts));
      return h('a', { class: `tile t-${ex.id}`, href: `#/ex/${ex.id}` },
        h('span', { class: 'tile-motif' }, icon(ex.icon, 140)),
        h('span', { class: 'tile-level' }, ex.formatLevel(level, opts)),
        h('span', { class: 'tile-title' }, ex.title),
        h('span', { class: 'tile-sub' }, ex.subtitle));
    })),

    !isStandalone() && h('a', { class: 'install-hint', href: '#/reglages' },
      'Installe l’app sur ton écran d’accueil : elle s’ouvrira en plein écran et tes données resteront à l’abri.'),
  ));
}
