// Suivi : des billes identiques se déplacent ; il faut garder à l'œil celles qui ont été désignées
// au départ, puis les retrouver à l'arrêt. Entraîne l'attention partagée, c'est-à-dire suivre
// plusieurs choses en même temps sans en lâcher une.
import { h, countdown, wait, until } from '../ui.js';
import { sfx, buzz } from '../audio.js';
import { bounded } from '../gauge.js';

export const MAX_LEVEL = 10;
export const ROUNDS = 8;
const SHOW = 1800; // durée pendant laquelle les billes à suivre sont colorées (ms)
const FEEDBACK = 1500; // durée de la correction (ms)
const TURN = 1.6; // les trajectoires dévient au hasard (rad/s au plus) : impossible de les prolonger de tête
const REACH = 16; // marge autour d'une bille pour la toucher facilement (px)

// Par niveau : billes à suivre, billes à l'écran, vitesse (part du petit côté de la zone par seconde)
// et durée du déplacement (s). Quand une bille à suivre s'ajoute, la vitesse redescend d'un cran.
const TRACK = [null, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5];
const TOTAL = [null, 8, 8, 8, 9, 9, 10, 10, 10, 11, 12];
const SPEED = [null, 0.24, 0.3, 0.27, 0.33, 0.39, 0.33, 0.39, 0.45, 0.39, 0.46];
export const params = level => ({ track: TRACK[level], total: TOTAL[level], speed: SPEED[level], seconds: 5 + 0.4 * level });

const rand = n => Math.floor(Math.random() * n);

// `n` billes de rayon `r` posées au hasard dans une zone w × hgt, sans se toucher, chacune lancée
// dans une direction au hasard à la vitesse `v` (px/s).
export function makeBalls(n, w, hgt, r, v) {
  const balls = [];
  let gap = 2.6 * r; // écart minimal entre deux centres ; relâché si la zone est trop petite
  for (let tries = 0; balls.length < n; tries++) {
    if (tries > 400) { gap *= 0.9; tries = 0; }
    const x = r + Math.random() * (w - 2 * r);
    const y = r + Math.random() * (hgt - 2 * r);
    if (balls.every(b => Math.hypot(b.x - x, b.y - y) >= gap)) balls.push({ x, y, a: Math.random() * 2 * Math.PI, v });
  }
  return balls;
}

// `count` indices différents parmi `n` : les billes à suivre.
export function pickTargets(n, count) {
  const all = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = rand(i + 1);
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.slice(0, count);
}

// Fait avancer les billes de `dt` secondes : légère dérive de direction, rebond sur les bords
// et entre elles. Chaque bille garde sa vitesse.
export function step(balls, dt, w, hgt, r) {
  for (const b of balls) {
    b.a += (Math.random() - 0.5) * 2 * TURN * dt;
    b.x += Math.cos(b.a) * b.v * dt;
    b.y += Math.sin(b.a) * b.v * dt;
  }
  for (let i = 0; i < balls.length; i++) {
    for (let j = i + 1; j < balls.length; j++) {
      const p = balls[i], q = balls[j];
      const dx = q.x - p.x, dy = q.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d >= 2 * r || d === 0) continue;
      const nx = dx / d, ny = dy / d;
      // Elles se rapprochent : elles échangent leur élan le long de l'axe qui les relie.
      const pvx = Math.cos(p.a) * p.v, pvy = Math.sin(p.a) * p.v;
      const qvx = Math.cos(q.a) * q.v, qvy = Math.sin(q.a) * q.v;
      const closing = (pvx - qvx) * nx + (pvy - qvy) * ny;
      if (closing > 0) {
        p.a = Math.atan2(pvy - closing * ny, pvx - closing * nx);
        q.a = Math.atan2(qvy + closing * ny, qvx + closing * nx);
      }
      const push = (2 * r - d) / 2;
      p.x -= nx * push; p.y -= ny * push;
      q.x += nx * push; q.y += ny * push;
    }
  }
  for (const b of balls) {
    if (b.x < r) { b.x = r; if (Math.cos(b.a) < 0) b.a = Math.PI - b.a; }
    if (b.x > w - r) { b.x = w - r; if (Math.cos(b.a) > 0) b.a = Math.PI - b.a; }
    if (b.y < r) { b.y = r; if (Math.sin(b.a) < 0) b.a = -b.a; }
    if (b.y > hgt - r) { b.y = hgt - r; if (Math.sin(b.a) > 0) b.a = -b.a; }
  }
}

