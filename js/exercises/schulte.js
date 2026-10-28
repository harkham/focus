// Table de Schulte : retrouver les nombres dans l'ordre en gardant les yeux sur le centre.
// Élargit le champ d'attention (vision périphérique) et entraîne la recherche visuelle.
import { h, countdown, flash, wait, until } from '../ui.js';
import { sfx } from '../audio.js';
import { bounded } from '../gauge.js';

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
      `${GRIDS} grilles. Une grille rapide remplit la jauge : la suivante est plus grande. Lente : elle rétrécit.`,
    ];
  },

  record(sessions) {
    const best = Math.max(0, ...sessions.map(s => s.score));
    return best ? `Meilleur rythme : ${best} nombres/min` : null;
  },
  describeSession: s => `${s.data?.maxLevel ?? s.level} × ${s.data?.maxLevel ?? s.level}, ${s.score} nombres/min`,
  perf: s => s.score,
  minutes: () => 1.5,

  async run({ body, setProgress, setInfo, signal, level, gauge }) {
    // Une grille rapide remplit la jauge (grille suivante plus grande), une lente la vide.
    const g = gauge({ level, step: bounded(MIN_SIZE, MAX_SIZE), size: 2, up: 1, down: 1 });
    const status = h('p', { class: 'stage-status sc-status' });
    const target = h('strong', { class: 'sc-target' });
    const grid = h('div', { class: 'sc-grid' });
    // Repère central : un point au croisement des cases (grille paire) ou la case du milieu (grille impaire).
    const dot = h('span', { class: 'sc-dot' });
    body.append(status, h('div', { class: 'sc-wrap' }, h('div', { class: 'sc-board' }, grid, dot)));

    let onTap = null;
    grid.addEventListener('pointerdown', e => {
      const cell = e.target.closest('.sc-cell');
      if (!cell) return;
      e.preventDefault();
      onTap?.(cell);
    }, { signal });

    await countdown(body, signal);
    const played = []; // { size, time } par grille
    let errors = 0;
    for (let k = 0; k < GRIDS; k++) {
      const size = g.level;
      const count = size * size;
      setInfo(`Grille ${k + 1} / ${GRIDS}`);
      grid.style.setProperty('--n', size);
      dot.hidden = size % 2 === 1;
      const mid = size % 2 ? (count - 1) / 2 : -1;
      grid.replaceChildren(...makeGrid(size).map((n, i) => h('button', { type: 'button', class: `sc-cell${i === mid ? ' mid' : ''}`, 'data-n': n }, n)));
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
          setProgress((k + want / count) / GRIDS);
          if (++want > count) { onTap = null; done(); return; }
          target.textContent = want;
        };
      });
      const time = (performance.now() - t0) / 1000;
      played.push({ size, time });
      grid.classList.add('done');
      sfx.good();
      status.textContent = `Grille terminée en ${fmt(time)}`;
      const next = nextSize(size, time / count);
      if (next > size) g.hit();
      else if (next < size) g.miss();
      await wait(k + 1 < GRIDS ? 1500 : 900, signal);
    }
    setProgress(1);

    const total = played.reduce((a, p) => a + p.time, 0);
    const numbers = played.reduce((a, p) => a + p.size * p.size, 0);
    const score = Math.round((60 * numbers) / total);
    const end = g.level;
    const maxLevel = Math.max(...played.map(p => p.size), end);
    const message = end > level
      ? `Très rapide : la grille a grandi jusqu’à ${end} × ${end}.`
      : end < level
        ? `On repasse en ${end} × ${end} pour gagner en aisance. Garde bien les yeux au centre.`
        : 'Bon rythme. Essaie de moins bouger les yeux pour aller encore plus vite.';
    const best = played.reduce((a, p) => (p.time / (p.size * p.size) < a.time / (a.size * a.size) ? p : a));

    return {
      level,
      nextLevel: end,
      score,
      headline: String(score),
      headlineSub: 'nombres trouvés par minute',
      message,
      lines: [
        ['Grilles', played.map(p => `${p.size} × ${p.size}`).join(', ')],
        ['Meilleure grille', `${fmt(best.time)} en ${best.size} × ${best.size}`],
        ['Erreurs', errors],
      ],
      data: { grids: played.map(p => ({ size: p.size, time: Math.round(p.time * 10) / 10 })), errors, maxLevel },
    };
  },
};
