// Calcul mental : sprint chronométré, la difficulté s'adapte en cours de route.
import { h, wait, until, countdown, keypad, keyFromEvent } from '../ui.js';
import { sfx } from '../audio.js';
import { store } from '../store.js';

export const MAX_LEVEL = 10;

const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

const add = (a, b) => [`${a} + ${b}`, a + b];
const sub = (a, b) => (b > a ? sub(b, a) : [`${a} − ${b}`, a - b]);
const mul = (a, b) => [`${a} × ${b}`, a * b];
const div = (d, q) => [`${d * q} ÷ ${d}`, q];
const pct = (ps, maxK) => {
  const p = pick(ps);
  const step = 100 / gcd(p, 100);
  const x = step * r(1, maxK);
  return [`${p} % de ${x}`, (p * x) / 100];
};
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

// LEVELS[n] : générateurs de questions du niveau n (réponses entières, jamais négatives).
export const LEVELS = [
  null,
  [() => add(r(1, 9), r(1, 9)), () => sub(r(2, 10), r(1, 9))],
  [() => add(r(5, 9), r(5, 9)), () => sub(r(11, 18), r(2, 9))],
  [() => add(r(11, 89), r(2, 9)), () => sub(r(21, 99), r(2, 9)), () => mul(r(2, 5), r(2, 10))],
  [() => add(r(11, 49), r(11, 49)), () => sub(r(30, 99), r(11, 29)), () => mul(r(2, 9), r(2, 10))],
  [() => add(r(25, 99), r(25, 99)), () => sub(r(50, 150), r(15, 49)), () => mul(r(3, 9), r(3, 9)), () => div(r(2, 9), r(2, 10))],
  [() => mul(r(6, 12), r(6, 12)), () => div(r(3, 12), r(3, 12)), () => add(r(100, 499), r(12, 99)), () => sub(r(100, 500), r(12, 99))],
  [() => mul(r(12, 30), r(3, 9)), () => div(r(6, 12), r(6, 15)), () => add(r(120, 880), r(110, 880)), () => sub(r(200, 999), r(101, 199)), () => pct([10, 50], 20)],
  [
    () => { const a = r(3, 9), b = r(3, 12), c = r(2, 30); return [`${a} × ${b} + ${c}`, a * b + c]; },
    () => { const a = r(3, 9), b = r(3, 12), c = r(2, Math.min(30, a * b)); return [`${a} × ${b} − ${c}`, a * b - c]; },
    () => mul(r(12, 50), r(3, 9)),
    () => pct([10, 20, 25, 50], 20),
  ],
  [() => mul(r(11, 19), r(11, 19)), () => sub(r(500, 999), r(101, 499)), () => pct([10, 20, 25, 50], 40), () => div(r(11, 19), r(3, 9))],
  [
    () => mul(r(13, 35), r(12, 25)),
    () => { const a = r(11, 25); return [`${a}²`, a * a]; },
    () => pct([5, 15, 30, 75], 20),
    () => { const a = r(4, 12), b = r(4, 12), c = r(2, 6), d = r(2, 6); return a * b >= c * d ? [`${a} × ${b} − ${c} × ${d}`, a * b - c * d] : [`${c} × ${d} − ${a} × ${b}`, c * d - a * b]; },
  ],
];

export function makeQuestion(level, prev) {
  let q;
  do q = pick(LEVELS[level])(); while (q[0] === prev);
  return { text: q[0], answer: q[1] };
}

