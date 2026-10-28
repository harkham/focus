// Séquences : retenir une suite de cases (Corsi) ou de chiffres, dans l'ordre ou à l'envers.
import { h, wait, until, flash, keypad, keyFromEvent } from '../ui.js';
import { sfx, tone } from '../audio.js';
import { bounded } from '../gauge.js';

const ROUNDS = 8;
const NOTES = [262, 294, 330, 392, 440, 523, 587, 659, 784]; // une note par case

const rand = n => Math.floor(Math.random() * n);

// Suite sans répétition immédiate (et sans doublon tant que c'est possible).
export function randomSequence(len, size) {
  const seq = [];
  while (seq.length < len) {
    const v = rand(size);
    if (v === seq.at(-1)) continue;
    if (len <= size && seq.includes(v)) continue;
    seq.push(v);
  }
  return seq;
}

const unit = o => (o.type === 'chiffres' ? 'chiffres' : 'cases');

export const sequence = {
  id: 'sequence',
  icon: 'sequence',
  title: 'Séquences',
  subtitle: 'Retenir des suites',
  options: [
    { key: 'type', label: 'Type', choices: [{ value: 'cases', label: 'Cases' }, { value: 'chiffres', label: 'Chiffres' }] },
    { key: 'sens', label: 'Sens', choices: [{ value: 'normal', label: 'Dans l’ordre' }, { value: 'inverse', label: 'À l’envers' }] },
  ],
  defaults: { type: 'cases', sens: 'normal' },
  levelKey: o => `seq:${o.type}:${o.sens}`,
  defaultLevel: () => 3,
  levelName: 'Départ',
  formatLevel: (n, o) => `${n} ${unit(o)}`,

  howTo(o) {
    const what = o.type === 'chiffres' ? 'Des chiffres s’affichent un par un.' : 'Des cases s’allument une par une.';
    const how = o.sens === 'inverse'
      ? 'Reproduis la suite en partant de la fin (la dernière en premier).'
      : 'Reproduis la suite dans le même ordre.';
    return [what, how, `${ROUNDS} essais. La jauge en haut suit tes réussites : une suite réussie l’allonge, deux ratés la raccourcissent.`];
  },

  record(sessions, o) {
    const best = Math.max(0, ...sessions.map(s => s.score));
    return best ? `Record : ${best} ${unit(o)}` : null;
  },
  describeSession: s => `record ${s.score}`,
  perf: s => s.score,
  minutes: () => 2,

  run(api) {
    return api.opts.type === 'chiffres' ? runDigits(api) : runTiles(api);
  },
};

// Boucle commune : `play(span)` présente une suite et renvoie true si elle est réussie.
async function staircase({ setProgress, setInfo, signal, opts, level, gauge }, play) {
  // Jauge courte : une réussite la remplit (suite plus longue), deux ratés la vident.
  const g = gauge({ level, step: bounded(2, 12), size: 4, up: 2, down: 1 });
  const rounds = [];
  for (let r = 0; r < ROUNDS; r++) {
    setProgress(r / ROUNDS);
    setInfo(`${r + 1} / ${ROUNDS}`);
    const span = g.level;
    const ok = await play(span);
    rounds.push({ span, ok });
    ok ? g.hit() : g.miss();
    await wait(ok ? 900 : 1600, signal);
  }
  setProgress(1);

  const wins = rounds.filter(r => r.ok);
  const best = wins.length ? Math.max(...wins.map(r => r.span)) : 0;
  const next = Math.max(2, best ? best - 1 : level - 1);
  const message = best > level
    ? 'Tu as dépassé ta longueur de départ, bien joué.'
    : best
      ? 'Chaque essai entraîne ta mémoire, même les ratés.'
      : 'Pas de réussite cette fois : on repart un cran plus bas.';
  return {
    level,
    nextLevel: next,
    score: best,
    headline: String(best),
    headlineSub: `${unit(opts)} : plus longue suite réussie`,
    message,
    lines: [['Essais réussis', `${wins.length} / ${ROUNDS}`], ['Prochain départ', `${next} ${unit(opts)}`]],
    data: { rounds },
  };
}

