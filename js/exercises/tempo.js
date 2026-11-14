// Tempo : laisser passer une durée donnée sans aucune horloge, puis l'arrêter au bon moment.
// Entraîne la perception du temps, souvent faussée quand l'attention décroche.
import { h, wait, until } from '../ui.js';
import { sfx } from '../audio.js';
import { bounded } from '../gauge.js';

const TRIALS = 6;
// Écart toléré autour de la durée demandée, par niveau (%).
export const TOLERANCES = [null, 25, 22, 19, 16, 14, 12, 10, 8, 7, 6, 5];
export const MAX_LEVEL = TOLERANCES.length - 1;
const DISTRACT_FROM = 6; // à partir de ce niveau, des chiffres parasites traversent l'écran
const MIN_TAP = 600; // un second appui trop rapproché du départ est ignoré (double appui)
const GIVE_UP = 2.5; // sans réponse au bout de 2,5 fois la durée, l'essai s'arrête tout seul

// Durées possibles (s) : la plage s'allonge avec le niveau.
export const range = level => [4, 8 + level];

const rand = n => Math.floor(Math.random() * n);

// Durée de l'essai suivant : une valeur de la plage pas encore demandée pendant cette séance.
export function pickDuration(level, used = []) {
  const [min, max] = range(level);
  const all = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  const fresh = all.filter(d => !used.includes(d));
  const pool = fresh.length ? fresh : all;
  return pool[rand(pool.length)];
}

// Écart relatif (−0,1 : arrêté 10 % trop tôt) et verdict selon la tolérance du niveau.
export function judge(target, elapsed, level) {
  const error = (elapsed - target) / target;
  return { error, ok: Math.abs(error) <= TOLERANCES[level] / 100 };
}

const mean = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
const fmt = s => `${s.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`;

// Chiffres parasites pendant le décompte. Renvoie la fonction qui les arrête.
function distract(layer) {
  const id = setInterval(() => {
    const el = h('span', { style: `left:${8 + rand(78)}%;top:${6 + rand(80)}%` }, rand(90) + 10);
    layer.append(el);
    setTimeout(() => el.remove(), 800);
  }, 650);
  return () => { clearInterval(id); layer.replaceChildren(); };
}

