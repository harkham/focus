// N-back : dire si l'élément actuel est le même que celui d'il y a N tours.
// La suite est tirée au fil de l'exercice : la jauge peut faire changer N en cours de route.
import { h, countdown, flash, waitUntil } from '../ui.js';
import { sfx, speak, canSpeak } from '../audio.js';
import { store } from '../store.js';
import { bounded } from '../gauge.js';

const LETTERS = ['H', 'J', 'K', 'L', 'O', 'Q', 'R', 'X'];
const CELLS = [0, 1, 2, 3, 5, 6, 7, 8]; // la case centrale reste vide
const TRIALS = 26;
const MATCH_RATE = 0.3; // part des tours qui reprennent l'élément d'il y a N tours
const SHOW_MS = 500;
const PAUSE_MS = 1800; // après un changement de niveau, le temps de lire la nouvelle consigne
export const MAX_N = 9;

const rand = n => Math.floor(Math.random() * n);

// Élément du tour i (valeur dans [0, size[) : une fois sur trois environ, le même qu'il y a n tours
// (si `canMatch`), sinon un autre que celui-là.
export function nextItem(seq, i, n, size, canMatch, random = Math.random) {
  if (canMatch && random() < MATCH_RATE) return seq[i - n];
  let v;
  do v = Math.floor(random() * size); while (i >= n && v === seq[i - n]);
  return v;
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
    const secs = (store.settings.nbackTrialMs / 1000).toLocaleString('fr-FR');
    const lines = [
      `Une case s’allume toutes les ${secs} secondes.`,
      `Appuie sur « Position » quand c’est la même case que ${ago(n)}.`,
    ];
    if (o.mode === 'dual') {
      const voice = store.settings.nbackLetters === 'voice' && canSpeak;
      lines.push(voice
        ? `En même temps, une lettre est dite à voix haute. Appuie sur « Lettre » quand c’est la même que ${ago(n)}. Monte le son et coupe le mode silencieux.`
        : `En même temps, une lettre s’affiche au centre. Appuie sur « Lettre » quand c’est la même que ${ago(n)}.`);
    }
    lines.push('La jauge en haut se remplit à chaque correspondance trouvée et se vide à chaque erreur. Pleine : tu passes tout de suite au niveau supérieur. Vide : tu redescends.');
    return lines;
  },

  record(sessions) {
    const best = Math.max(0, ...sessions.map(s => s.data?.maxLevel ?? s.level));
    return best ? `Plus haut niveau : ${best}-back` : null;
  },
  describeSession: s => `${s.data?.maxLevel ?? s.level}-back, ${s.score} %`,
  perf: s => (s.data?.maxLevel ?? s.level) + s.score / 100,
  minutes: () => (TRIALS * store.settings.nbackTrialMs) / 60000,

  async run({ body, setProgress, signal, opts, level: start, gauge }) {
    const dual = opts.mode === 'dual';
    const voice = dual && store.settings.nbackLetters === 'voice' && canSpeak;
    const trialMs = store.settings.nbackTrialMs;
    const kinds = dual ? ['pos', 'let'] : ['pos'];
    const g = gauge({ level: start, step: bounded(1, MAX_N), size: 6, up: 1, down: 2 });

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

    const seqs = { pos: [], let: [] };
    const trials = []; // pour chaque tour : N en vigueur et début du passage à ce niveau
    const resp = [];
    const stats = { pos: { hits: 0, misses: 0, fa: 0 }, let: { hits: 0, misses: 0, fa: 0 } };
    let cur = -1, n = start, from = 0, changed = false, maxN = start;

    // Juste après un changement de niveau, il faut N tours avant de pouvoir comparer.
    const scorable = i => i - trials[i].from >= trials[i].n;
    const isMatch = (kind, i) => scorable(i) && seqs[kind][i] === seqs[kind][i - trials[i].n];
    const record = ok => {
      if ((ok ? g.hit() : g.miss()) !== 0) { changed = true; maxN = Math.max(maxN, g.level); }
    };

    function press(kind) {
      if (cur < 0 || resp[cur][kind]) return;
      resp[cur][kind] = true;
      const ok = isMatch(kind, cur);
      flash(btn[kind], ok ? 'good' : 'bad', 400);
      ok ? sfx.good() : sfx.bad();
      if (!scorable(cur)) return;
      stats[kind][ok ? 'hits' : 'fa']++;
      record(ok);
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
    let t = performance.now();
    for (let i = 0; i < TRIALS; i++) {
      if (changed) {
        // Nouveau niveau : courte pause (le changement est annoncé à l'écran), puis on repart.
        changed = false;
        n = g.level;
        from = i;
        t += PAUSE_MS;
        await waitUntil(t, signal);
      }
      trials[i] = { n, from };
      for (const k of kinds) seqs[k][i] = nextItem(seqs[k], i, n, 8, i - from >= n);
      resp[i] = { pos: false, let: false };
      cur = i;
      setProgress(i / TRIALS);
      const cell = cells[CELLS[seqs.pos[i]]];
      cell.classList.add('on');
      if (dual) {
        const letter = LETTERS[seqs.let[i]];
        if (voice) speak(letter);
        else { center.textContent = letter; center.classList.add('letter'); }
      }
      await waitUntil(t + SHOW_MS, signal);
      cell.classList.remove('on');
      if (dual && !voice) { center.textContent = '+'; center.classList.remove('letter'); }
      t += trialMs;
      await waitUntil(t, signal);
      cur = -1;
      // Une correspondance non signalée compte comme un oubli.
      for (const k of kinds) {
        if (isMatch(k, i) && !resp[i][k]) { stats[k].misses++; record(false); }
      }
    }
    setProgress(1);

    const sum = k => ({ ...stats[k], targets: stats[k].hits + stats[k].misses });
    const sp = sum('pos');
    const sl = dual ? sum('let') : null;
    const good = sp.hits + (sl?.hits ?? 0);
    const errors = sp.misses + sp.fa + (sl ? sl.misses + sl.fa : 0);
    const score = Math.round((100 * good) / Math.max(1, good + errors));
    const end = g.level;

    const message = end > start
      ? `Montée de ${start}-back à ${end}-back pendant l’exercice. La prochaine fois, on repart de là.`
      : end < start
        ? `Redescente en ${end}-back. Ces allers-retours sont normaux : c’est comme ça que le cerveau s’adapte.`
        : `On reste en ${start}-back. Chaque correspondance trouvée remplit la jauge : continue comme ça.`;

    const lines = [
      ['Positions trouvées', `${sp.hits} / ${sp.targets}`],
      ['Positions : fausses alertes', sp.fa],
    ];
    if (sl) lines.push(['Lettres trouvées', `${sl.hits} / ${sl.targets}`], ['Lettres : fausses alertes', sl.fa]);
    if (maxN > start) lines.push(['Plus haut niveau atteint', `${maxN}-back`]);

    return {
      level: start,
      nextLevel: end,
      score,
      headline: `${score} %`,
      headlineSub: 'de bonnes réponses',
      message,
      lines,
      data: { pos: sp, let: sl, maxLevel: maxN },
    };
  },
};