function runTiles(api) {
  const { body, signal, opts } = api;
  const reverse = opts.sens === 'inverse';
  const tiles = Array.from({ length: 9 }, () => h('div', { class: 'sq-tile' }));
  const grid = h('div', { class: 'sq-grid' }, tiles);
  const status = h('p', { class: 'stage-status' });
  body.append(status, h('div', { class: 'sq-wrap' }, grid));

  let onTap = null;
  tiles.forEach((t, i) => t.addEventListener('pointerdown', e => { e.preventDefault(); onTap?.(i); }, { signal }));

  return staircase(api, async span => {
    status.textContent = `Regarde bien… (${span} cases)`;
    grid.className = 'sq-grid';
    const seq = randomSequence(span, 9);
    await wait(900, signal);
    for (const i of seq) {
      tiles[i].classList.add('on');
      tone(NOTES[i], { dur: 0.35, vol: 0.08 });
      await wait(550, signal);
      tiles[i].classList.remove('on');
      await wait(250, signal);
    }

    const expected = reverse ? [...seq].reverse() : seq;
    status.textContent = reverse ? 'À toi, en partant de la fin' : 'À toi !';
    grid.classList.add('input');
    const ok = await until(signal, done => {
      let k = 0;
      onTap = i => {
        if (i !== expected[k]) {
          onTap = null;
          flash(tiles[i], 'bad', 900);
          flash(tiles[expected[k]], 'hint', 900);
          return done(false);
        }
        flash(tiles[i], 'tap', 220);
        tone(NOTES[i], { dur: 0.2, vol: 0.08 });
        if (++k === expected.length) { onTap = null; done(true); }
      };
    });
    grid.classList.remove('input');
    grid.classList.add(ok ? 'win' : 'lose');
    status.textContent = ok ? 'Bravo !' : 'Raté : en vert, la case attendue';
    ok ? sfx.good() : sfx.bad();
    return ok;
  });
}

function runDigits(api) {
  const { body, signal, opts } = api;
  const reverse = opts.sens === 'inverse';
  const status = h('p', { class: 'stage-status' });
  const display = h('div', { class: 'dg-display' });
  const slots = h('div', { class: 'dg-slots' });
  const answer = h('p', { class: 'dg-answer' });
  let onKey = null;
  const pad = keypad(k => onKey?.(k));
  body.append(status, h('div', { class: 'dg-main' }, display, slots, answer), pad);
  document.addEventListener('keydown', e => {
    const k = keyFromEvent(e);
    if (k && k !== 'enter') onKey?.(k);
  }, { signal });

  return staircase(api, async span => {
    status.textContent = `Retiens les chiffres… (${span})`;
    pad.classList.add('inactive');
    slots.replaceChildren();
    slots.className = 'dg-slots';
    answer.textContent = '';
    const seq = randomSequence(span, 10);
    await wait(800, signal);
    for (const d of seq) {
      display.textContent = d;
      await wait(700, signal);
      display.textContent = '';
      await wait(250, signal);
    }

    const expected = (reverse ? [...seq].reverse() : seq).join('');
    status.textContent = reverse ? 'Tape-les à l’envers' : 'Tape-les dans l’ordre';
    const boxes = Array.from({ length: span }, () => h('div', { class: 'dg-slot' }));
    slots.replaceChildren(...boxes);
    pad.classList.remove('inactive');
    const input = await until(signal, done => {
      let typed = '';
      onKey = k => {
        if (k === 'back') typed = typed.slice(0, -1);
        else if (/^\d$/.test(k)) typed += k;
        boxes.forEach((b, i) => { b.textContent = typed[i] ?? ''; b.classList.toggle('filled', i < typed.length); });
        if (typed.length === span) { onKey = null; done(typed); }
      };
    });
    pad.classList.add('inactive');
    const ok = input === expected;
    slots.classList.add(ok ? 'good' : 'bad');
    status.textContent = ok ? 'Bravo !' : 'Raté';
    if (!ok) answer.textContent = `C’était : ${expected.split('').join(' ')}`;
    ok ? sfx.good() : sfx.bad();
    return ok;
  });
}
