// Go / No-Go : toucher vite quand un rond apparaît, se retenir devant un carré.
// Entraîne l'inhibition, c'est-à-dire freiner un geste devenu automatique.
import { h, countdown, flash, waitUntil } from '../ui.js';
import { sfx, buzz } from '../audio.js';
import { bounded } from '../gauge.js';

export const MAX_LEVEL = 10;
const TRIALS = 60;
const NOGO = 15; // un quart de carrés : le réflexe de toucher devient automatique
const ROUNDED_FROM = 6; // à partir de ce niveau, le carré prend la couleur du rond et des coins arrondis

const rand = n => Math.floor(Math.random() * n);

// Rythme par niveau : durée d'affichage d'une forme et pause avant la suivante (ms).
export const pace = level => ({ show: 700 - (level - 1) * 45, gap: 1000 - (level - 1) * 55 });

// Suite d'essais : `nogo` carrés parmi `n`, jamais plus de deux carrés d'affilée,
// et des ronds pour les trois premiers essais (le temps de prendre le rythme).
export function makeTrials(n, nogo) {
  for (;;) {
    const t = Array.from({ length: n }, (_, i) => (i < nogo ? 'nogo' : 'go'));
    for (let i = n - 1; i > 0; i--) {
      const j = rand(i + 1);
      [t[i], t[j]] = [t[j], t[i]];
    }
    const ok = t.slice(0, 3).every(x => x === 'go') && !t.some((x, i) => x === 'nogo' && t[i - 1] === 'nogo' && t[i - 2] === 'nogo');
    if (ok) return t;
  }
}

const mean = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const sd = a => Math.sqrt(mean(a.map(x => (x - mean(a)) ** 2)));

export const gonogo = {
  id: 'gonogo',
  icon: 'gonogo',
  title: 'Go / No-Go',
  subtitle: 'Freiner le réflexe',
  options: [],
  defaults: {},
  levelKey: () => 'gonogo',
  defaultLevel: () => 1,
  levelName: 'Rythme',
  formatLevel: n => `rythme ${n}`,

  howTo(o, level) {
    return [
      'Des formes apparaissent une à une au centre de l’écran.',
      'Un rond : touche l’écran le plus vite possible (ou appuie sur Espace).',
      level >= ROUNDED_FROM
        ? 'Un carré : ne touche pas. À ce rythme, il a la même couleur que le rond et des coins arrondis : regarde bien la forme.'
        : 'Un carré : ne touche pas. C’est le réflexe de toucher qu’on apprend à freiner.',
      'La jauge en haut monte à chaque bonne réaction et chute à chaque erreur. Pleine : le rythme accélère tout de suite. Vide : il ralentit.',
    ];
  },

  record(sessions) {
    const best = Math.max(0, ...sessions.map(s => s.data?.maxLevel ?? s.level));
    return best ? `Rythme le plus rapide : ${best}` : null;
  },
  describeSession: s => `rythme ${s.data?.maxLevel ?? s.level}, ${s.score} %`,
  perf: s => (s.data?.maxLevel ?? s.level) + s.score / 100,
  minutes: (o, level) => (TRIALS * (pace(level).show + pace(level).gap)) / 60000,

  async run({ body, setProgress, signal, level, gauge }) {
    const trials = makeTrials(TRIALS, NOGO);
    // Environ 80 % de bonnes réactions pour se stabiliser (+1 / −4).
    const g = gauge({ level, step: bounded(1, MAX_LEVEL), size: 12, up: 1, down: 4 });
    let maxLevel = level;
    const record = ok => { ok ? g.hit() : g.miss(); maxLevel = Math.max(maxLevel, g.level); };

    const status = h('p', { class: 'stage-status' }, 'Touche dès que tu vois un rond');
    const shape = h('div', { class: 'gng-shape', hidden: true });
    const wrap = h('div', { class: 'gng-wrap' }, h('span', { class: 'gng-fix' }, '+'), shape);
    body.append(status, wrap);

    const resp = Array(TRIALS).fill(null); // temps de réaction (ms) ou null si pas de réponse
    const onsets = [];
    let cur = -1;

    function respond() {
      if (cur < 0 || resp[cur] != null) return;
      resp[cur] = performance.now() - onsets[cur];
      if (trials[cur] === 'go') {
        flash(shape, 'hit', 220);
        record(true);
      } else {
        flash(wrap, 'oops', 500);
        sfx.bad();
        record(false);
      }
    }
    body.addEventListener('pointerdown', e => { e.preventDefault(); respond(); }, { signal });
    document.addEventListener('keydown', e => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); respond(); }
    }, { signal });

    await countdown(body, signal);
    status.textContent = '';
    let t = performance.now();
    for (let i = 0; i < TRIALS; i++) {
      const { show, gap } = pace(g.level);
      wrap.classList.toggle('rounded', g.level >= ROUNDED_FROM);
      cur = i;
      setProgress(i / TRIALS);
      shape.className = `gng-shape ${trials[i]}`;
      shape.hidden = false;
      onsets[i] = performance.now();
      await waitUntil(t + show, signal);
      shape.hidden = true;
      if (trials[i] === 'go' && resp[i] == null) buzz(8); // petit rappel discret d'un rond manqué (Android)
      t += show + gap + rand(301) - 150; // intervalle légèrement irrégulier : impossible d'anticiper
      await waitUntil(t, signal);
      cur = -1;
      // Sans réponse : rond manqué (erreur) ou carré bien évité (réussite).
      if (resp[i] == null) record(trials[i] === 'nogo');
    }
    cur = -1;
    setProgress(1);

    let hits = 0, misses = 0, fa = 0, cr = 0;
    const rts = [];
    trials.forEach((kind, i) => {
      if (kind === 'go') {
        if (resp[i] != null) { hits++; rts.push(resp[i]); } else misses++;
      } else if (resp[i] != null) fa++;
      else cr++;
    });
    const score = Math.round((100 * (hits + cr)) / TRIALS);
    const next = g.level;
    const message = next > level
      ? `Très bonne maîtrise : du rythme ${level} au rythme ${next} pendant l’exercice.`
      : next < level
        ? `On ralentit un peu (rythme ${next}). Se retenir est difficile, c’est exactement ce qui s’entraîne ici.`
        : fa > misses
          ? 'Quelques réflexes trop rapides sur les carrés : laisse-toi une fraction de seconde pour vérifier.'
          : 'Bon contrôle. On garde ce rythme pour consolider.';

    return {
      level,
      nextLevel: next,
      score,
      headline: `${score} %`,
      headlineSub: 'de bonnes réactions',
      message,
      lines: [
        ['Ronds touchés', `${hits} / ${TRIALS - NOGO}`],
        ['Carrés touchés par réflexe', `${fa} / ${NOGO}`],
        ['Temps de réaction moyen', rts.length ? `${Math.round(mean(rts))} ms` : '–'],
        ['Régularité (écart moyen)', rts.length > 1 ? `± ${Math.round(sd(rts))} ms` : '–'],
        maxLevel > level && ['Rythme le plus rapide atteint', maxLevel],
      ].filter(Boolean),
      data: { hits, misses, fa, cr, rt: Math.round(mean(rts)), rtSd: Math.round(sd(rts)), maxLevel },
    };
  },
};
