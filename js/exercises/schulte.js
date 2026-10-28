// Table de Schulte : retrouver les nombres dans l'ordre en gardant les yeux sur le centre.
// Élargit le champ d'attention (vision périphérique) et entraîne la recherche visuelle.
import { h, countdown, flash, wait, until } from '../ui.js';
import { sfx } from '../audio.js';

export const MIN_SIZE = 3;
export const MAX_SIZE = 7;
const GRIDS = 3;
// Temps moyen par nombre (s) : en dessous, la grille grandit ; au-dessus, elle rétrécit.
const FAST = 1.2;
const SLOW = 2.5;

const rand = n => Math.floor(Math.random() * n);

// Nombres de 1 à size² dans un ordre aléatoire.
export function makeGrid(size) {
  const a = Array.from({ length: size * size }, (_, i) => i + 1);
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Taille de la prochaine grille selon le temps moyen par nombre.
export function nextSize(size, secondsPerNumber) {
  if (secondsPerNumber <= FAST) return Math.min(MAX_SIZE, size + 1);
  if (secondsPerNumber > SLOW) return Math.max(MIN_SIZE, size - 1);
  return size;
}

const fmt = s => `${s.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`;

export const schulte = {
  id: 'schulte',
  icon: 'schulte',
  title: 'Schulte',
  subtitle: 'Vision périphérique',
  options: [],
  defaults: {},
  levelKey: () => 'schulte',
  defaultLevel: () => 4,
  levelName: 'Grille',
  formatLevel: n => `${n} × ${n}`,

  howTo(o, size) {
    return [
      `Une grille de ${size} × ${size} cases contient les nombres de 1 à ${size * size} dans le désordre.`,
      'Touche-les dans l’ordre, le plus vite possible.',
      'Garde les yeux sur le point central : trouve les nombres avec ta vision périphérique, sans balayer la grille du regard.',
      `${GRIDS} grilles. Rapide : la grille grandit. Lent : elle rétrécit.`,
    ];
  },

  record(sessions) {
    const best = Math.max(0, ...sessions.map(s => s.score));
    return best ? `Meilleur rythme : ${best} nombres/min` : null;
  },
  describeSession: s => `${s.level} × ${s.level}, ${s.score} nombres/min`,
  perf: s => s.score,
  minutes: () => 1.5,

  async run({ body, setProgress, setInfo, signal, level: size }) {
    const count = size * size;
    const status = h('p', { class: 'stage-status sc-status' });
    const target = h('strong', { class: 'sc-target' });
    const grid = h('div', { class: 'sc-grid', style: `--n:${size}` });
    // Repère central : un point au croisement des cases (grille paire) ou la case du milieu (grille impaire).
    body.append(status, h('div', { class: 'sc-wrap' }, h('div', { class: 'sc-board' }, grid, size % 2 === 0 && h('span', { class: 'sc-dot' }))));

    let onTap = null;
    grid.addEventListener('pointerdown', e => {
      const cell = e.target.closest('.sc-cell');
      if (!cell) return;
      e.preventDefault();
      onTap?.(cell);
    }, { signal });

    await countdown(body, signal);
    const times = [];
    let errors = 0;
    for (let g = 0; g < GRIDS; g++) {
      setInfo(`Grille ${g + 1} / ${GRIDS}`);
      const numbers = makeGrid(size);
      const mid = size % 2 ? (count - 1) / 2 : -1;
      grid.replaceChildren(...numbers.map((n, i) => h('button', { type: 'button', class: `sc-cell${i === mid ? ' mid' : ''}`, 'data-n': n }, n)));
      grid.classList.remove('done');
      let want = 1;
      status.replaceChildren('Cherche le ', target);
      target.textContent = want;
      const t0 = performance.now();
      await until(signal, done => {
        onTap = cell => {
          if (Number(cell.dataset.n) !== want) {
            errors++;
            flash(cell, 'bad', 350);
            return;
          }
          cell.classList.add('found');
          setProgress((g + want / count) / GRIDS);
          if (++want > count) { onTap = null; done(); return; }
          target.textContent = want;
        };
      });
      times.push((performance.now() - t0) / 1000);
      grid.classList.add('done');
      sfx.good();
      status.textContent = `Grille terminée en ${fmt(times.at(-1))}`;
      await wait(g + 1 < GRIDS ? 1300 : 900, signal);
    }
    setProgress(1);

    const total = times.reduce((a, b) => a + b, 0);
    const perNumber = total / (count * GRIDS);
    const next = nextSize(size, perNumber);
    const score = Math.round((60 * count * GRIDS) / total);
    const message = next > size
      ? `Très rapide : prochaine grille en ${next} × ${next}.`
      : next < size
        ? `On repasse en ${next} × ${next} pour gagner en aisance. Garde bien les yeux au centre.`
        : 'Bon rythme. Essaie de moins bouger les yeux pour aller encore plus vite.';

    return {
      level: size,
      nextLevel: next,
      score,
      headline: fmt(total / GRIDS),
      headlineSub: `en moyenne par grille de ${size} × ${size}`,
      message,
      lines: [
        ['Meilleure grille', fmt(Math.min(...times))],
        ['Erreurs', errors],
        ['Rythme', `${score} nombres/min`],
      ],
      data: { times: times.map(t => Math.round(t * 10) / 10), errors },
    };
  },
};
