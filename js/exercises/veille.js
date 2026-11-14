// Veille : des lettres défilent lentement ; il faut toucher uniquement quand un X suit un A.
// Entraîne l'attention soutenue : rester vigilant dans la durée alors qu'il ne se passe presque rien.
import { h, countdown, flash, waitUntil } from '../ui.js';
import { sfx, buzz } from '../audio.js';
import { bounded } from '../gauge.js';

export const MAX_LEVEL = 10;
const EVERY = 1300; // une lettre toutes les 1,3 s environ
const LOOKALIKE_FROM = 6; // à partir de ce niveau, des lettres qui ressemblent au X se glissent dans le flux
const FILLERS = 'BCDEFGHJLMNPRSTU';
const LOOKALIKES = 'KYV';

// Par niveau : durée d'affichage d'une lettre (ms) et rareté des cibles (une lettre sur `targetEvery`).
export const params = level => ({ show: 650 - (level - 1) * 40, targetEvery: 4 + level });

const rand = n => Math.floor(Math.random() * n);
const filler = level => (level >= LOOKALIKE_FROM && Math.random() < 0.35
  ? LOOKALIKES[rand(LOOKALIKES.length)]
  : FILLERS[rand(FILLERS.length)]);

// Prochaines lettres du flux (une ou deux) : une cible « A puis X », un piège (A suivi d'une autre
// lettre, ou X sans A juste avant ; autant de pièges que de cibles) ou une lettre quelconque.
export function nextEvent(level) {
  const f = 1 / params(level).targetEvery;
  const target = f / (1 - 2 * f); // probabilité qui donne bien une cible toutes les `targetEvery` lettres
  const r = Math.random();
  if (r < target) return ['A', 'X'];
  if (r < target * 1.5) return ['A', filler(level)];
  if (r < target * 2) return [filler(level), 'X'];
  return [filler(level)];
}

const mean = a => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null);

