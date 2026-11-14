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
const bs = await import('../js/exercises/bascule.js');
const vg = await import('../js/exercises/veille.js');
const tp = await import('../js/exercises/tempo.js');
const { breathCycles, RHYTHMS } = await import('../js/exercises/respiration.js');
const { sessionRanks, dayScores, compareBy } = await import('../js/bilan.js');
const { planFor, planMinutes } = await import('../js/screens/seance.js');
const soir = await import('../js/soir.js');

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

test('Bascule : la question change plus souvent avec le niveau, jamais plus de cinq chiffres d’affilée', () => {
  const rate = level => {
    let prev = null, switches = 0;
    const n = 20000;
    for (let i = 0; i < n; i++) {
      const t = bs.nextTrial(prev, level);
      assert.ok(bs.DIGITS.includes(t.digit) && t.digit !== 5);
      assert.ok(bs.RULES[t.rule]);
      if (prev) {
        assert.notEqual(t.digit, prev.digit);
        assert.equal(t.switched, t.rule !== prev.rule);
        assert.equal(t.run, t.switched ? 1 : prev.run + 1);
      } else assert.ok(!t.switched && t.run === 1);
      assert.ok(t.run <= 5);
      if (t.switched) switches++;
      prev = t;
    }
    return switches / n;
  };
  const low = rate(1), high = rate(bs.MAX_LEVEL);
  assert.ok(low > 0.2 && low < 0.36, `niveau 1 : ${low}`);
  assert.ok(Math.abs(high - 0.5) < 0.03, `niveau max : ${high}`);
  assert.equal(bs.DEADLINES.length, bs.MAX_LEVEL + 1);
  for (let lv = 2; lv <= bs.MAX_LEVEL; lv++) assert.ok(bs.DEADLINES[lv] < bs.DEADLINES[lv - 1], `niveau ${lv}`);
});

test('Bascule : bonne réponse selon la règle, autant de chiffres piégeux que de simples', () => {
  const { parite, taille } = bs.RULES;
  assert.deepEqual(bs.DIGITS.map(parite.side), [0, 1, 0, 1, 1, 0, 1, 0]); // impair à gauche, pair à droite
  assert.deepEqual(bs.DIGITS.map(taille.side), [0, 0, 0, 0, 1, 1, 1, 1]); // petit à gauche, grand à droite
  // La moitié des chiffres demandent une réponse différente selon la question.
  assert.equal(bs.DIGITS.filter(d => parite.side(d) !== taille.side(d)).length, 4);
});

test('Veille : une cible toutes les N lettres, autant d’anciennes cibles, jamais deux fois la même lettre', () => {
  for (const level of [1, 5, vg.MAX_LEVEL]) {
    const every = vg.params(level).targetEvery;
    let prev = null, targets = 0, lures = 0;
    const n = 60000;
    for (let i = 0; i < n; i++) {
      const l = vg.nextLetter(level, 'K', 'M', prev);
      assert.ok(vg.LETTERS.includes(l));
      assert.notEqual(l, prev, 'même lettre deux fois de suite');
      if (l === 'K') targets++;
      if (l === 'M') lures++;
      prev = l;
    }
    assert.ok(Math.abs(targets / n - 1 / every) < 0.012, `niveau ${level} : ${targets / n}`);
    assert.ok(Math.abs(lures / targets - 1) < 0.12, `pièges niveau ${level} : ${lures / targets}`);
    // Avant le premier changement, il n'y a pas d'ancienne cible : la cible garde sa fréquence.
    prev = null; targets = 0;
    for (let i = 0; i < n; i++) {
      prev = vg.nextLetter(level, 'K', null, prev);
      if (prev === 'K') targets++;
    }
    assert.ok(Math.abs(targets / n - 1 / every) < 0.012);
  }
});

