// Lecture flash : les mots d'un texte s'affichent un par un au centre de l'écran,
// puis quelques questions vérifient la compréhension.
import { h, wait, waitUntil, until, countdown, fr } from '../ui.js';
import { sfx } from '../audio.js';
import { store } from '../store.js';
import { TEXTS } from './textes.js';

export const SPEEDS = [100, 125, 150, 175, 200, 225, 250, 275, 300, 325, 350, 375, 400, 450, 500, 550, 600, 700, 800, 900, 1000];
const FIT = 9.5; // lettres de chaque côté du repère qui tiennent à la taille normale

const rand = n => Math.floor(Math.random() * n);

function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Vitesse voisine dans la liste (dir : -1 ou +1), bornée aux extrêmes.
export function stepSpeed(wpm, dir) {
  let i = 0;
  SPEEDS.forEach((s, k) => { if (Math.abs(s - wpm) < Math.abs(SPEEDS[i] - wpm)) i = k; });
  return SPEEDS[Math.min(SPEEDS.length - 1, Math.max(0, i + dir))];
}

const OPENING = /^[«“(]+$/u;
const CLOSING = /^[»”)?!:;,.…]+$/u;

// Découpe un texte en mots à afficher. La ponctuation isolée par des espaces
// (« ? », « : », guillemets) reste collée au mot voisin ; l'espace insécable
// relie des mots à montrer ensemble (« 7 h 42 »).
export function tokenize(text) {
  const words = [];
  let open = '';
  for (const raw of text.normalize('NFC').split(/[ \t\r\n]+/)) {
    if (!raw) continue;
    if (OPENING.test(raw)) open += raw + '\u202f';
    else if (CLOSING.test(raw) && words.length && !open) words[words.length - 1] += (/^[,.…)]/.test(raw) ? '' : '\u202f') + raw;
    else { words.push(open + raw); open = ''; }
  }
  if (open) words.push(open.trim());
  return words;
}

const isLetter = c => /[\p{L}\p{N}]/u.test(c);

// Lettre de fixation, un peu avant le milieu du mot : c'est elle qui se place sur le repère.
export function pivotIndex(word) {
  const c = [...word];
  let a = 0, b = c.length;
  while (a < b && !isLetter(c[a])) a++;
  while (b > a && !isLetter(c[b - 1])) b--;
  const n = b - a;
  if (!n) return Math.floor((c.length - 1) / 2);
  return a + (n < 2 ? 0 : n < 6 ? 1 : n < 10 ? 2 : n < 14 ? 3 : 4);
}

// Durée d'affichage d'un mot : un peu plus pour les mots longs, une pause après
// une virgule et une plus longue en fin de phrase, comme quand on lit.
export function wordDelay(word, baseMs) {
  const n = word.replace(/[^\p{L}\p{N}]/gu, '').length;
  let f = 1;
  if (n > 8) f += 0.3;
  if (n > 12) f += 0.3;
  if (/[.!?…][^\p{L}\p{N}]*$/u.test(word)) f += 1;
  else if (/[,;:][^\p{L}\p{N}]*$/u.test(word)) f += 0.5;
  return baseMs * f;
}

// Les textes les moins récemment lus d'abord (ceux jamais lus en priorité, au hasard).
// readIds : identifiants des textes déjà lus, du plus ancien au plus récent.
export function pickTexts(bank, readIds, count) {
  const last = new Map();
  readIds.forEach((id, i) => last.set(id, i));
  return shuffle([...bank])
    .sort((a, b) => (last.get(a.id) ?? -1) - (last.get(b.id) ?? -1))
    .slice(0, count);
}

// Début de la phrase qui contient le mot `pos` (pour reprendre une lecture avec du contexte).
export function sentenceStart(words, pos) {
  let i = Math.min(pos, words.length) - 1;
  while (i >= 0 && !/[.!?…][^\p{L}\p{N}]*$/u.test(words[i])) i--;
  return i + 1;
}