export const suivi = {
  id: 'suivi',
  icon: 'suivi',
  title: 'Suivi',
  subtitle: 'Attention partagée',
  options: [],
  defaults: {},
  levelKey: () => 'suivi',
  defaultLevel: () => 1,
  levelName: 'Niveau',
  formatLevel: n => `niveau ${n}`,

  howTo(o, level) {
    const { track, total } = params(level);
    return [
      `${total} billes identiques apparaissent. ${track} d’entre elles se colorent un instant : ce sont les tiennes.`,
      'Elles redeviennent comme les autres, puis toutes se mettent à bouger. Suis les tiennes des yeux, sans en lâcher une.',
      `À l’arrêt, touche les ${track} billes que tu suivais.`,
      `${ROUNDS} manches. La jauge monte quand tu les retrouves toutes et chute sinon. Pleine : les billes vont plus vite, puis il y en a une de plus à suivre. Vide : l’inverse.`,
    ];
  },

  record(sessions) {
    const best = Math.max(0, ...sessions.map(s => s.data?.maxLevel ?? s.level));
    return best ? `Plus haut niveau : ${best}` : null;
  },
  describeSession: s => `niveau ${s.data?.maxLevel ?? s.level}, ${s.score} %`,
  perf: s => (s.data?.maxLevel ?? s.level) + s.score / 100,
  minutes: () => 2,

  async run({ body, setProgress, setInfo, signal, level, gauge }) {
    // +1 par manche parfaite, −2 sinon : on se stabilise autour de deux manches réussies sur trois.
    const g = gauge({ level, step: bounded(1, MAX_LEVEL), size: 6, up: 1, down: 2 });
    let maxLevel = level;

    const status = h('p', { class: 'stage-status' });
    const arena = h('div', { class: 'sv-arena' });
    body.append(status, arena);

    let onPick = null;
    arena.addEventListener('pointerdown', e => { e.preventDefault(); onPick?.(e); }, { signal });

    await countdown(body, signal);
    const rounds = []; // { level, track, found } par manche
    for (let k = 0; k < ROUNDS; k++) {
      const p = params(g.level);
      setInfo(`Manche ${k + 1} / ${ROUNDS}`);
      const { width: w, height: hgt } = arena.getBoundingClientRect();
      const side = Math.min(w, hgt);
      const r = Math.max(15, Math.min(26, side * 0.062));
      const balls = makeBalls(p.total, w, hgt, r, p.speed * side);
      const els = balls.map(() => h('span', { class: 'sv-ball' }));
      const draw = () => balls.forEach((b, i) => { els[i].style.transform = `translate(${b.x}px, ${b.y}px)`; });
      arena.style.setProperty('--r', `${r}px`);
      arena.classList.remove('ask', 'done');
      arena.replaceChildren(...els);
      draw();

      // 1. Les billes à suivre se colorent, à l'arrêt.
      const targets = new Set(pickTargets(p.total, p.track));
      targets.forEach(i => els[i].classList.add('on'));
      status.textContent = `Repère les ${p.track} billes colorées`;
      await wait(SHOW, signal);
      targets.forEach(i => els[i].classList.remove('on'));
      status.textContent = 'Suis-les des yeux';
      await wait(400, signal);

      // 2. Tout bouge.
      const moveMs = p.seconds * 1000;
      await until(signal, done => {
        let last = performance.now();
        const end = last + moveMs;
        const tick = now => {
          if (signal.aborted) return;
          step(balls, Math.min(0.05, Math.max(0, now - last) / 1000), w, hgt, r);
          last = now;
          draw();
          setProgress((k + 0.85 * Math.min(1, 1 - (end - now) / moveMs)) / ROUNDS);
          if (now >= end) done();
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });

      // 3. À l'arrêt, on touche celles qu'on suivait (une touche de plus sur une bille la désélectionne).
      status.textContent = `Touche les ${p.track} billes que tu suivais`;
      arena.classList.add('ask');
      const picked = new Set();
      await until(signal, done => {
        onPick = e => {
          const box = arena.getBoundingClientRect();
          const x = e.clientX - box.left, y = e.clientY - box.top;
          let best = -1, bestD = r + REACH;
          balls.forEach((b, i) => {
            const d = Math.hypot(b.x - x, b.y - y);
            if (d < bestD) { best = i; bestD = d; }
          });
          if (best < 0) return;
          if (picked.delete(best)) els[best].classList.remove('picked');
          else { picked.add(best); els[best].classList.add('picked'); }
          sfx.tick();
          buzz(8);
          if (picked.size === p.track) { onPick = null; done(); }
        };
      });

      // 4. Correction : trouvées en vert, erreurs en rouge, oubliées entourées.
      arena.classList.replace('ask', 'done');
      let found = 0;
      els.forEach((el, i) => {
        el.classList.remove('picked');
        if (picked.has(i) && targets.has(i)) { el.classList.add('good'); found++; }
        else if (picked.has(i)) el.classList.add('bad');
        else if (targets.has(i)) el.classList.add('missed');
      });
      const perfect = found === p.track;
      rounds.push({ level: g.level, track: p.track, found });
      status.textContent = perfect ? 'Toutes retrouvées' : `${found} sur ${p.track}`;
      if (perfect) { sfx.good(); g.hit(); } else { sfx.bad(); g.miss(); }
      maxLevel = Math.max(maxLevel, g.level);
      setProgress((k + 1) / ROUNDS);
      await wait(FEEDBACK, signal);
    }

    const perfect = rounds.filter(x => x.found === x.track).length;
    const found = rounds.reduce((a, x) => a + x.found, 0);
    const asked = rounds.reduce((a, x) => a + x.track, 0);
    const score = Math.round((100 * found) / asked);
    const next = g.level;
    const tracks = rounds.map(x => x.track);
    const lo = Math.min(...tracks), hi = Math.max(...tracks);
    const message = next > level
      ? `Tu ne les as pas lâchées : du niveau ${level} au niveau ${next} pendant l’exercice.`
      : next < level
        ? `On redescend au niveau ${next}. Essaie de regarder le centre du groupe plutôt que de sauter d’une bille à l’autre.`
        : perfect >= ROUNDS / 2
          ? 'Bon suivi. On garde ce niveau pour consolider.'
          : 'Souvent une bille t’échappe. Regarde le centre du groupe que forment les tiennes, pas chacune à son tour.';

    return {
      level,
      nextLevel: next,
      score,
      headline: `${perfect} / ${ROUNDS}`,
      headlineSub: perfect > 1 ? 'manches parfaites' : 'manche parfaite',
      message,
      lines: [
        ['Billes retrouvées', `${found} / ${asked}`],
        ['Billes à suivre', lo === hi ? lo : `de ${lo} à ${hi}`],
        maxLevel > level && ['Niveau le plus haut atteint', maxLevel],
      ].filter(Boolean),
      data: { rounds: rounds.length, perfect, found, asked, maxLevel },
    };
  },
};