export const tempo = {
  id: 'tempo',
  icon: 'tempo',
  title: 'Tempo',
  subtitle: 'Sentir le temps passer',
  options: [],
  defaults: {},
  levelKey: () => 'tempo',
  defaultLevel: () => 1,
  levelName: 'Précision',
  formatLevel: n => `à ${TOLERANCES[n]} % près`,

  howTo(o, level) {
    const [min, max] = range(level);
    return [
      `Une durée s’affiche, entre ${min} et ${max} secondes. Touche « Départ », laisse passer ce temps, puis touche « Stop ».`,
      'Aucune horloge à l’écran : compte dans ta tête, à un rythme régulier.',
      level >= DISTRACT_FROM
        ? `${TRIALS} essais. À ce niveau, des nombres traversent l’écran pendant que tu comptes : ne les lis pas.`
        : `${TRIALS} essais. Après chacun, tu vois de combien tu t’es écarté, et dans quel sens.`,
      `Dans la cible (${TOLERANCES[level]} % d’écart au plus) : la jauge monte. Hors cible : elle descend. Pleine, la cible se resserre et les durées s’allongent.`,
    ];
  },

  record(sessions) {
    const best = Math.max(0, ...sessions.map(s => s.data?.maxLevel ?? s.level));
    return best ? `Meilleure précision : à ${TOLERANCES[best]} % près` : null;
  },
  describeSession: s => `à ${TOLERANCES[s.data?.maxLevel ?? s.level]} % près, ${s.score} %`,
  perf: s => (s.data?.maxLevel ?? s.level) + s.score / 100,
  minutes: (o, level) => (TRIALS * (mean(range(level)) + 5)) / 60,

  async run({ body, setProgress, setInfo, signal, level, gauge }) {
    // Autant de crans pour une réussite que pour un raté : on se stabilise à un essai sur deux dans la cible.
    const g = gauge({ level, step: bounded(1, MAX_LEVEL), size: 4, up: 1, down: 1 });
    let maxLevel = level;

    const goal = h('strong');
    const disc = h('button', { type: 'button', class: 'tp-disc' });
    const hint = h('p', { class: 'tp-hint' });
    const zone = h('i', { class: 'tp-zone' });
    const mark = h('i', { class: 'tp-mark' });
    const verdict = h('p', { class: 'tp-verdict' });
    const result = h('div', { class: 'tp-result off' },
      h('div', { class: 'tp-track' }, zone, mark),
      h('div', { class: 'tp-ends' }, h('span', {}, 'Trop tôt'), h('span', {}, 'Trop tard')),
      verdict);
    const noise = h('div', { class: 'tp-noise' });
    body.append(h('div', { class: 'tp-main' }, noise, h('p', { class: 'tp-goal' }, 'Objectif', goal), disc, hint, result));

    let tap = null;
    disc.addEventListener('pointerdown', e => { e.preventDefault(); tap?.(); }, { signal });
    document.addEventListener('keydown', e => {
      if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); tap?.(); }
    }, { signal });

    const trials = []; // { target, elapsed, error, ok }
    for (let k = 0; k < TRIALS; k++) {
      setInfo(`${k + 1} / ${TRIALS}`);
      setProgress(k / TRIALS);
      const lv = g.level;
      const target = pickDuration(lv, trials.map(x => x.target));
      goal.textContent = `${target} s`;
      disc.className = 'tp-disc';
      disc.textContent = 'Départ';
      hint.textContent = k ? 'Quand tu veux.' : 'Touche « Départ », puis compte dans ta tête.';
      await until(signal, done => { tap = done; });
      tap = null;

      sfx.tick();
      const t0 = performance.now();
      disc.classList.add('running');
      disc.textContent = 'Stop';
      hint.textContent = `Touche « Stop » quand ${target} s sont passées.`;
      result.classList.add('off');
      const quiet = lv >= DISTRACT_FROM ? distract(noise) : null;
      let arm, giveUp;
      try {
        await until(signal, done => {
          arm = setTimeout(() => { tap = done; }, MIN_TAP);
          giveUp = setTimeout(done, target * 1000 * GIVE_UP);
        });
      } finally {
        clearTimeout(arm);
        clearTimeout(giveUp);
        tap = null;
        quiet?.();
      }
      const elapsed = (performance.now() - t0) / 1000;
      const { error, ok } = judge(target, elapsed, lv);
      trials.push({ target, elapsed, error, ok });

      // Résultat de l'essai : la cible au centre, le repère là où l'on s'est arrêté (±50 % d'un bord à l'autre).
      const tol = TOLERANCES[lv];
      zone.style.left = `${50 - tol}%`;
      zone.style.width = `${2 * tol}%`;
      mark.style.left = `${Math.min(99, Math.max(1, 50 + error * 100))}%`;
      verdict.className = `tp-verdict ${ok ? 'good' : 'bad'}`;
      verdict.textContent = ok
        ? `${fmt(elapsed)} pour ${target} s : dans la cible`
        : `${fmt(elapsed)} pour ${target} s : ${fmt(Math.abs(elapsed - target))} trop ${error < 0 ? 'tôt' : 'tard'}`;
      result.classList.remove('off');
      disc.className = 'tp-disc rest';
      disc.textContent = '';
      hint.textContent = '';
      ok ? sfx.good() : sfx.bad();
      ok ? g.hit() : g.miss();
      maxLevel = Math.max(maxLevel, g.level);
      setProgress((k + 1) / TRIALS);
      await wait(k + 1 < TRIALS ? 1100 : 2000, signal); // le temps de lire, et d'éviter un double appui
    }

    const inZone = trials.filter(x => x.ok).length;
    const gap = mean(trials.map(x => Math.abs(x.error)));
    const bias = mean(trials.map(x => x.error));
    const score = Math.max(0, Math.round(100 - gap * 100));
    const best = trials.reduce((a, x) => (Math.abs(x.error) < Math.abs(a.error) ? x : a));
    const pct = x => `${Math.round(Math.abs(x) * 100)} %`;
    const next = g.level;
    const message = next > level
      ? `Horloge intérieure bien réglée : la cible se resserre (${this.formatLevel(next)}).`
      : next < level
        ? `On élargit un peu la cible (${this.formatLevel(next)}). Sentir le temps passer s’apprend, essai après essai.`
        : bias < -0.06
          ? 'Tu t’arrêtes plutôt trop tôt : ton décompte va un peu vite. Ralentis-le légèrement.'
          : bias > 0.06
            ? 'Tu t’arrêtes plutôt trop tard : ton décompte traîne un peu. Accélère-le légèrement.'
            : 'Bon sens du temps. On garde cette précision pour consolider.';

    return {
      level,
      nextLevel: next,
      score,
      headline: `${score} %`,
      headlineSub: 'de précision',
      message,
      lines: [
        ['Essais dans la cible', `${inZone} / ${TRIALS}`],
        ['Écart moyen', pct(gap)],
        ['Tendance', Math.abs(bias) < 0.03 ? 'équilibrée' : `${pct(bias)} trop ${bias < 0 ? 'tôt' : 'tard'}`],
        ['Meilleur essai', `${best.target} s à ${fmt(Math.abs(best.elapsed - best.target))} près`],
        maxLevel > level && ['Meilleure précision atteinte', this.formatLevel(maxLevel)],
      ].filter(Boolean),
      data: {
        trials: trials.map(x => ({ target: x.target, elapsed: Math.round(x.elapsed * 10) / 10 })),
        inZone, gap: Math.round(gap * 100), bias: Math.round(bias * 100), maxLevel,
      },
    };
  },
};