test('Veille : le rythme accélère avec le niveau, la cible change de plus en plus souvent', () => {
  for (let lv = 1; lv <= vg.MAX_LEVEL; lv++) {
    const p = vg.params(lv);
    assert.ok(p.show >= 250, `niveau ${lv} illisible`);
    assert.ok(p.every - vg.JITTER - p.show >= 150, `niveau ${lv} : lettres collées`);
    const [min, max] = p.block;
    assert.ok(min >= 2 * p.targetEvery - 6 && min < max);
    for (let i = 0; i < 200; i++) {
      const len = vg.blockLength(lv);
      assert.ok(len >= min && len <= max);
    }
    if (lv > 1) {
      const q = vg.params(lv - 1);
      assert.ok(p.every < q.every && p.show < q.show);
      assert.ok(p.targetEvery >= q.targetEvery && max < q.block[1]);
    }
  }
  for (let i = 0; i < 2000; i++) {
    const next = vg.nextTarget('K', 'M');
    assert.ok(vg.LETTERS.includes(next) && next !== 'K' && next !== 'M');
  }
  assert.ok(vg.LETTERS.includes(vg.nextTarget(null, null)));
});

test('Tempo : durées dans la plage et sans redite, cible de plus en plus étroite', () => {
  for (let lv = 1; lv <= tp.MAX_LEVEL; lv++) {
    const [min, max] = tp.range(lv);
    assert.ok(max - min + 1 >= 6, `plage trop courte au niveau ${lv}`);
    const used = [];
    for (let k = 0; k < 6; k++) {
      const d = tp.pickDuration(lv, used);
      assert.ok(Number.isInteger(d) && d >= min && d <= max);
      assert.ok(!used.includes(d));
      used.push(d);
    }
    if (lv > 1) assert.ok(tp.TOLERANCES[lv] < tp.TOLERANCES[lv - 1]);
  }
  // Toute la plage déjà demandée : on retombe sur une durée valide.
  assert.equal(tp.pickDuration(1, [4, 5, 6, 7, 8, 9, 10]) >= 4, true);
  assert.equal(tp.TOLERANCES.length, tp.MAX_LEVEL + 1);
  assert.ok(tp.judge(10, 11, 1).ok); // 10 % d'écart, 25 % tolérés
  assert.ok(!tp.judge(10, 11, tp.MAX_LEVEL).ok); // 5 % tolérés
  assert.ok(tp.judge(10, 9.6, tp.MAX_LEVEL).ok);
  assert.ok(Math.abs(tp.judge(10, 8, 1).error + 0.2) < 1e-9); // 20 % trop tôt
});

test('Respiration : 6 respirations par minute', () => {
  assert.equal(breathCycles(2, RHYTHMS[55]), 12);
  assert.equal(breathCycles(1, RHYTHMS[46]), 6);
});

test('Séance : les exercices choisis, une fois chacun, la respiration en premier', () => {
  const ids = list => planFor(list).map(s => s.ex.id);
  assert.deepEqual(ids(['lecture', 'respiration', 'nback']), ['respiration', 'nback', 'lecture']);
  assert.deepEqual(ids(['stroop', 'calcul']), ['calcul', 'stroop']);
  assert.deepEqual(ids(['tempo', 'veille', 'bascule', 'schulte']), ['schulte', 'bascule', 'veille', 'tempo']);
  assert.deepEqual(ids([]), []);
  assert.ok(planFor(['respiration', 'nback'])[0].warmup);
  assert.ok(!planFor(['respiration', 'nback'])[1].warmup);
  assert.deepEqual(ids(['nback', 'inconnu']), ['nback']);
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
  assert.equal(planMinutes(planFor(['respiration'])), 2); // 2 min par défaut
  assert.ok(planMinutes(planFor(['respiration', 'nback', 'sequence', 'calcul', 'lecture'])) >= 7);
  assert.equal(planMinutes([]), 1);
});

test('Tous les écrans se chargent (pas d’erreur de syntaxe)', async () => {
  for (const f of ['home', 'exercise', 'progress', 'settings', 'seance', 'soir']) {
    await import(`../js/screens/${f}.js`);
  }
});

test('Atterrissage : la soirée court jusqu’à 5 h du matin', () => {
  assert.equal(soir.nightKey(new Date(2026, 9, 28, 22, 40)), '2026-10-28');
  assert.equal(soir.nightKey(new Date(2026, 9, 29, 0, 30)), '2026-10-28'); // après minuit : encore lundi soir
  assert.equal(soir.nightKey(new Date(2026, 9, 29, 4, 59)), '2026-10-28');
  assert.equal(soir.nightKey(new Date(2026, 9, 29, 5, 1)), '2026-10-29');
});

