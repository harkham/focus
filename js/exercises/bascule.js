// Bascule : la question posée sur un chiffre change sans prévenir (pair ou impair ? plus petit
// ou plus grand que 5 ?). Entraîne la flexibilité mentale, c'est-à-dire passer d'une règle à l'autre.
import { h, countdown, flash, wait, until } from '../ui.js';
import { sfx } from '../audio.js';
import { bounded } from '../gauge.js';

// Pour chaque règle : la question, les deux réponses (gauche, droite) et le côté de la bonne réponse.
export const RULES = {
  parite: { question: 'Pair ou impair ?', labels: ['Impair', 'Pair'], side: d => (d % 2 === 0 ? 1 : 0) },
  taille: { question: 'Plus petit ou plus grand que 5 ?', labels: ['Plus petit', 'Plus grand'], side: d => (d > 5 ? 1 : 0) },
};
const RULE_IDS = Object.keys(RULES);
export const DIGITS = [1, 2, 3, 4, 6, 7, 8, 9];
const TRIALS = 48;
const MAX_RUN = 5; // jamais plus de cinq chiffres d'affilée avec la même question
// Temps maximum pour répondre, par niveau (ms).
export const DEADLINES = [null, 3000, 2600, 2300, 2000, 1800, 1600, 1450, 1300, 1150, 1000, 900, 800];
export const MAX_LEVEL = DEADLINES.length - 1;
// Probabilité que la question change d'un chiffre au suivant : de plus en plus souvent avec le niveau.
export const switchChance = level => Math.min(0.5, 0.2 + 0.03 * level);

const rand = n => Math.floor(Math.random() * n);

// Essai suivant { rule, digit, run, switched } : `run` compte les chiffres d'affilée avec la même
// question. Le chiffre ne se répète jamais deux fois de suite.
export function nextTrial(prev, level) {
  let digit;
  do digit = DIGITS[rand(DIGITS.length)]; while (digit === prev?.digit);
  if (!prev) return { rule: RULE_IDS[rand(RULE_IDS.length)], digit, run: 1, switched: false };
  const switched = prev.run >= MAX_RUN || Math.random() < switchChance(level);
  const rule = switched ? RULE_IDS.find(r => r !== prev.rule) : prev.rule;
  return { rule, digit, run: switched ? 1 : prev.run + 1, switched };
}

const mean = a => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null);
const secs = ms => `${(ms / 1000).toLocaleString('fr-FR')} s`;

