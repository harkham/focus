// Veille : des lettres défilent ; il faut toucher uniquement quand la lettre cible apparaît.
// La cible change régulièrement : l'ancienne continue de passer et il ne faut plus y toucher.
// Entraîne l'attention soutenue (rester vigilant quand il ne se passe presque rien) et le fait de
// lâcher une consigne pour se reconcentrer sur la suivante.
import { h, countdown, flash, waitUntil } from '../ui.js';
import { sfx, buzz, tone } from '../audio.js';
import { bounded } from '../gauge.js';

export const MAX_LEVEL = 10;
export const HIDE_FROM = 6; // à partir de ce niveau, le rappel de la cible disparaît : il faut la garder en tête
export const JITTER = 100; // intervalle irrégulier (± ms) : impossible de se caler sur un rythme
const ANNOUNCE = 1600; // durée d'affichage d'une nouvelle cible (ms)
const AFTER_ANNOUNCE = 600; // respiration avant que le flux reprenne (ms)
export const LETTERS = 'ABCDEFGHJKLMNPRSTUVXYZ';

// Par niveau : rythme (une lettre toutes les `every` ms), durée d'affichage d'une lettre (ms),
// rareté des cibles (une lettre sur `targetEvery`) et nombre de lettres entre deux changements de cible.
export const params = level => ({
  every: 1300 - (level - 1) * 70,
  show: 650 - (level - 1) * 40,
  targetEvery: 5 + Math.floor(level / 3),
  block: [22 - level, 30 - level],
});

const rand = n => Math.floor(Math.random() * n);
const pick = exclude => {
  for (;;) {
    const l = LETTERS[rand(LETTERS.length)];
    if (!exclude.includes(l)) return l;
  }
};

// Nouvelle cible : jamais la cible actuelle ni la précédente.
export const nextTarget = (target, old) => pick([target, old]);

// Nombre de lettres avant le prochain changement de cible.
export function blockLength(level) {
  const [min, max] = params(level).block;
  return min + rand(max - min + 1);
}

// Prochaine lettre du flux : la cible, l'ancienne cible (le piège, aussi fréquent que la cible)
// ou une lettre quelconque. Jamais deux fois la même lettre de suite.
export function nextLetter(level, target, old, prev) {
  const f = 1 / params(level).targetEvery;
  const p = f / (1 - f); // compense l'interdiction des doublons : on obtient bien une cible sur `targetEvery`
  const r = Math.random();
  if (r < p) {
    if (prev !== target) return target;
  } else if (r < 2 * p) {
    if (old && prev !== old) return old;
  }
  return pick([target, old, prev]);
}

const mean = a => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null);

export const veille = {
  id: 'veille',
  icon: 'veille',
  title: 'Veille',
  subtitle: 'Une cible qui change',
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
      'Des lettres défilent une à une. Une seule compte : ta cible, annoncée au départ.',
      'Touche l’écran (ou appuie sur Espace) uniquement quand la cible apparaît. Les autres lettres ne demandent rien.',
      'Régulièrement, la cible change. L’ancienne continue de passer : il faut la lâcher et ne plus y toucher.',
      level >= HIDE_FROM
        ? 'À ce niveau, la cible n’est plus rappelée à l’écran : garde-la en tête jusqu’au prochain changement.'
        : 'La cible du moment reste rappelée sous le cadran.',
      `${o.duree} min sans pause. La jauge monte à chaque cible repérée ou ancienne cible ignorée et chute à chaque erreur. Pleine : les lettres vont plus vite et la cible change plus souvent. Vide : l’inverse.`,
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

    // Rappel de la cible : sous le cadran, pour ne pas se retrouver sous la bulle « Niveau supérieur » en haut.
    const chipLetter = h('strong');
    const chip = h('p', { class: 'vg-target' }, h('span'), chipLetter);
    const letter = h('div', { class: 'vg-letter' });
    const cap = h('span', { class: 'vg-cap' });
    const dial = h('div', { class: 'vg-dial' }, letter, h('span', { class: 'vg-fix' }), cap);
    const wrap = h('div', { class: 'vg-wrap' }, dial, chip);
    body.append(wrap);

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
    const start = performance.now();
    let t = start, prev = null, target = null, old = null, left = 0, switches = -1;

    // Le rappel disparaît aux niveaux élevés (et revient si on redescend).
    const remind = () => {
      const hidden = g.level >= HIDE_FROM;
      chip.firstChild.textContent = hidden ? 'Cible en mémoire' : 'Cible';
      chipLetter.textContent = hidden ? '' : target;
      chip.classList.add('on');
    };

    // Annonce la cible dans le cadran, puis laisse un court silence avant de relancer le flux.
    async function announce() {
      old = target;
      target = nextTarget(target, old);
      switches++;
      prev = null;
      left = blockLength(g.level);
      chip.classList.remove('on');
      cap.textContent = old ? 'Nouvelle cible' : 'Ta cible';
      letter.textContent = target;
      dial.classList.add('announce');
      tone(784, { dur: 0.1, vol: 0.08 });
      tone(1175, { dur: 0.16, vol: 0.08, delay: 0.09 });
      buzz(20);
      await waitUntil(t + ANNOUNCE, signal);
      dial.classList.remove('announce');
      letter.textContent = '';
      cap.textContent = '';
      remind();
      t += ANNOUNCE + AFTER_ANNOUNCE;
      await waitUntil(t, signal);
    }

    while (t - start < total) {
      if (left-- <= 0) { await announce(); continue; }
      const { every, show } = params(g.level);
      remind();
      const value = nextLetter(g.level, target, old, prev);
      // Cible : la lettre du moment. Piège : l'ancienne cible, qu'il faut laisser passer.
      const item = { letter: value, target: value === target, lure: value === old, at: t - start, rt: null };
      log.push(item);
      setProgress((t - start) / total);
      letter.textContent = value;
      item.onset = performance.now();
      cur = item;
      await waitUntil(t + show, signal);
      letter.textContent = '';
      t += every + rand(2 * JITTER + 1) - JITTER;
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
    chip.classList.remove('on');

    const targets = log.filter(x => x.target);
    const hits = targets.filter(x => x.rt != null);
    const fa = log.filter(x => !x.target && x.rt != null).length;
    const lures = log.filter(x => x.lure);
    const oldTaps = lures.filter(x => x.rt != null).length;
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
          : oldTaps && oldTaps >= fa - oldTaps
            ? 'L’ancienne cible t’a encore attiré. Au changement, prends une seconde pour la lâcher vraiment.'
            : fa > targets.length - hits.length
              ? 'Quelques touches trop rapides : attends d’avoir reconnu la lettre avant de toucher.'
              : 'Belle constance du début à la fin, changements compris. On garde ce niveau pour consolider.';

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
        ['Anciennes cibles ignorées', `${lures.length - oldTaps} / ${lures.length}`],
        ['Changements de cible', Math.max(0, switches)],
        ['Temps de réaction moyen', hits.length ? `${mean(hits.map(x => x.rt))} ms` : '–'],
        maxLevel > level && ['Niveau le plus haut atteint', maxLevel],
      ].filter(Boolean),
      data: { letters: log.length, targets: targets.length, hits: hits.length, fa, oldTaps, switches: Math.max(0, switches), lateMisses, earlyMisses, rt: mean(hits.map(x => x.rt)), maxLevel },
    };
  },
};
