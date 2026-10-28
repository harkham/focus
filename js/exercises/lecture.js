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

export const lecture = {
  id: 'lecture',
  icon: 'lecture',
  title: 'Lecture flash',
  subtitle: 'Lire un mot à la fois',
  options: [],
  defaults: {},
  levelKey: () => 'lecture',
  defaultLevel: () => 250,
  levelName: 'Vitesse',
  formatLevel: n => `${n} mots/min`,
  adjustLevel: stepSpeed,

  howTo(o, wpm) {
    const n = store.settings.lectureTexts;
    return [
      `Les mots d’un court texte apparaissent un par un au centre de l’écran, à ${wpm} mots par minute.`,
      'Garde les yeux fixés sur le repère du milieu : chaque mot vient s’y placer, pas besoin de bouger le regard.',
      `${n > 1 ? `${n} textes, chacun suivi` : 'Le texte est suivi'} de 3 questions. Impossible de revenir en arrière : reste bien concentré.`,
      'Au moins 80 % de bonnes réponses : la vitesse augmente. Moins de 60 % : elle ralentit. Tu peux aussi la régler toi-même avec − et +.',
    ];
  },

  record(sessions) {
    const ok = sessions.filter(s => s.score >= 80);
    return ok.length ? `Record : ${Math.max(...ok.map(s => s.level))} mots/min bien compris` : null;
  },
  describeSession: s => `${s.level} mots/min · ${s.score} %`,

  async run({ body, setProgress, setInfo, signal, level: wpm }) {
    const readIds = store.sessions.filter(s => s.ex === 'lecture').flatMap(s => s.data?.texts ?? []);
    const texts = pickTexts(TEXTS, readIds, store.settings.lectureTexts);
    const base = 60000 / wpm;
    setInfo(`${wpm} mots/min`);

    const status = h('p', { class: 'stage-status' });
    const pre = h('span', { class: 'rd-pre' });
    const pivot = h('span', { class: 'rd-pivot' });
    const post = h('span', { class: 'rd-post' });
    const word = h('div', { class: 'rd-word' }, pre, pivot, post);
    const frame = h('div', { class: 'rd-frame' }, h('span', { class: 'rd-tick top' }), word, h('span', { class: 'rd-tick bottom' }));
    const main = h('div', { class: 'rd-main' }, frame);
    const foot = h('div', { class: 'rd-foot' });
    body.append(status, main, foot);

    let onKey = null;
    document.addEventListener('keydown', e => { if (!e.repeat) onKey?.(e.key); }, { signal });

    const show = w => {
      pre.textContent = w.pre;
      pivot.textContent = w.pivot;
      post.textContent = w.post;
      word.style.fontSize = w.scale < 1 ? `${w.scale}em` : '';
    };
    const clear = () => show({ pre: '', pivot: '', post: '', scale: 1 });

    const prepare = text => tokenize(text).map(w => {
      const c = [...w];
      const p = pivotIndex(w);
      const side = Math.max(p, c.length - p - 1) + 0.5;
      return { pre: c.slice(0, p).join(''), pivot: c[p], post: c.slice(p + 1).join(''), scale: Math.min(1, FIT / side), delay: wordDelay(w, base) };
    });

    async function ready(k) {
      status.textContent = texts.length > 1 ? `${texts[k].title} (texte ${k + 1} sur ${texts.length})` : texts[k].title;
      main.replaceChildren(frame);
      clear();
      if (k === 0) return; // le premier texte démarre directement après « Commencer »
      const btn = h('button', { type: 'button', class: 'btn btn-primary btn-block btn-lg' }, 'Lire le texte suivant');
      foot.replaceChildren(btn);
      await until(signal, done => {
        btn.onclick = () => done();
        onKey = key => { if (key === 'Enter' || key === ' ') done(); };
      });
      onKey = null;
      foot.replaceChildren();
    }

    async function read(k) {
      const words = prepare(texts[k].text);
      await countdown(body, signal);
      status.textContent = '';
      let t = performance.now();
      for (let i = 0; i < words.length; i++) {
        show(words[i]);
        setProgress((k + i / words.length) / texts.length);
        t += words[i].delay;
        await waitUntil(t, signal);
      }
      clear();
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
    const next = score >= 80 ? stepSpeed(wpm, 1) : score < 60 ? stepSpeed(wpm, -1) : wpm;
    const message = next > wpm
      ? `Tout compris ou presque : on accélère à ${next} mots/min.`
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
      ],
      data: { texts: texts.map(t => t.id), right, total, words },
    };
  },
};