// Zone de lecture commune aux deux modes : repère central, mot aligné sur sa lettre de fixation.
function readerUI(body, wpm) {
  let base = 60000 / wpm;
  const status = h('p', { class: 'stage-status' });
  const pre = h('span', { class: 'rd-pre' });
  const pivot = h('span', { class: 'rd-pivot' });
  const post = h('span', { class: 'rd-post' });
  const word = h('div', { class: 'rd-word' }, pre, pivot, post);
  const frame = h('div', { class: 'rd-frame' }, h('span', { class: 'rd-tick top' }), word, h('span', { class: 'rd-tick bottom' }));
  const main = h('div', { class: 'rd-main' }, frame);
  const foot = h('div', { class: 'rd-foot' });
  body.append(status, main, foot);

  const show = w => {
    pre.textContent = w.pre;
    pivot.textContent = w.pivot;
    post.textContent = w.post;
    word.style.fontSize = w.scale < 1 ? `${w.scale}em` : '';
  };
  const prepare = w => {
    const c = [...w];
    const p = pivotIndex(w);
    const side = Math.max(p, c.length - p - 1) + 0.5;
    return { pre: c.slice(0, p).join(''), pivot: c[p], post: c.slice(p + 1).join(''), scale: Math.min(1, FIT / side), delay: wordDelay(w, base) };
  };
  return {
    status, main, foot, frame, show, prepare,
    clear: () => show({ pre: '', pivot: '', post: '', scale: 1 }),
    setWpm: v => { base = 60000 / v; },
  };
}

const wordCount = text => tokenize(text).length;
// Nombre de textes : réglage général, sauf pendant l'atterrissage du soir (une seule histoire).
const textCount = o => o?.texts ?? store.settings.lectureTexts;
const nf = new Intl.NumberFormat('fr-FR');

export const lecture = {
  id: 'lecture',
  icon: 'lecture',
  title: 'Lecture flash',
  subtitle: 'Lire un mot à la fois',
  options: [
    { key: 'source', label: 'Texte', choices: [{ value: 'histoires', label: 'Histoires' }, { value: 'perso', label: 'Mon texte' }] },
  ],
  defaults: { source: 'histoires' },
  seanceOpts: o => ({ ...o, source: 'histoires' }), // la séance mesure la compréhension
  soirOpts: o => ({ ...o, source: 'histoires', texts: 1 }),
  levelKey: () => 'lecture',
  defaultLevel: () => 250,
  levelName: 'Vitesse',
  formatLevel: n => `${n} mots/min`,
  adjustLevel: stepSpeed,

  howTo(o, wpm) {
    if (o.source === 'perso') {
      return [
        'Colle n’importe quel texte ci-dessous : un article, un mail, un chapitre de livre.',
        `Les mots défilent un par un au centre de l’écran, à ${wpm} mots par minute.`,
        'Touche l’écran ou appuie sur Espace pour mettre en pause. La lecture reprend au début de la phrase.',
        'Si tu t’arrêtes en route, tu reprendras au même endroit la prochaine fois.',
      ];
    }
    const n = textCount(o);
    return [
      `Les mots d’un court texte apparaissent un par un au centre de l’écran, à ${wpm} mots par minute.`,
      'Garde les yeux fixés sur le repère du milieu : chaque mot vient s’y placer, pas besoin de bouger le regard.',
      `${n > 1 ? `${n} textes, chacun suivi` : 'Le texte est suivi'} de 3 questions. Impossible de revenir en arrière : reste bien concentré.`,
      'La jauge en haut monte à chaque bonne réponse et chute à chaque erreur. Pleine : le texte suivant défile plus vite. Vide : plus lentement. Tu peux aussi régler la vitesse toi-même avec − et +.',
    ];
  },

  // Mode « Mon texte » : zone pour coller le texte, avec le nombre de mots et l'endroit de reprise.
  introExtra(o, refresh) {
    if (o.source !== 'perso') return null;
    const info = h('p', { class: 'paste-info' });
    const setInfo = () => {
      const n = wordCount(store.settings.lectureText);
      const pos = store.settings.lecturePos;
      info.textContent = !n ? 'Aucun texte pour l’instant.'
        : pos > 0 && pos < n ? `${nf.format(n)} mots. Reprise au mot ${nf.format(pos + 1)}.`
          : `${nf.format(n)} mots, environ ${Math.max(1, Math.round(n / 250))} min à 250 mots/min.`;
    };
    setInfo();
    const area = h('textarea', {
      class: 'paste-area', rows: 7, placeholder: 'Colle ton texte ici…', 'aria-label': 'Texte à lire',
      oninput: e => {
        store.setSetting('lectureText', e.target.value);
        store.setSetting('lecturePos', 0);
        setInfo();
      },
    });
    area.value = store.settings.lectureText;
    const pos = store.settings.lecturePos;
    return h('div', { class: 'paste-card' },
      area,
      h('div', { class: 'paste-foot' },
        info,
        pos > 0 && h('button', { type: 'button', class: 'link-btn', onclick: () => { store.setSetting('lecturePos', 0); refresh(); } }, 'Recommencer au début'),
        store.settings.lectureText && h('button', {
          type: 'button', class: 'link-btn', onclick: () => { store.setSetting('lectureText', ''); store.setSetting('lecturePos', 0); refresh(); },
        }, 'Effacer')));
  },
  cannotStart: o => (o.source === 'perso' && !wordCount(store.settings.lectureText) ? 'Colle d’abord un texte à lire.' : null),

  record(sessions) {
    const reached = sessions.filter(s => !s.data?.perso).map(s => s.data?.maxLevel ?? (s.score >= 80 ? s.level : 0));
    const best = Math.max(0, ...reached);
    return best ? `Record : ${best} mots/min` : null;
  },
  describeSession: s => (s.data?.perso ? `${s.level} mots/min, ${nf.format(s.data.words)} mots` : `${s.data?.maxLevel ?? s.level} mots/min, ${s.score} %`),
  // Performance comparable d'un jour à l'autre (pour le bilan) : vitesse pondérée par la compréhension.
  perf: s => (s.data?.perso ? null : (s.data?.maxLevel ?? s.level) * (s.score / 100)),
  minutes: o => textCount(o) * 1.3,

  run(api) {
    return api.opts.source === 'perso' ? runPerso(api) : runStories(api);
  },
};