export const veille = {
  id: 'veille',
  icon: 'veille',
  title: 'Veille',
  subtitle: 'Tenir dans la durée',
  options: [
    { key: 'duree', label: 'Durée', choices: [{ value: '2', label: '2 min' }, { value: '3', label: '3 min' }, { value: '5', label: '5 min' }] },
  ],
  defaults: { duree: '3' },
  levelKey: () => 'veille',
  defaultLevel: () => 1,
  levelName: 'Niveau',
  formatLevel: n => `niveau ${n}`,

  howTo(o, level) {
    return [
      'Des lettres défilent une à une, lentement. La plupart ne demandent rien.',
      'Touche l’écran (ou appuie sur Espace) uniquement quand un X arrive juste après un A.',
      level >= LOOKALIKE_FROM
        ? 'Un X sans A juste avant, un A suivi d’une autre lettre : ne touche pas. À ce niveau, des lettres qui ressemblent au X (K, Y, V) se glissent dans le flux.'
        : 'Un X sans A juste avant, un A suivi d’une autre lettre : ne touche pas.',
      `${o.duree} min sans pause. Les cibles sont rares : c’est rester attentif quand il ne se passe rien qui s’entraîne.`,
      'La jauge en haut monte à chaque cible repérée ou piège évité et chute à chaque erreur. Pleine : les cibles se font plus rares et les lettres plus brèves. Vide : l’inverse.',
    ];
  },

  record(sessions) {
    const best = Math.max(0, ...sessions.map(s => s.data?.maxLevel ?? s.level));
    return best ? `Plus haut niveau : ${best}` : null;
  },
  describeSession: s => `niveau ${s.data?.maxLevel ?? s.level}, ${s.score} %`,
  perf: s => (s.data?.maxLevel ?? s.level) + s.score / 100,
  minutes: o => Number(o.duree) || 3,

  async run({ body, setProgress, signal, opts, level, gauge }) {
    const total = (Number(opts.duree) || 3) * 60000;
    // Les événements sont rares : une seule erreur pèse lourd (+1 / −3).
    const g = gauge({ level, step: bounded(1, MAX_LEVEL), size: 10, up: 1, down: 3 });
    let maxLevel = level;
    const record = ok => { ok ? g.hit() : g.miss(); maxLevel = Math.max(maxLevel, g.level); };

    const status = h('p', { class: 'stage-status' }, 'Touche seulement quand un X suit un A');
    const letter = h('div', { class: 'vg-letter' });
    const dial = h('div', { class: 'vg-dial' }, letter, h('span', { class: 'vg-fix' }));
    const wrap = h('div', { class: 'vg-wrap' }, dial);
    body.append(status, wrap);

    const log = []; // { letter, target, lure, at, rt } pour chaque lettre affichée
    let cur = null;

    function respond() {
      if (!cur || cur.rt != null) return;
      cur.rt = performance.now() - cur.onset;
      if (cur.target) {
        flash(dial, 'hit', 400);
        sfx.good();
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
    const start = performance.now();
    const queue = [];
    let t = start, prev = null;
    while (t - start < total) {
      if (!queue.length) queue.push(...nextEvent(g.level));
      const value = queue.shift();
      // Cible : un X juste après un A. Piège : un X seul, ou la lettre qui suit un A sans être un X.
      const item = { letter: value, target: value === 'X' && prev === 'A', lure: (value === 'X') !== (prev === 'A'), at: t - start, rt: null };
      log.push(item);
      setProgress((t - start) / total);
      letter.textContent = value;
      item.onset = performance.now();
      cur = item;
      await waitUntil(t + params(g.level).show, signal);
      letter.textContent = '';
      t += EVERY + rand(201) - 100; // intervalle légèrement irrégulier : impossible de se caler sur un rythme
      await waitUntil(t, signal);
      cur = null;
      prev = value;
      if (item.rt != null) continue;
      if (item.target) {
        flash(dial, 'missed', 500); // cible manquée : le cadran le signale, sans bruit
        buzz(8);
        record(false);
      } else if (item.lure) record(true);
    }
    setProgress(1);

    const targets = log.filter(x => x.target);
    const hits = targets.filter(x => x.rt != null);
    const fa = log.filter(x => !x.target && x.rt != null).length;
    const lures = log.filter(x => x.lure);
    const half = (from, to) => {
      const part = targets.filter(x => x.at >= from && x.at < to);
      return part.length ? `${part.filter(x => x.rt != null).length} / ${part.length}` : '–';
    };
    const lateMisses = targets.filter(x => x.rt == null && x.at >= total / 2).length;
    const earlyMisses = targets.length - hits.length - lateMisses;
    // Cibles repérées, pénalisées par les touches à tort.
    const score = targets.length + fa ? Math.round((100 * hits.length) / (targets.length + fa)) : 100;
    const next = g.level;
    const message = next > level
      ? `Vigilance solide : du niveau ${level} au niveau ${next} pendant l’exercice.`
      : next < level
        ? `On redescend au niveau ${next}. Rester attentif quand rien ne se passe est difficile, c’est exactement ce qui s’entraîne ici.`
        : lateMisses > earlyMisses
          ? 'L’attention a un peu baissé sur la fin : c’est le moment précis où l’exercice travaille.'
          : fa > targets.length - hits.length
            ? 'Quelques touches trop rapides : attends de voir le X, et vérifie qu’un A le précédait.'
            : 'Belle constance du début à la fin. On garde ce niveau pour consolider.';

    return {
      level,
      nextLevel: next,
      score,
      headline: `${hits.length} / ${targets.length}`,
      headlineSub: targets.length > 1 ? 'cibles repérées' : 'cible repérée',
      message,
      lines: [
        ['Cibles, première moitié', half(0, total / 2)],
        ['Cibles, seconde moitié', half(total / 2, Infinity)],
        ['Touches à tort', fa],
        ['Pièges évités', `${lures.filter(x => x.rt == null).length} / ${lures.length}`],
        ['Temps de réaction moyen', hits.length ? `${mean(hits.map(x => x.rt))} ms` : '–'],
        maxLevel > level && ['Niveau le plus haut atteint', maxLevel],
      ].filter(Boolean),
      data: { letters: log.length, targets: targets.length, hits: hits.length, fa, lateMisses, earlyMisses, rt: mean(hits.map(x => x.rt)), maxLevel },
    };
  },
};
