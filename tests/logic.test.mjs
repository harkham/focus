// Tests de la logique des exercices (sans navigateur) : node --test tests/logic.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = globalThis;
const { nextItem } = await import('../js/exercises/nback.js');
const { levelGauge, bounded } = await import('../js/gauge.js');
const { randomSequence } = await import('../js/exercises/sequence.js');
const { LEVELS, MAX_LEVEL, makeQuestion } = await import('../js/exercises/calcul.js');
const { tokenize, pivotIndex, wordDelay, stepSpeed, pickTexts, SPEEDS } = await import('../js/exercises/lecture.js');
const { TEXTS } = await import('../js/exercises/textes.js');
const { sentenceStart } = await import('../js/exercises/lecture.js');
const gng = await import('../js/exercises/gonogo.js');
const st = await import('../js/exercises/stroop.js');
const sc = await import('../js/exercises/schulte.js');
const sv = await import('../js/exercises/suivi.js');
const vg = await import('../js/exercises/veille.js');
const { sessionRanks, dayScores, compareBy } = await import('../js/bilan.js');
const { planFor, planMinutes } = await import('../js/screens/seance.js');
const relax = await import('../js/relax.js');
const sons = await import('../js/sons.js');
const { EXERCISES } = await import('../js/exercises/index.js');

test('N-back : environ 30 % de correspondances, aucune juste après un changement de niveau', () => {
  for (const n of [1, 2, 4]) {
    const seq = [];
    let matches = 0, total = 0;
    for (let i = 0; i < 20000; i++) {
      const canMatch = i % 50 >= n; // un « changement de niveau » tous les 50 tours
      seq.push(nextItem(seq, i, n, 8, canMatch));
      assert.ok(seq[i] >= 0 && seq[i] < 8);
      if (i >= n && seq[i] === seq[i - n]) {
        assert.ok(canMatch, `correspondance interdite au tour ${i}`);
        matches++;
      }
      if (canMatch) total++;
    }
    assert.ok(Math.abs(matches / total - 0.3) < 0.02, `n=${n} : ${matches / total}`);
  }
});

test('Jauge : pleine → niveau supérieur, vide → niveau inférieur, repart du milieu', () => {
  const g = levelGauge({ level: 2, step: bounded(1, 4), size: 6, up: 1, down: 2 });
  assert.equal(g.value, 3);
  assert.equal(g.hit(), 0);
  assert.equal(g.hit(), 0);
  assert.equal(g.hit(), 1); // 3 réussites depuis le milieu
  assert.equal(g.level, 3);
  assert.equal(g.value, 3);
  assert.equal(g.miss(), 0);
  assert.equal(g.miss(), -1); // 2 erreurs depuis le milieu
  assert.equal(g.level, 2);
  // Aux bornes, la jauge reste pleine (ou vide) sans changer de niveau.
  const top = levelGauge({ level: 4, step: bounded(1, 4), size: 6, up: 1, down: 2 });
  for (let k = 0; k < 10; k++) assert.equal(top.hit(), 0);
  assert.equal(top.level, 4);
  assert.equal(top.value, 6);
  const bottom = levelGauge({ level: 1, step: bounded(1, 4), size: 6, up: 1, down: 2 });
  for (let k = 0; k < 10; k++) assert.equal(bottom.miss(), 0);
  assert.equal(bottom.value, 0);
  assert.equal(bottom.hit(), 0);
  assert.equal(bottom.value, 1);
});

