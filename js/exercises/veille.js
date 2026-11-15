// Veille : des lettres défilent ; il faut toucher uniquement quand une lettre cible apparaît.
// Les cibles changent régulièrement : l'ancienne continue de passer et il ne faut plus y toucher.
// En montant de niveau, on garde deux puis trois cibles en tête, et le flux accélère un peu.
// Entraîne l'attention soutenue (rester vigilant quand il ne se passe presque rien) et le fait de
// lâcher une consigne pour se reconcentrer sur la suivante.
import { h, countdown, flash, waitUntil } from '../ui.js';
import { sfx, buzz, tone } from '../audio.js';
import { bounded } from '../gauge.js';

export const MAX_LEVEL = 10;
export const HIDE_FROM = 9; // à partir de ce niveau, le rappel des cibles disparaît : il faut les garder en tête
export const JITTER = 100; // intervalle irrégulier (± ms) : impossible de se caler sur un rythme
export const TARGET_EVERY = 5; // une lettre sur cinq est une cible, quel que soit leur nombre
export const LURE_EVERY = 7; // une lettre sur sept est l'ancienne cible, le piège
const ANNOUNCE = 1600; // durée d'affichage d'une nouvelle cible (ms)
const AFTER_ANNOUNCE = 600; // respiration avant que le flux reprenne (ms)
export const LETTERS = 'ABCDEFGHJKLMNPRSTUVXYZ';

// Par niveau : nombre de cibles à surveiller à la fois, rythme (une lettre toutes les `every` ms),
// durée d'affichage d'une lettre (ms) et nombre de lettres entre deux changements de cible.
export const params = level => ({
  count: level <= 3 ? 1 : level <= 6 ? 2 : 3,
  every: 1300 - (level - 1) * 50,
  show: 650 - (level - 1) * 25,
  block: [22 - level, 30 - level],
});

const rand = n => Math.floor(Math.random() * n);
const pick = exclude => {
  for (;;) {
    const l = LETTERS[rand(LETTERS.length)];
    if (!exclude.includes(l)) return l;
  }
};

// Nouvelle cible : jamais une cible en cours ni celle qu'on vient d'abandonner.
export const nextTarget = (targets, old) => pick([...targets, old]);

// Nombre de lettres avant le prochain changement de cible.
export function blockLength(level) {
  const [min, max] = params(level).block;
  return min + rand(max - min + 1);
}

// Prochaine lettre du flux : une des cibles, l'ancienne cible (le piège) ou une lettre quelconque.
// Jamais deux fois la même lettre de suite.
export function nextLetter(targets, old, prev) {
  // Une lettre ne peut pas se suivre elle-même : on compense pour garder les fréquences annoncées.
  const noRepeat = f => f / (1 - f);
  const p = targets.length > 1 ? 1 / TARGET_EVERY : noRepeat(1 / TARGET_EVERY);
  const q = noRepeat(1 / LURE_EVERY);
  const r = Math.random();
  if (r < p) {
    const free = targets.filter(l => l !== prev);
    if (free.length) return free[rand(free.length)];
  } else if (r < p + q) {
    if (old && prev !== old) return old;
  }
  return pick([...targets, old, prev]);
}

const mean = a => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null);