export const bascule = {
  id: 'bascule',
  icon: 'bascule',
  title: 'Bascule',
  subtitle: 'Changer de règle',
  options: [],
  defaults: {},
  levelKey: () => 'bascule',
  defaultLevel: () => 1,
  levelName: 'Niveau',
  formatLevel: n => `niveau ${n}`,

  howTo(o, level) {
    return [
      'Un chiffre apparaît, de 1 à 9 (jamais 5). La question posée change sans prévenir.',
      'Dans un rond : pair ou impair ? Dans un carré : plus petit ou plus grand que 5 ?',
      `${TRIALS} chiffres, ${secs(DEADLINES[level])} maximum pour chacun au départ. Les deux boutons affichent toujours les réponses possibles.`,
      'La jauge en haut monte à chaque bonne réponse et chute à chaque erreur. Pleine : moins de temps et des changements plus fréquents. Vide : l’inverse.',
    ];
  },

  record(sessions) {
    const best = Math.max(0, ...sessions.map(s => s.data?.maxLevel ?? s.level));
    return best ? `Plus haut niveau : ${best}` : null;
  },
  describeSession: s => `niveau ${s.data?.maxLevel ?? s.level}, ${s.score} %`,
  perf: s => (s.data?.maxLevel ?? s.level) + s.score / 100,
  minutes: () => 1.5,

  async run({ body, setProgress, signal, level, gauge }) {
    // Environ 75 % de bonnes réponses pour se stabiliser (+1 / −3).
    const g = gauge({ level, step: bounded(1, MAX_LEVEL), size: 8, up: 1, down: 3 });
    let maxLevel = level;

    const question = h('p', { class: 'stage-status' }, 'Regarde la forme : elle annonce la question');
    const card = h('div', { class: 'bs-card' });
    let pick = null;
    const labels = [h('span', {}, RULES.parite.labels[0]), h('span', {}, RULES.parite.labels[1])];
    const btns = labels.map((label, i) => h('button', {
      type: 'button', class: 'resp-btn',
      onpointerdown: e => { e.preventDefault(); pick?.(i); },
    }, label, h('kbd', {}, i ? '→' : '←')));
    body.append(question, h('div', { class: 'bs-main' }, card), h('div', { class: 'resp-row' }, btns));
    document.addEventListener('keydown', e => {
      if (e.repeat) return;
      const i = e.key === 'ArrowLeft' ? 0 : e.key === 'ArrowRight' ? 1 : -1;
      if (i >= 0) { e.preventDefault(); pick?.(i); }
    }, { signal });

    await countdown(body, signal);
    let correct = 0, late = 0, switches = 0, switchErrors = 0;
    const rt = { same: [], switched: [] };
    let trial = null;
    for (let k = 0; k < TRIALS; k++) {
      setProgress(k / TRIALS);
      trial = nextTrial(trial, g.level);
      const rule = RULES[trial.rule];
      question.textContent = rule.question;
      labels.forEach((el, i) => { el.textContent = rule.labels[i]; });
      card.className = `bs-card ${trial.rule}`;
      card.textContent = trial.digit;
      const want = rule.side(trial.digit);
      const t0 = performance.now();
      let timer;
      const answer = await until(signal, done => {
        pick = done;
        timer = setTimeout(() => done(null), DEADLINES[g.level]);
      });
      clearTimeout(timer);
      pick = null;
      const elapsed = performance.now() - t0;
      card.textContent = '';
      const ok = answer === want;
      if (trial.switched) switches++;
      if (ok) {
        correct++;
        if (k > 0) rt[trial.switched ? 'switched' : 'same'].push(elapsed);
        flash(btns[answer], 'good', 300);
        sfx.good();
      } else {
        if (trial.switched) switchErrors++;
        if (answer === null) { late++; flash(card, 'late', 400); } else flash(btns[answer], 'bad', 400);
        sfx.bad();
      }
      ok ? g.hit() : g.miss();
      maxLevel = Math.max(maxLevel, g.level);
      await wait(350, signal);
    }
    setProgress(1);

    const score = Math.round((100 * correct) / TRIALS);
    const next = g.level;
    const same = mean(rt.same), switched = mean(rt.switched);
    const cost = same != null && switched != null ? switched - same : null;
    const message = next > level
      ? `Belle souplesse : du niveau ${level} au niveau ${next} pendant l’exercice.`
      : next < level
        ? `On redescend au niveau ${next}. Changer de règle demande un vrai effort, c’est exactement ce qui s’entraîne ici.`
        : switchErrors * 2 > TRIALS - correct && switchErrors > 2
          ? 'Les erreurs arrivent surtout juste après un changement : regarde la forme avant le chiffre.'
          : 'Bonne séance. On garde ce niveau pour consolider.';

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
        ['Changements de question', switches],
        ['Temps moyen, même question', same != null ? `${same} ms` : '–'],
        ['Temps moyen, après un changement', switched != null ? `${switched} ms` : '–'],
        cost != null && ['Coût du changement', `${cost > 0 ? '+' : ''}${cost} ms`],
        maxLevel > level && ['Niveau le plus haut atteint', maxLevel],
      ].filter(Boolean),
      data: { correct, late, switches, switchErrors, rtSame: same, rtSwitch: switched, maxLevel },
    };
  },
};
