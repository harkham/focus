// Stroop : un nom de couleur s'affiche dans une autre couleur ; il faut répondre la couleur
// de l'encre, pas le mot. Entraîne l'attention sélective et la résistance aux interférences.
import { h, countdown, flash, wait, until } from '../ui.js';
import { sfx } from '../audio.js';
import { bounded } from '../gauge.js';

export const COLORS = [
  { id: 'rouge', word: 'ROUGE', hex: '#ff5a5f' },
  { id: 'bleu', word: 'BLEU', hex: '#4c8dff' },
  { id: 'vert', word: 'VERT', hex: '#2fcb6b' },
  { id: 'jaune', word: 'JAUNE', hex: '#ffd23f' },
];
const TRIALS = 40;
const CONGRUENT = 1 / 3; // une partie des mots est écrite dans leur propre couleur
// Temps maximum pour répondre, par niveau (ms). En dessous de 0,3 s, choisir entre quatre
// couleurs n'est plus humainement possible : c'est un plafond de fait, pas une limite.
export const DEADLINES = [null, 3000, 2600, 2300, 2000, 1800, 1600, 1400, 1250, 1100, 1000,
  900, 800, 700, 650, 600, 550, 500, 450, 400, 350, 300];
export const MAX_LEVEL = DEADLINES.length - 1;

const rand = n => Math.floor(Math.random() * n);

// Suite d'essais { word, ink } (indices dans COLORS) : environ un tiers de « mot = couleur »,
// jamais deux fois la même couleur d'encre d'affilée.
export function makeTrials(n) {
  const trials = [];
  for (let i = 0; i < n; i++) {
    let ink;
    do ink = rand(COLORS.length); while (ink === trials.at(-1)?.ink);
    let word = ink;
    if (Math.random() >= CONGRUENT) do word = rand(COLORS.length); while (word === ink);
    trials.push({ word, ink });
  }
  return trials;
}

const mean = a => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null);
const secs = ms => `${(ms / 1000).toLocaleString('fr-FR')} s`;

export const stroop = {
  id: 'stroop',
  icon: 'stroop',
  title: 'Stroop',
  subtitle: 'L’encre, pas le mot',
  options: [],
  defaults: {},
  levelKey: () => 'stroop',
  defaultLevel: () => 1,
  levelName: 'Niveau',
  formatLevel: n => `${secs(DEADLINES[n])} par mot`,

  howTo(o, level) {
    return [
      'Un nom de couleur s’affiche, écrit dans une couleur souvent différente.',
      'Touche la pastille de la couleur de l’encre, pas celle du mot. ROUGE écrit en bleu : réponds bleu.',
      `${TRIALS} mots, ${secs(DEADLINES[level])} maximum pour chacun au départ.`,
      'La jauge en haut monte à chaque bonne réponse et chute à chaque erreur. Pleine : le temps par mot diminue tout de suite. Vide : il augmente.',
    ];
  },

  record(sessions) {
    const best = Math.max(0, ...sessions.map(s => s.data?.maxLevel ?? s.level));
    return best ? `Meilleur : ${secs(DEADLINES[best])} par mot` : null;
  },
  describeSession: s => `${secs(DEADLINES[s.data?.maxLevel ?? s.level])} par mot, ${s.score} %`,
  perf: s => (s.data?.maxLevel ?? s.level) + s.score / 100,
  minutes: () => 1.2,

  async run({ body, setProgress, signal, level, gauge }) {
    const trials = makeTrials(TRIALS);
    // Environ 75 % de bonnes réponses pour se stabiliser (+1 / −3).
    const g = gauge({ level, step: bounded(1, MAX_LEVEL), size: 8, up: 1, down: 3 });
    let maxLevel = level;

    const word = h('div', { class: 'st-word' });
    const screen = h('div', { class: 'st-screen' }, word);
    let pick = null;
    const btns = COLORS.map((c, i) => h('button', {
      type: 'button', class: 'st-btn', style: `--c:${c.hex}`, 'aria-label': c.id,
      onpointerdown: e => { e.preventDefault(); pick?.(i); },
    }, h('kbd', {}, i + 1)));
    body.append(h('div', { class: 'st-main' }, screen), h('div', { class: 'st-pad' }, btns));
    document.addEventListener('keydown', e => {
      const i = Number(e.key) - 1;
      if (!e.repeat && i >= 0 && i < COLORS.length) pick?.(i);
    }, { signal });

    await countdown(body, signal);
    let correct = 0, late = 0;
    const rt = { same: [], diff: [] };
    for (let k = 0; k < TRIALS; k++) {
      setProgress(k / TRIALS);
      const { word: w, ink } = trials[k];
      word.textContent = COLORS[w].word;
      word.style.color = COLORS[ink].hex;
      const deadline = DEADLINES[g.level];
      const t0 = performance.now();
      let timer;
      const answer = await until(signal, done => {
        pick = done;
        timer = setTimeout(() => done(null), deadline);
      });
      clearTimeout(timer);
      pick = null;
      const elapsed = performance.now() - t0;
      word.textContent = '';
      if (answer === null) {
        late++;
        flash(screen, 'late', 400);
        sfx.bad();
      } else if (answer === ink) {
        correct++;
        rt[w === ink ? 'same' : 'diff'].push(elapsed);
        flash(btns[answer], 'good', 300);
        sfx.good();
      } else {
        flash(btns[answer], 'bad', 400);
        sfx.bad();
      }
      answer === ink ? g.hit() : g.miss();
      maxLevel = Math.max(maxLevel, g.level);
      await wait(350, signal);
    }
    setProgress(1);

    const score = Math.round((100 * correct) / TRIALS);
    const next = g.level;
    const same = mean(rt.same), diff = mean(rt.diff);
    const message = next > level
      ? `Bien résisté au piège des mots : de ${secs(DEADLINES[level])} à ${secs(DEADLINES[next])} par mot pendant l’exercice.`
      : next < level
        ? `On se laisse un peu plus de temps (${secs(DEADLINES[next])} par mot). Le cerveau lit tout seul, c’est ça qu’on apprend à freiner.`
        : 'Bonne séance. On garde ce rythme pour consolider.';

    return {
      level,
      nextLevel: next,
      score,
      headline: `${score} %`,
      headlineSub: 'de bonnes réponses',
      message,
      lines: [
        ['Bonnes réponses', `${correct} / ${TRIALS}`],
        ['Trop lent', late],
        ['Temps moyen, mot et encre identiques', same ? `${same} ms` : '–'],
        ['Temps moyen, mot et encre différents', diff ? `${diff} ms` : '–'],
      ],
      data: { correct, late, rtSame: same, rtDiff: diff, maxLevel },
    };
  },
};