// Histoires : lecture sans pause, puis 3 questions par texte ; la vitesse s'adapte à la compréhension.
async function runStories({ body, setProgress, signal, opts, level: wpm, gauge }) {
  const readIds = store.sessions.filter(s => s.ex === 'lecture').flatMap(s => s.data?.texts ?? []);
  const texts = pickTexts(TEXTS, readIds, textCount(opts));
  // 3 bonnes réponses depuis le milieu de la jauge : le texte suivant défile plus vite ; 2 erreurs : moins vite.
  const g = gauge({ level: wpm, step: stepSpeed, size: 6, up: 1, down: 2 });
  let maxLevel = wpm;
  const ui = readerUI(body, wpm);
  const { status, main, foot, frame } = ui;

  let onKey = null;
  document.addEventListener('keydown', e => { if (!e.repeat) onKey?.(e.key); }, { signal });

  async function ready(k) {
    status.textContent = texts.length > 1 ? `${texts[k].title} (texte ${k + 1} sur ${texts.length})` : texts[k].title;
    main.replaceChildren(frame);
    ui.clear();
    if (k === 0) return; // le premier texte démarre directement après « Commencer »
    const btn = h('button', { type: 'button', class: 'btn btn-ex btn-block btn-lg' }, 'Lire le texte suivant');
    foot.replaceChildren(btn);
    await until(signal, done => {
      btn.onclick = () => done();
      onKey = key => { if (key === 'Enter' || key === ' ') done(); };
    });
    onKey = null;
    foot.replaceChildren();
  }

  async function read(k) {
    ui.setWpm(g.level);
    const words = tokenize(texts[k].text).map(ui.prepare);
    await countdown(body, signal);
    status.textContent = '';
    let t = performance.now();
    for (let i = 0; i < words.length; i++) {
      ui.show(words[i]);
      setProgress((k + i / words.length) / texts.length);
      t += words[i].delay;
      await waitUntil(t, signal);
    }
    ui.clear();
    await wait(400, signal);
    return words.length;
  }

  async function quiz(k) {
    const qs = texts[k].questions;
    let right = 0;
    for (let j = 0; j < qs.length; j++) {
      const [q, good, ...bad] = qs[j];
      const choices = shuffle([good, ...bad]);
      status.textContent = `Question ${j + 1} sur ${qs.length}`;
      let pick = null;
      const btns = choices.map((c, i) => h('button', { type: 'button', class: 'rd-choice', onclick: () => pick?.(i) },
        h('span', {}, fr(c)), h('kbd', {}, i + 1)));
      const list = h('div', { class: 'rd-choices' }, btns);
      main.replaceChildren(h('div', { class: 'rd-quiz' }, h('p', { class: 'rd-q' }, fr(q)), list));
      const i = await until(signal, done => {
        pick = done;
        onKey = key => { const n = Number(key) - 1; if (n >= 0 && n < btns.length) done(n); };
      });
      pick = onKey = null;
      list.classList.add('locked');
      const ok = choices[i] === good;
      btns[i].classList.add(ok ? 'good' : 'bad');
      if (!ok) btns[choices.indexOf(good)].classList.add('right');
      ok ? sfx.good() : sfx.bad();
      if (ok) right++;
      ok ? g.hit() : g.miss();
      maxLevel = Math.max(maxLevel, g.level);
      await wait(ok ? 800 : 1800, signal);
    }
    setProgress((k + 1) / texts.length);
    return right;
  }

  let right = 0, words = 0;
  for (let k = 0; k < texts.length; k++) {
    await ready(k);
    words += await read(k);
    right += await quiz(k);
  }

  const total = texts.reduce((a, t) => a + t.questions.length, 0);
  const score = Math.round((100 * right) / total);
  const next = g.level;
  const message = next > wpm
    ? `Tout compris ou presque : on accélère, ${next} mots/min la prochaine fois.`
    : next < wpm
      ? `C’était un peu rapide : on ralentit à ${next} mots/min. Mieux vaut comprendre que lire vite.`
      : score >= 80
        ? 'Tout compris à la vitesse maximale, impressionnant !'
        : score < 60
          ? 'On garde cette vitesse. La concentration se travaille petit à petit.'
          : `On reste à ${wpm} mots/min pour consolider.`;

  return {
    level: wpm,
    nextLevel: next,
    score,
    headline: `${right} / ${total}`,
    headlineSub: 'questions réussies',
    message,
    lines: [
      ['Vitesse', `${wpm} mots/min`],
      ['Compréhension', `${score} %`],
      ['Mots lus', words],
      maxLevel > wpm && ['Vitesse la plus haute', `${maxLevel} mots/min`],
    ].filter(Boolean),
    data: { texts: texts.map(t => t.id), right, total, words, maxLevel },
  };
}

