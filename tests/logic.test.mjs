// Tests de la logique des exercices (sans navigateur) : node --test tests/logic.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = globalThis;
const { makeSequence } = await import('../js/exercises/nback.js');
const { randomSequence } = await import('../js/exercises/sequence.js');
const { LEVELS, MAX_LEVEL, makeQuestion } = await import('../js/exercises/calcul.js');
const { tokenize, pivotIndex, wordDelay, stepSpeed, pickTexts, SPEEDS } = await import('../js/exercises/lecture.js');
const { TEXTS } = await import('../js/exercises/textes.js');

test('N-back : exactement le nombre de correspondances demandé', () => {
  for (let n = 1; n <= 6; n++) {
    for (let k = 0; k < 200; k++) {
      const len = 20 + n;
      const seq = makeSequence(len, n, 8, 6);
      assert.equal(seq.length, len);
      let matches = 0;
      for (let i = n; i < len; i++) if (seq[i] === seq[i - n]) matches++;
      assert.equal(matches, 6);
      assert.ok(seq.every(v => v >= 0 && v < 8));
    }
  }
});

test('Séquences : pas de répétition immédiate, pas de doublon si possible', () => {
  for (let len = 2; len <= 12; len++) {
    for (let k = 0; k < 200; k++) {
      const seq = randomSequence(len, 9);
      assert.equal(seq.length, len);
      for (let i = 1; i < len; i++) assert.notEqual(seq[i], seq[i - 1]);
      if (len <= 9) assert.equal(new Set(seq).size, len);
    }
  }
});

test('Calcul : réponses entières positives à tous les niveaux', () => {
  assert.equal(LEVELS.length, MAX_LEVEL + 1);
  for (let lvl = 1; lvl <= MAX_LEVEL; lvl++) {
    for (const gen of LEVELS[lvl]) {
      for (let k = 0; k < 2000; k++) {
        const [text, answer] = gen();
        assert.ok(Number.isInteger(answer) && answer >= 0, `niveau ${lvl} : ${text} = ${answer}`);
      }
    }
  }
});

test('Calcul : la question ne se répète pas deux fois de suite', () => {
  let prev = null;
  for (let k = 0; k < 500; k++) {
    const q = makeQuestion(1, prev);
    assert.notEqual(q.text, prev);
    prev = q.text;
  }
});

test('Lecture : la ponctuation isolée reste collée au mot voisin', () => {
  assert.deepEqual(tokenize('Il dit : « Bonjour ! » Puis il part.'),
    ['Il', 'dit\u202f:', '«\u202fBonjour\u202f!\u202f»', 'Puis', 'il', 'part.']);
  assert.deepEqual(tokenize('Le train de 7\u00a0h\u00a042\n   part.'), ['Le', 'train', 'de', '7\u00a0h\u00a042', 'part.']);
});

test('Lecture : lettre de fixation un peu avant le milieu, ponctuation ignorée', () => {
  assert.equal(pivotIndex('a'), 0);
  assert.equal(pivotIndex('le'), 1);
  assert.equal(pivotIndex('maison'), 2);
  assert.equal(pivotIndex('extraordinairement'), 4);
  assert.equal([...'«\u202fBonjour'][pivotIndex('«\u202fBonjour')], 'n');
});

test('Lecture : pauses après la ponctuation et sur les mots longs', () => {
  assert.equal(wordDelay('chat', 200), 200);
  assert.equal(wordDelay('chat,', 200), 300);
  assert.equal(wordDelay('chat.', 200), 400);
  assert.equal(Math.round(wordDelay('vaisselle\u202f».', 200)), 460);
  assert.equal(Math.round(wordDelay('extraordinairement', 200)), 320);
});

test('Lecture : la vitesse avance d’un cran et reste dans les bornes', () => {
  assert.equal(stepSpeed(250, 1), 275);
  assert.equal(stepSpeed(250, -1), 225);
  assert.equal(stepSpeed(SPEEDS[0], -1), SPEEDS[0]);
  assert.equal(stepSpeed(SPEEDS.at(-1), 1), SPEEDS.at(-1));
  assert.equal(stepSpeed(260, 0), 250);
});

test('Lecture : les textes jamais lus passent en premier, puis les plus anciens', () => {
  const bank = ['a', 'b', 'c', 'd'].map(id => ({ id }));
  for (let k = 0; k < 100; k++) {
    const picked = pickTexts(bank, ['a', 'b', 'c', 'a'], 2).map(t => t.id);
    assert.deepEqual(picked, ['d', 'b']);
    assert.equal(new Set(pickTexts(bank, [], 3).map(t => t.id)).size, 3);
  }
});

test('Lecture : banque de textes bien formée', () => {
  assert.ok(TEXTS.length >= 10);
  assert.equal(new Set(TEXTS.map(t => t.id)).size, TEXTS.length);
  for (const t of TEXTS) {
    const n = tokenize(t.text).length;
    assert.ok(n >= 90 && n <= 200, `${t.id} : ${n} mots`);
    assert.ok(!/['"]/.test(t.text + t.title), `${t.id} : apostrophe ou guillemet droit`);
    assert.equal(t.questions.length, 3, t.id);
    for (const q of t.questions) {
      assert.equal(q.length, 4, `${t.id} : ${q[0]}`);
      assert.equal(new Set(q.slice(1)).size, 3, `${t.id} : réponses en double`);
      assert.ok(!/['"]/.test(q.join('')), `${t.id} : apostrophe droite dans « ${q[0]} »`);
    }
  }
});
