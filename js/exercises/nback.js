// N-back : dire si l'élément actuel est le même que celui d'il y a N tours.
import { h, countdown, flash, waitUntil } from '../ui.js';
import { sfx, speak, canSpeak } from '../audio.js';
import { store } from '../store.js';

const LETTERS = ['H', 'J', 'K', 'L', 'O', 'Q', 'R', 'X'];
const CELLS = [0, 1, 2, 3, 5, 6, 7, 8]; // la case centrale reste vide
const SCORED_TRIALS = 20;
const MATCHES = 6; // par modalité et par bloc
const SHOW_MS = 500;

const rand = n => Math.floor(Math.random() * n);

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Suite de `length` valeurs dans [0, size[ avec exactement `matches` correspondances N-back.
export function makeSequence(length, n, size, matches) {
  const scorable = shuffle(Array.from({ length: length - n }, (_, i) => i + n));
  const matchSet = new Set(scorable.slice(0, matches));
  const seq = [];
  for (let i = 0; i < length; i++) {
    if (matchSet.has(i)) {
      seq.push(seq[i - n]);
    } else {
      let v;
      do v = rand(size); while (i >= n && v === seq[i - n]);
      seq.push(v);
    }
  }
  return seq;
}

const ago = n => (n === 1 ? 'juste avant' : `il y a ${n} tours`);

export const nback = {
  id: 'nback',
  icon: 'nback',
  title: 'N-back',
  subtitle: 'Mémoire de travail',
  options: [
    { key: 'mode', label: 'Mode', choices: [{ value: 'position', label: 'Position' }, { value: 'dual', label: 'Double' }] },
  ],
  defaults: { mode: 'position' },
  levelKey: o => `nback:${o.mode}`,
  defaultLevel: () => 1,
  levelName: 'Niveau',
  formatLevel: n => `${n}-back`,

  howTo(o, n) {
    const lines = [
      'Une case s’allume toutes les 3 secondes.',
      `Appuie sur « Position » quand c’est la même case que ${ago(n)}.`,
    ];
    if (o.mode === 'dual') {
      const voice = store.settings.nbackLetters === 'voice' && canSpeak;
      lines.push(voice
        ? `En même temps, une lettre est dite à voix haute. Appuie sur « Lettre » quand c’est la même que ${ago(n)}. Monte le son et coupe le mode silencieux.`
        : `En même temps, une lettre s’affiche au centre. Appuie sur « Lettre » quand c’est la même que ${ago(n)}.`);
    }
    lines.push('Score ≥ 80 % : le niveau monte. Sous 50 % : il redescend. Se tromper souvent est normal, c’est ce qui entraîne.');
    return lines;
  },

  record(sessions) {
    const ok = sessions.filter(s => s.score >= 80);
    return ok.length ? `Meilleur : ${Math.max(...ok.map(s => s.level))}-back réussi` : null;
  },
  describeSession: s => `${s.level}-back, ${s.score} %`,
  perf: s => s.level + s.score / 100,
  minutes: (o, n) => ((SCORED_TRIALS + n) * store.settings.nbackTrialMs) / 60000,

  async run({ body, setProgress, setInfo, signal, opts, level: n }) {
    const dual = opts.mode === 'dual';
    const voice = dual && store.settings.nbackLetters === 'voice' && canSpeak;
    const trialMs = store.settings.nbackTrialMs;
    const total = SCORED_TRIALS + n;
    const seqs = { pos: makeSequence(total, n, 8, MATCHES), let: dual ? makeSequence(total, n, 8, MATCHES) : null };

    setInfo(`${n}-back`);
    const cells = Array.from({ length: 9 }, (_, i) => h('div', { class: 'nb-cell' + (i === 4 ? ' center' : '') }));
    const center = cells[4];
    center.textContent = '+';
    const btn = {
      pos: h('button', { type: 'button', class: 'resp-btn' }, h('span', {}, 'Position'), h('kbd', {}, 'A')),
      let: dual ? h('button', { type: 'button', class: 'resp-btn' }, h('span', {}, 'Lettre'), h('kbd', {}, 'L')) : null,
    };
    body.append(
      h('div', { class: 'nb-wrap' }, h('div', { class: 'nb-grid' }, cells)),
      h('div', { class: 'resp-row' }, btn.pos, btn.let),
    );

    const resp = Array.from({ length: total }, () => ({ pos: false, let: false }));
    let cur = -1;

    function press(kind) {
      if (cur < 0 || resp[cur][kind]) return;
      resp[cur][kind] = true;
      const seq = seqs[kind];
      const ok = cur >= n && seq[cur] === seq[cur - n];
      flash(btn[kind], ok ? 'good' : 'bad', 400);
      ok ? sfx.good() : sfx.bad();
    }

    btn.pos.addEventListener('pointerdown', e => { e.preventDefault(); press('pos'); }, { signal });
    btn.let?.addEventListener('pointerdown', e => { e.preventDefault(); press('let'); }, { signal });
    document.addEventListener('keydown', e => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'a') press('pos');
      else if (k === 'l' && dual) press('let');
    }, { signal });

    await countdown(body, signal);
    const t0 = performance.now();
    for (let i = 0; i < total; i++) {
      cur = i;
      setProgress(i / total);
      const cell = cells[CELLS[seqs.pos[i]]];
      cell.classList.add('on');
      if (dual) {
        const letter = LETTERS[seqs.let[i]];
        if (voice) speak(letter);
        else { center.textContent = letter; center.classList.add('letter'); }
      }
      await waitUntil(t0 + i * trialMs + SHOW_MS, signal);
      cell.classList.remove('on');
      if (dual && !voice) { center.textContent = '+'; center.classList.remove('letter'); }
      await waitUntil(t0 + (i + 1) * trialMs, signal);
    }
    cur = -1;
    setProgress(1);

    const stats = kind => {
      const seq = seqs[kind];
      let hits = 0, misses = 0, fa = 0;
      for (let i = n; i < total; i++) {
        const match = seq[i] === seq[i - n];
        if (match && resp[i][kind]) hits++;
        else if (match) misses++;
        else if (resp[i][kind]) fa++;
      }
      return { hits, misses, fa, targets: hits + misses };
    };
    const sp = stats('pos');
    const sl = dual ? stats('let') : null;
    const good = sp.hits + (sl?.hits ?? 0);
    const errors = sp.misses + sp.fa + (sl ? sl.misses + sl.fa : 0);
    const score = Math.round((100 * good) / Math.max(1, good + errors));
    const next = score >= 80 ? n + 1 : score < 50 ? Math.max(1, n - 1) : n;

    const message = next > n
      ? `Excellent ! Tu passes en ${next}-back.`
      : next < n
        ? `On repasse en ${next}-back. Ces allers-retours sont normaux : c’est comme ça que le cerveau s’adapte.`
        : `On reste en ${n}-back pour consolider.`;

    const lines = [
      ['Positions trouvées', `${sp.hits} / ${sp.targets}`],
      ['Positions : fausses alertes', sp.fa],
    ];
    if (sl) lines.push(['Lettres trouvées', `${sl.hits} / ${sl.targets}`], ['Lettres : fausses alertes', sl.fa]);

    return {
      level: n,
      nextLevel: next,
      score,
      headline: `${score} %`,
      headlineSub: 'de bonnes réponses',
      message,
      lines,
      data: { pos: sp, let: sl },
    };
  },
};