// Mon texte : lecture libre avec pause, la position est gardée si on s'arrête en route.
async function runPerso({ body, setProgress, setInfo, signal, level: wpm }) {
  const raw = tokenize(store.settings.lectureText);
  const saved = store.settings.lecturePos;
  let pos = saved > 0 && saved < raw.length ? sentenceStart(raw, saved) : 0;
  const from = pos;
  setInfo(`${wpm} mots/min`);
  const ui = readerUI(body, wpm);
  const cache = []; // mots préparés au fil de la lecture (un long texte peut en compter des milliers)
  const get = i => (cache[i] ??= ui.prepare(raw[i]));
  const hint = 'Touche l’écran pour mettre en pause';
  ui.status.textContent = pos ? `Reprise au mot ${nf.format(pos + 1)} sur ${nf.format(raw.length)}` : hint;

  let reading = false, paused = false;
  let resume = null;
  const toggle = () => {
    if (!reading) return;
    if (!paused) { paused = true; return; }
    paused = false;
    resume?.();
  };
  body.addEventListener('pointerdown', e => { e.preventDefault(); toggle(); }, { signal });
  document.addEventListener('keydown', e => { if (e.key === ' ' && !e.repeat) { e.preventDefault(); toggle(); } }, { signal });

  const started = performance.now();
  let pausedMs = 0;
  try {
    await countdown(body, signal);
    ui.status.textContent = '';
    reading = true;
    let t = performance.now();
    while (pos < raw.length) {
      if (paused) {
        const p0 = performance.now();
        store.setSetting('lecturePos', pos);
        ui.status.textContent = 'En pause : touche pour reprendre';
        body.classList.add('paused');
        await until(signal, done => { resume = done; });
        resume = null;
        body.classList.remove('paused');
        ui.status.textContent = '';
        pos = sentenceStart(raw, pos); // on relit la phrase en cours pour garder le fil
        pausedMs += performance.now() - p0;
        t = performance.now();
      }
      const w = get(pos);
      ui.show(w);
      setProgress(pos / raw.length);
      t += w.delay;
      await waitUntil(t, signal);
      pos++;
      if (pos % 20 === 0) store.setSetting('lecturePos', pos);
    }
  } finally {
    store.setSetting('lecturePos', pos >= raw.length ? 0 : pos);
  }
  ui.clear();
  setProgress(1);

  const read = raw.length - from;
  const minutes = Math.max(1, Math.round((performance.now() - started - pausedMs) / 60000));
  return {
    level: wpm,
    nextLevel: wpm,
    score: null,
    headline: nf.format(read),
    headlineSub: read > 1 ? 'mots lus' : 'mot lu',
    message: 'Texte terminé. Colle-en un autre quand tu veux.',
    lines: [
      ['Vitesse', `${wpm} mots/min`],
      ['Temps de lecture', `${minutes} min`],
    ],
    data: { perso: true, words: read },
  };
}