export const calcul = {
  id: 'calcul',
  icon: 'calcul',
  title: 'Calcul mental',
  subtitle: 'Calculer de tête',
  options: [],
  defaults: {},
  levelKey: () => 'calcul',
  defaultLevel: () => 1,
  levelName: 'Niveau',
  formatLevel: n => `niveau ${n}`,

  howTo() {
    return [
      `Réponds à un maximum de calculs en ${store.settings.calcDuration} secondes.`,
      'La réponse est validée toute seule dès que tu as tapé le bon nombre de chiffres.',
      '3 bonnes réponses d’affilée : ça devient plus dur. 2 erreurs rapprochées : ça redevient plus simple.',
    ];
  },

  record(sessions) {
    const best = Math.max(0, ...sessions.map(s => s.score));
    return best ? `Meilleur score : ${best}` : null;
  },
  describeSession: s => `score ${s.score}`,
  perf: s => s.score,
  minutes: () => store.settings.calcDuration / 60 + 0.2,

  async run({ body, setProgress, setInfo, signal, level }) {
    const duration = store.settings.calcDuration * 1000;
    let lvl = level, maxLvl = level, streak = 0, recent = [];
    let correct = 0, answered = 0, points = 0;

    const levelEl = h('span', { class: 'pill' });
    const countEl = h('span', { class: 'pill' });
    const qEl = h('div', { class: 'calc-q' });
    const aEl = h('div', { class: 'calc-a' });
    let onKey = null;
    const pad = keypad(k => onKey?.(k), { key: 'skip', label: 'Passer' });
    body.append(h('div', { class: 'calc-top' }, levelEl, countEl), h('div', { class: 'calc-main' }, qEl, aEl), pad);
    document.addEventListener('keydown', e => {
      const k = keyFromEvent(e);
      if (k && k !== 'enter') onKey?.(k);
    }, { signal });

    const refresh = () => {
      levelEl.textContent = `Niveau ${lvl}`;
      countEl.textContent = `✓ ${correct}`;
    };
    refresh();
    setInfo(`${duration / 1000} s`);

    await countdown(body, signal);
    const t0 = performance.now();
    let timeUp = false;
    const timeUpWaiters = [];
    const timer = setInterval(() => {
      const elapsed = performance.now() - t0;
      setProgress(Math.min(1, elapsed / duration));
      setInfo(`${Math.max(0, Math.ceil((duration - elapsed) / 1000))} s`);
      if (elapsed >= duration && !timeUp) {
        timeUp = true;
        timeUpWaiters.forEach(f => f());
      }
    }, 100);
    signal.addEventListener('abort', () => clearInterval(timer), { once: true });

    let prev = null;
    while (!timeUp) {
      const q = makeQuestion(lvl, prev);
      prev = q.text;
      const target = String(q.answer);
      qEl.textContent = q.text;
      aEl.textContent = '';
      aEl.className = 'calc-a';

      const outcome = await until(signal, done => {
        let typed = '';
        timeUpWaiters.length = 0;
        timeUpWaiters.push(() => done('time'));
        onKey = k => {
          if (k === 'skip') return done('ko');
          if (k === 'back') typed = typed.slice(0, -1);
          else if (typed.length < 6) typed += k;
          aEl.textContent = typed;
          if (typed === target) done('ok');
          else if (typed.length >= target.length) done('ko');
        };
      });
      onKey = null;
      if (outcome === 'time') break;

      answered++;
      if (outcome === 'ok') {
        correct++;
        points += lvl;
        streak++;
        recent.push(true);
        aEl.classList.add('good');
        sfx.good();
        if (streak >= 3 && lvl < MAX_LEVEL) { lvl++; streak = 0; recent = []; levelEl.classList.add('up'); }
        refresh();
        await wait(250, signal);
      } else {
        streak = 0;
        recent.push(false);
        aEl.textContent = target;
        aEl.classList.add('bad');
        sfx.bad();
        if (recent.slice(-4).filter(x => !x).length >= 2 && lvl > 1) { lvl--; recent = []; }
        refresh();
        await wait(900, signal);
      }
      levelEl.classList.remove('up');
      maxLvl = Math.max(maxLvl, lvl);
    }
    clearInterval(timer);
    setProgress(1);

    const minutes = duration / 60000;
    const score = Math.round(points / minutes);
    const accuracy = answered ? Math.round((100 * correct) / answered) : 0;
    const message = maxLvl > level
      ? `Tu es monté jusqu’au niveau ${maxLvl}.`
      : 'Bon entraînement. La régularité compte plus que la vitesse.';
    return {
      level,
      nextLevel: lvl,
      score,
      headline: String(correct),
      headlineSub: correct > 1 ? 'bonnes réponses' : 'bonne réponse',
      message,
      lines: [
        ['Précision', `${accuracy} %`],
        ['Niveau le plus haut', maxLvl],
        ['Score (difficulté × vitesse)', score],
      ],
      data: { correct, answered, maxLevel: maxLvl, points },
    };
  },
};