test('Atterrissage : proposé de 45 min avant l’heure prévue jusqu’à 5 h', () => {
  const at = (h, m) => new Date(2026, 9, 28, h, m);
  assert.equal(soir.inEvening(at(21, 44), '22:30'), false);
  assert.equal(soir.inEvening(at(21, 45), '22:30'), true);
  assert.equal(soir.inEvening(at(23, 59), '22:30'), true);
  assert.equal(soir.inEvening(new Date(2026, 9, 29, 1, 0), '22:30'), true);
  assert.equal(soir.inEvening(new Date(2026, 9, 29, 5, 0), '22:30'), false);
  assert.equal(soir.inEvening(at(14, 0), '22:30'), false);
  // Heure prévue après minuit
  assert.equal(soir.inEvening(at(23, 30), '00:30'), false);
  assert.equal(soir.inEvening(at(23, 50), '00:30'), true);
  assert.equal(soir.isLate(at(22, 29), '22:30'), false);
  assert.equal(soir.isLate(at(22, 30), '22:30'), true);
  assert.equal(soir.clockMinutes('22:30'), 1350);
  assert.equal(soir.clockMinutes('00:30'), 1470);
});

test('Atterrissage : heures à la française', () => {
  assert.equal(soir.formatHeure('22:30'), '22\u00a0h\u00a030');
  assert.equal(soir.formatHeure('23:00'), '23\u00a0h');
  assert.equal(soir.formatHeure('0:05'), '0\u00a0h\u00a005');
  assert.equal(soir.quote('Lire un livre au lit'), '« lire un livre au lit »');
});

test('Atterrissage : environ 3 min de respiration, expiration de plus en plus longue', () => {
  const plan = soir.breathPlan(180);
  const total = plan.reduce((a, [i, o]) => a + i + o, 0);
  assert.ok(total >= 175 && total <= 190, `durée ${total}`);
  plan.forEach(([i, o], k) => {
    assert.equal(i, 4);
    assert.ok(o >= 6 && o <= 8);
    if (k) assert.ok(o >= plan[k - 1][1]);
  });
  assert.equal(plan.at(-1)[1], 8);
});

test('Atterrissage : relaxation de 4 à 6 minutes, des pieds au visage', () => {
  const script = soir.relaxScript({ voice: true, waves: true });
  const holds = script.reduce((a, [, ms]) => a + ms, 0);
  const speech = script.reduce((a, [t]) => a + t.length / 12, 0); // environ 12 caractères par seconde, voix lente
  const minutes = (holds / 1000 + speech) / 60;
  assert.ok(minutes > 4 && minutes < 6, `${minutes.toFixed(1)} min`);
  assert.match(script[3][0], /pieds/);
  for (const [t] of script) assert.ok(!t.includes("'"), `apostrophe droite : ${t}`);
  assert.equal(soir.relaxScript({ voice: false }).length, 1);
  assert.doesNotMatch(soir.relaxScript({ voice: true, waves: false }).map(([t]) => t).join(' '), /vagues/);
});

test('Atterrissage : téléphone retourné d’après son orientation', () => {
  assert.equal(soir.faceDown(0, 0), false); // posé écran vers le haut
  assert.equal(soir.faceDown(90, 0), false); // tenu droit
  assert.equal(soir.faceDown(180, 0), true);
  assert.equal(soir.faceDown(-175, 8), true);
  assert.equal(soir.faceDown(140, 30), false); // à moitié retourné
});

test('Atterrissage : soirs d’affilée', () => {
  const rec = night => ({ night });
  const now = new Date(2026, 9, 28, 21, 0);
  assert.equal(soir.soirStreak([], now), 0);
  // Ce soir pas encore fait : la série d'hier compte encore.
  assert.equal(soir.soirStreak(['2026-10-27', '2026-10-26', '2026-10-24'].map(rec), now), 2);
  assert.equal(soir.soirStreak(['2026-10-28', '2026-10-27'].map(rec), new Date(2026, 9, 29, 0, 40)), 2);
  assert.equal(soir.soirStreak(['2026-10-25'].map(rec), now), 0);
});