test('Jauge : on se stabilise autour du taux de réussite visé', () => {
  // Avec +1 / −2, un joueur qui réussit 2 fois sur 3 reste en moyenne au même niveau.
  for (const [p, dir] of [[0.9, 1], [0.4, -1]]) {
    const g = levelGauge({ level: 50, step: bounded(1, 100), size: 6, up: 1, down: 2 });
    for (let k = 0; k < 3000; k++) (Math.random() < p ? g.hit() : g.miss());
    assert.ok(dir > 0 ? g.level > 60 : g.level < 40, `p=${p} → niveau ${g.level}`);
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

test('Lecture : reprise au début de la phrase en cours', () => {
  const w = ['Il', 'pleut.', 'Le', 'chat', 'dort.', 'Fin'];
  assert.equal(sentenceStart(w, 0), 0);
  assert.equal(sentenceStart(w, 1), 0);
  assert.equal(sentenceStart(w, 3), 2);
  assert.equal(sentenceStart(w, 5), 5);
  assert.equal(sentenceStart(w, 99), 5); // au-delà de la fin : début de la dernière phrase
});

test('Go / No-Go : un quart de carrés, jamais trois d’affilée, départ par des ronds', () => {
  for (let k = 0; k < 300; k++) {
    const t = gng.makeTrials(60, 15);
    assert.equal(t.length, 60);
    assert.equal(t.filter(x => x === 'nogo').length, 15);
    assert.deepEqual(t.slice(0, 3), ['go', 'go', 'go']);
    for (let i = 2; i < t.length; i++) assert.ok(!(t[i] === 'nogo' && t[i - 1] === 'nogo' && t[i - 2] === 'nogo'));
  }
  for (let lv = 1; lv <= gng.MAX_LEVEL; lv++) {
    const p = gng.pace(lv);
    assert.ok(p.show >= 250 && p.gap - 150 >= 300, `rythme ${lv} trop rapide`);
  }
});

test('Stroop : environ un tiers de mots dans leur couleur, encre jamais répétée', () => {
  let same = 0, total = 0;
  for (let k = 0; k < 300; k++) {
    const t = st.makeTrials(40);
    for (let i = 0; i < t.length; i++) {
      assert.ok(t[i].ink >= 0 && t[i].ink < st.COLORS.length && t[i].word >= 0 && t[i].word < st.COLORS.length);
      if (i) assert.notEqual(t[i].ink, t[i - 1].ink);
      if (t[i].ink === t[i].word) same++;
      total++;
    }
  }
  assert.ok(Math.abs(same / total - 1 / 3) < 0.05, `proportion : ${same / total}`);
  assert.equal(st.DEADLINES.length, st.MAX_LEVEL + 1);
  for (let lv = 2; lv <= st.MAX_LEVEL; lv++) assert.ok(st.DEADLINES[lv] < st.DEADLINES[lv - 1], `niveau ${lv}`);
});

test('Schulte : chaque nombre une seule fois, taille de grille bornée', () => {
  for (let n = sc.MIN_SIZE; n <= sc.MAX_SIZE; n++) {
    const g = sc.makeGrid(n);
    assert.deepEqual([...g].sort((a, b) => a - b), Array.from({ length: n * n }, (_, i) => i + 1));
  }
  assert.equal(sc.nextSize(4, 1), 5);
  assert.equal(sc.nextSize(4, 2), 4);
  assert.equal(sc.nextSize(4, 3), 3);
  assert.equal(sc.nextSize(sc.MAX_SIZE, 0.5), sc.MAX_SIZE);
  assert.equal(sc.nextSize(sc.MIN_SIZE, 9), sc.MIN_SIZE);
});

test('Suivi : les billes restent dans la zone, gardent leur vitesse et ne se chevauchent pas', () => {
  const w = 340, hgt = 470, r = 20, v = 150;
  const balls = sv.makeBalls(12, w, hgt, r, v);
  assert.equal(balls.length, 12);
  const apart = () => {
    let min = Infinity;
    balls.forEach((a, i) => balls.slice(i + 1).forEach(b => { min = Math.min(min, Math.hypot(a.x - b.x, a.y - b.y)); }));
    return min;
  };
  assert.ok(apart() >= 2 * r, 'billes superposées au départ');
  const from = balls.map(b => ({ x: b.x, y: b.y }));
  for (let i = 0; i < 60 * 60; i++) { // une minute à 60 images par seconde
    sv.step(balls, 1 / 60, w, hgt, r);
    for (const b of balls) {
      assert.ok(b.x >= r - 1e-6 && b.x <= w - r + 1e-6 && b.y >= r - 1e-6 && b.y <= hgt - r + 1e-6, 'bille sortie de la zone');
      assert.equal(b.v, v);
      assert.ok(Number.isFinite(b.a));
    }
    assert.ok(apart() >= 1.4 * r, `billes qui se chevauchent : ${apart()}`);
  }
  assert.ok(balls.some((b, i) => Math.hypot(b.x - from[i].x, b.y - from[i].y) > 3 * r), 'rien ne bouge');
  // Même une zone trop petite finit par être remplie.
  assert.equal(sv.makeBalls(12, 200, 200, 20, v).length, 12);
});

test('Suivi : de 2 à 5 billes à suivre, toujours une majorité de leurres, cibles tirées sans doublon', () => {
  for (let lv = 1; lv <= sv.MAX_LEVEL; lv++) {
    const p = sv.params(lv);
    assert.ok(p.track >= 2 && p.track <= 5 && p.total >= 2 * p.track && p.total <= 12);
    assert.ok(p.speed > 0.2 && p.speed < 0.5 && p.seconds >= 5 && p.seconds <= 9);
    if (lv > 1) {
      const q = sv.params(lv - 1);
      assert.ok(p.track >= q.track && p.total >= q.total && p.seconds > q.seconds);
      // À nombre de billes égal, ça va plus vite ; une bille de plus, et la vitesse redescend un peu.
      assert.ok(p.track > q.track ? p.speed < q.speed : p.speed > q.speed, `niveau ${lv}`);
    }
    for (let i = 0; i < 50; i++) {
      const t = sv.pickTargets(p.total, p.track);
      assert.equal(new Set(t).size, p.track);
      assert.ok(t.every(n => Number.isInteger(n) && n >= 0 && n < p.total));
    }
  }
});

test('Veille : une lettre sur cinq est une cible, quel que soit leur nombre, jamais deux fois la même lettre', () => {
  for (const targets of [['K'], ['K', 'R'], ['K', 'R', 'D']]) {
    let prev = null, lures = 0;
    const seen = Object.fromEntries(targets.map(l => [l, 0]));
    const n = 60000;
    for (let i = 0; i < n; i++) {
      const l = vg.nextLetter(targets, 'M', prev);
      assert.ok(vg.LETTERS.includes(l));
      assert.notEqual(l, prev, 'même lettre deux fois de suite');
      if (l in seen) seen[l]++;
      if (l === 'M') lures++;
      prev = l;
    }
    const hits = Object.values(seen).reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(hits / n - 1 / vg.TARGET_EVERY) < 0.012, `${targets.length} cibles : ${hits / n}`);
    assert.ok(Math.abs(lures / n - 1 / vg.LURE_EVERY) < 0.012, `pièges : ${lures / n}`);
    // Chaque cible revient à peu près aussi souvent que les autres.
    for (const c of Object.values(seen)) assert.ok(Math.abs(c / hits - 1 / targets.length) < 0.03);
    // Avant le premier changement, il n'y a pas d'ancienne cible : les cibles gardent leur fréquence.
    prev = null;
    let count = 0;
    for (let i = 0; i < n; i++) {
      prev = vg.nextLetter(targets, null, prev);
      if (targets.includes(prev)) count++;
    }
    assert.ok(Math.abs(count / n - 1 / vg.TARGET_EVERY) < 0.012);
  }
});

test('Veille : de une à trois cibles, un rythme qui accélère doucement, des changements plus fréquents', () => {
  assert.deepEqual([1, 3, 4, 6, 7, vg.MAX_LEVEL].map(lv => vg.params(lv).count), [1, 1, 2, 2, 3, 3]);
  for (let lv = 1; lv <= vg.MAX_LEVEL; lv++) {
    const p = vg.params(lv);
    assert.ok(p.show >= 400, `niveau ${lv} illisible`);
    assert.ok(p.every >= 800, `niveau ${lv} trop rapide pour ${p.count} cibles`);
    assert.ok(p.every - vg.JITTER - p.show >= 150, `niveau ${lv} : lettres collées`);
    const [min, max] = p.block;
    assert.ok(min >= 2 * vg.TARGET_EVERY && min < max);
    for (let i = 0; i < 200; i++) {
      const len = vg.blockLength(lv);
      assert.ok(len >= min && len <= max);
    }
    if (lv > 1) {
      const q = vg.params(lv - 1);
      assert.ok(p.every < q.every && p.show < q.show);
      assert.ok(p.count >= q.count && max < q.block[1]);
    }
  }
  assert.ok(vg.HIDE_FROM > 7 && vg.HIDE_FROM <= vg.MAX_LEVEL);
  for (let i = 0; i < 2000; i++) {
    const next = vg.nextTarget(['K', 'R'], 'M');
    assert.ok(vg.LETTERS.includes(next) && !'KRM'.includes(next));
  }
  assert.ok(vg.LETTERS.includes(vg.nextTarget([], null)));
});

test('Séance : les exercices choisis, une fois chacun, dans l’ordre du catalogue', () => {
  const ids = list => planFor(list).map(s => s.ex.id);
  assert.deepEqual(ids(['lecture', 'nback']), ['nback', 'lecture']);
  assert.deepEqual(ids(['calcul']), ['calcul']);
  assert.deepEqual(ids([]), []);
  // L'exercice Respiration n'existe plus : la respiration se fait le soir, à l'atterrissage.
  assert.deepEqual(ids(['respiration', 'nback']), ['nback']);
  assert.ok(!EXERCISES.some(e => e.id === 'respiration'));
});

test('Bilan : rang parmi les séances voisines et comparaison des jours bas / hauts', () => {
  const day = d => `2026-10-${String(d).padStart(2, '0')}`;
  const at = d => Date.UTC(2026, 9, d);
  // Les bons jours (pairs) ont de meilleurs scores.
  const sessions = Array.from({ length: 20 }, (_, i) => ({ levelKey: 'calcul', ex: 'calcul', day: day(i + 1), at: at(i + 1), score: (i % 2 ? 10 : 30) + i % 3 }));
  const perf = s => s.score;
  const ranks = sessionRanks(sessions, perf);
  assert.equal(ranks.size, 20);
  for (const r of ranks.values()) assert.ok(r >= 0 && r <= 100);
  const scores = dayScores(sessions, perf);
  const checkins = sessions.map((s, i) => ({ day: s.day, sommeil: i % 2 ? 1 : 5 }));
  const cmp = compareBy(checkins, scores, 'sommeil');
  assert.ok(cmp.enough);
  assert.equal(cmp.low.n, 10);
  assert.equal(cmp.high.n, 10);
  assert.ok(cmp.high.mean > cmp.low.mean + 30, JSON.stringify(cmp));
  // Une séance sans mesure (respiration, texte perso) est ignorée.
  assert.equal(sessionRanks([{ levelKey: 'x', at: 0, day: day(1) }], () => null).size, 0);
  assert.ok(!compareBy([], scores, 'sommeil').enough);
});

test('Séance : durée annoncée à partir de l’estimation de chaque exercice', () => {
  assert.ok(planMinutes(planFor(['nback', 'sequence', 'calcul', 'lecture'])) >= 5);
  assert.equal(planMinutes([]), 1);
});

test('Tous les écrans se chargent (pas d’erreur de syntaxe)', async () => {
  for (const f of ['home', 'exercise', 'progress', 'settings', 'seance', 'relax']) {
    await import(`../js/screens/${f}.js`);
  }
});

test('Relaxation : trois rythmes de respiration, à la durée choisie', () => {
  const sum = plan => plan.reduce((a, [i, p, o]) => a + i + p + o, 0);
  // Détente : inspiration de 4 s, expiration qui s'allonge de 6 à 8 s.
  const plan = relax.breathPlan(180);
  plan.forEach(([i, p, o], k) => {
    assert.equal(i, 4);
    assert.equal(p, 0);
    assert.ok(o >= 6 && o <= 8);
    if (k) assert.ok(o >= plan[k - 1][2]);
  });
  assert.equal(plan.at(-1)[2], 8);
  // Cohérence cardiaque : 6 respirations par minute.
  assert.deepEqual(relax.breathPlan(60, 'coherence'), Array(6).fill([5, 0, 5]));
  assert.deepEqual(relax.breathPlan(180, '478')[0], [4, 7, 8]);
  for (const r of relax.RYTHMES) {
    for (const min of relax.DUREES) {
      const t = sum(relax.breathPlan(min * 60, r.id));
      assert.ok(Math.abs(t - min * 60) <= 10, `${r.id}, ${min} min : ${t} s`);
    }
  }
});

test('Sons : chaque son a sa source et son icône, les enregistrements sont gardés hors connexion', async () => {
  const { readFile, access } = await import('node:fs/promises');
  const sw = await readFile(new URL('../sw.js', import.meta.url), 'utf8');
  const ids = sons.SOUNDS.map(s => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const s of sons.SOUNDS) {
    assert.ok(s.file || s.noise, s.id);
    if (!s.file) continue;
    await access(new URL(`../${s.file}`, import.meta.url));
  }
  const icons = await readFile(new URL('../js/icons.js', import.meta.url), 'utf8');
  for (const s of sons.SOUNDS) assert.ok(icons.includes(`\n  ${s.icon}: `), `icône ${s.icon}`);
  assert.match(sw, /pathname\.includes\('\/sons\/'\)/); // mis en cache à la première écoute
  assert.ok(sw.includes(`const SOUNDS = '${sons.SOUNDS_CACHE}';`), 'même nom de cache dans sw.js et sons.js');
  // Aucun fichier oublié dans le dossier, boucles longues, poids annoncé juste.
  const { readdir, stat } = await import('node:fs/promises');
  const dir = new URL('../sons/', import.meta.url);
  const onDisk = (await readdir(dir)).filter(f => f.endsWith('.m4a')).map(f => `sons/${f}`).sort();
  assert.deepEqual(onDisk, [...sons.FILES].sort());
  let bytes = 0;
  for (const f of sons.FILES) bytes += (await stat(new URL(`../${f}`, import.meta.url))).size;
  assert.ok(Math.abs(bytes / 1e6 - sons.FILES_MO) < 3, `${(bytes / 1e6).toFixed(1)} Mo`);
  for (const f of sons.FILES) {
    const size = (await stat(new URL(`../${f}`, import.meta.url))).size;
    assert.ok(size > 128000 / 8 * 55, `${f} : boucle trop courte`); // au moins 55 s environ à 128 kbit/s
  }
});

test('Sons : mélange nettoyé, volume progressif', () => {
  assert.deepEqual(sons.cleanMix({ pluie: 0.6, vagues: 0, inconnu: 1, feu: 3, vent: 'x' }), { pluie: 0.6, feu: 1 });
  assert.deepEqual(sons.cleanMix(null), {});
  assert.equal(sons.levelGain(0), 0);
  assert.equal(sons.levelGain(1), 1);
  assert.ok(sons.levelGain(0.5) < 0.5); // le bas de la course reste fin
  assert.ok(sons.TIMERS.includes(0)); // « sans fin »
});

test('Sons : mélanges enregistrés (nom proposé, comparaison, ajout et nettoyage)', () => {
  const { sameMix, mixName, addPreset, cleanPresets, MAX_PRESETS, PRESET_NAME_MAX } = sons;
  assert.equal(mixName({ feu: 0.3, pluie: 0.8 }), 'Pluie et Feu de bois');
  assert.equal(mixName({ pluie: 0.8, feu: 0.5, chat: 0.2 }), 'Pluie, Feu de bois et Chat');
  assert.equal(mixName({ pluie: 0.8, feu: 0.5, chat: 0.2, vent: 0.1 }), 'Pluie, Feu de bois et 2 autres');
  assert.equal(mixName({}), '');
  assert.ok(sameMix({ pluie: 0.6, feu: 0.3 }, { feu: 0.31, pluie: 0.6, inconnu: 1 }));
  assert.ok(!sameMix({ pluie: 0.6 }, { pluie: 0.6, feu: 0.3 }));
  assert.ok(!sameMix({ pluie: 0.6 }, { pluie: 0.4 }));
  // Même nom (casse ignorée) : le mélange est mis à jour, pas dupliqué.
  let list = addPreset([], '  Orage  ', { pluie: 0.6, tonnerre: 0.4 }, 'a');
  assert.deepEqual(list, [{ id: 'a', name: 'Orage', mix: { pluie: 0.6, tonnerre: 0.4 } }]);
  list = addPreset(list, 'orage', { pluie: 1 }, 'b');
  assert.deepEqual(list, [{ id: 'a', name: 'orage', mix: { pluie: 1 } }]);
  assert.equal(addPreset([], '', { feu: 0.5 }, 'c')[0].name, 'Feu de bois');
  assert.equal(addPreset([], 'x'.repeat(80), { feu: 0.5 }, 'd')[0].name.length, PRESET_NAME_MAX);
  for (let i = 0; list.length < MAX_PRESETS; i++) list = addPreset(list, `M${i}`, { feu: 0.5 }, `id${i}`);
  assert.equal(addPreset(list, 'De trop', { feu: 0.5 }, 'z').length, MAX_PRESETS);
  // Données abîmées ou anciennes : on garde ce qui est utilisable.
  assert.deepEqual(cleanPresets([{ id: 'a', name: '', mix: { chat: 2, inconnu: 1 } }, { id: 'b', name: 'Vide', mix: {} }, null, { name: 'Sans id', mix: { feu: 1 } }]),
    [{ id: 'a', name: 'Chat', mix: { chat: 1 } }]);
  assert.deepEqual(cleanPresets('rien'), []);
});