export const veille = {
  id: 'veille',
  icon: 'veille',
  title: 'Veille',
  subtitle: 'Des cibles qui changent',
  options: [
    { key: 'duree', label: 'Durée', choices: [{ value: '2', label: '2 min' }, { value: '3', label: '3 min' }, { value: '5', label: '5 min' }] },
  ],
  defaults: { duree: '3' },
  levelKey: () => 'veille',
  defaultLevel: () => 1,
  levelName: 'Niveau',
  formatLevel: n => `niveau ${n}`,

  howTo(o, level) {
    const n = params(level).count;
    return [
      n > 1
        ? `Des lettres défilent une à une. ${n === 2 ? 'Deux' : 'Trois'} comptent : tes cibles, annoncées au départ.`
        : 'Des lettres défilent une à une. Une seule compte : ta cible, annoncée au départ.',
      n > 1
        ? 'Touche l’écran (ou appuie sur Espace) uniquement quand l’une de tes cibles apparaît. Les autres lettres ne demandent rien.'
        : 'Touche l’écran (ou appuie sur Espace) uniquement quand la cible apparaît. Les autres lettres ne demandent rien.',
      n > 1
        ? 'Régulièrement, une cible en remplace une autre. L’ancienne continue de passer : il faut la lâcher et ne plus y toucher, tout en gardant les autres.'
        : 'Régulièrement, la cible change. L’ancienne continue de passer : il faut la lâcher et ne plus y toucher.',
      level >= HIDE_FROM
        ? 'À ce niveau, les cibles ne sont plus rappelées à l’écran : garde-les en tête.'
        : n > 1 ? 'Les cibles du moment restent rappelées sous le cadran.' : 'La cible du moment reste rappelée sous le cadran.',
      `${o.duree} min sans pause. La jauge monte à chaque cible repérée ou ancienne cible ignorée et chute à chaque erreur. Pleine : les lettres vont un peu plus vite, et une cible s’ajoute aux niveaux 4 et 7. Vide : l’inverse.`,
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

    // Rappel des cibles : sous le cadran, pour ne pas se retrouver sous la bulle « Niveau supérieur » en haut.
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
    let t = start, prev = null, old = null, left = 0, switches = 0, maxTargets = 0, starting = true;
    const targets = []; // cibles en cours, de la plus ancienne à la plus récente

    // Le rappel disparaît aux niveaux élevés (et revient si on redescend).
    const remind = () => {
      const hidden = g.level >= HIDE_FROM;
      const word = targets.length > 1 ? 'Cibles' : 'Cible';
      chip.firstChild.textContent = hidden ? `${word} en mémoire` : word;
      chipLetter.textContent = hidden ? '' : targets.join(' ');
      chip.classList.add('on');
    };

    // Montre une lettre dans le cadran avec sa légende, puis laisse un court silence avant de relancer le flux.
    async function present(value, text, drop = false) {
      prev = null;
      chip.classList.remove('on');
      cap.textContent = text;
      letter.textContent = value;
      dial.classList.add(drop ? 'drop' : 'announce');
      if (drop) tone(392, { dur: 0.18, vol: 0.08 });
      else {
        tone(784, { dur: 0.1, vol: 0.08 });
        tone(1175, { dur: 0.16, vol: 0.08, delay: 0.09 });
      }
      buzz(20);
      await waitUntil(t + ANNOUNCE, signal);
      dial.classList.remove('announce', 'drop');
      letter.textContent = '';
      cap.textContent = '';
      remind();
      t += ANNOUNCE + AFTER_ANNOUNCE;
      await waitUntil(t, signal);
    }

    // Changement de cible. Selon le niveau du moment : une cible s'ajoute, la plus ancienne est
    // retirée, ou (le cas courant) la plus ancienne est remplacée. Celle qui part devient le piège.
    async function change() {
      const want = params(g.level).count;
      if (!starting) switches++;
      if (targets.length < want) {
        const l = nextTarget(targets, old);
        targets.push(l);
        await present(l, !starting ? 'Cible en plus' : want > 1 ? `Cible ${targets.length} sur ${want}` : 'Ta cible');
      } else if (targets.length > want) {
        old = targets.shift();
        await present(old, 'On l’oublie', true);
      } else {
        const gone = targets.shift();
        const l = nextTarget([...targets, gone], old);
        old = gone;
        targets.push(l);
        await present(l, want > 1 ? `Remplace ${gone}` : 'Nouvelle cible');
      }
      maxTargets = Math.max(maxTargets, targets.length);
      left = blockLength(g.level);
    }

    while (targets.length < params(g.level).count) await change();
    starting = false;

    while (t - start < total) {
      if (left-- <= 0) { await change(); continue; }
      const { every, show } = params(g.level);
      remind();
      const value = nextLetter(targets, old, prev);
      // Cible : une des lettres du moment. Piège : la dernière cible abandonnée, qu'il faut laisser passer.
      const item = { letter: value, target: targets.includes(value), lure: value === old, at: t - start, rt: null };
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

    const shown = log.filter(x => x.target);
    const hits = shown.filter(x => x.rt != null);
    const fa = log.filter(x => !x.target && x.rt != null).length;
    const lures = log.filter(x => x.lure);
    const oldTaps = lures.filter(x => x.rt != null).length;
    const half = (from, to) => {
      const part = shown.filter(x => x.at >= from && x.at < to);
      return part.length ? `${part.filter(x => x.rt != null).length} / ${part.length}` : '–';
    };
    const lateMisses = shown.filter(x => x.rt == null && x.at >= total / 2).length;
    const earlyMisses = shown.length - hits.length - lateMisses;
    // Cibles repérées, pénalisées par les touches à tort.
    const score = shown.length + fa ? Math.round((100 * hits.length) / (shown.length + fa)) : 100;
    const next = g.level;
    const message = next > level
      ? `Vigilance solide : du niveau ${level} au niveau ${next} pendant l’exercice.`
      : next < level
        ? `On redescend au niveau ${next}. Rester attentif quand rien ne se passe est difficile, c’est exactement ce qui s’entraîne ici.`
        : lateMisses > earlyMisses
          ? 'L’attention a un peu baissé sur la fin : c’est le moment précis où l’exercice travaille.'
          : oldTaps && oldTaps >= fa - oldTaps
            ? 'L’ancienne cible t’a encore attiré. Au changement, prends une seconde pour la lâcher vraiment.'
            : fa > shown.length - hits.length
              ? 'Quelques touches trop rapides : attends d’avoir reconnu la lettre avant de toucher.'
              : 'Belle constance du début à la fin, changements compris. On garde ce niveau pour consolider.';

    return {
      level,
      nextLevel: next,
      score,
      headline: `${hits.length} / ${shown.length}`,
      headlineSub: shown.length > 1 ? 'cibles repérées' : 'cible repérée',
      message,
      lines: [
        ['Cibles, première moitié', half(0, total / 2)],
        ['Cibles, seconde moitié', half(total / 2, Infinity)],
        ['Touches à tort', fa],
        ['Anciennes cibles ignorées', `${lures.length - oldTaps} / ${lures.length}`],
        ['Changements de cible', switches],
        maxTargets > 1 && ['Cibles à la fois', maxTargets],
        ['Temps de réaction moyen', hits.length ? `${mean(hits.map(x => x.rt))} ms` : '–'],
        maxLevel > level && ['Niveau le plus haut atteint', maxLevel],
      ].filter(Boolean),
      data: { letters: log.length, targets: shown.length, hits: hits.length, fa, oldTaps, switches, maxTargets, lateMisses, earlyMisses, rt: mean(hits.map(x => x.rt)), maxLevel },
    };
  },
};
