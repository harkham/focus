// Respiration guidée : quelques minutes de respiration lente pour se poser avant de se concentrer.
import { h, wait, waitUntil, focusTarget } from '../ui.js';
import { tone, buzz } from '../audio.js';

// Durées d'inspiration et d'expiration (s) pour chaque rythme proposé.
export const RHYTHMS = { 55: [5, 5], 46: [4, 6] };

export const breathCycles = (minutes, [inS, outS]) => Math.round((minutes * 60) / (inS + outS));

export const respiration = {
  id: 'respiration',
  icon: 'respiration',
  title: 'Respiration',
  subtitle: 'Ralentir, se poser',
  options: [
    { key: 'rythme', label: 'Rythme', choices: [{ value: '55', label: '5 s / 5 s' }, { value: '46', label: '4 s / 6 s' }] },
  ],
  defaults: { rythme: '55' },
  levelKey: () => 'respiration',
  defaultLevel: () => 2,
  levelName: 'Durée',
  formatLevel: n => `${n} min`,
  adjustLevel: (n, dir) => Math.min(5, Math.max(1, n + dir)),

  howTo(o, minutes) {
    const r = RHYTHMS[o.rythme] ?? RHYTHMS[55];
    return [
      `Inspire pendant que le disque grandit (${r[0]} s), expire pendant qu’il rétrécit (${r[1]} s).`,
      'Respire par le nez, en gonflant le ventre plutôt que la poitrine.',
      `${minutes} min, soit ${breathCycles(minutes, r)} respirations. ${r[1] > r[0]
        ? 'Une expiration plus longue aide à se calmer.'
        : 'Ce rythme de 6 respirations par minute est celui de la cohérence cardiaque.'}`,
      'Pas de score ici : c’est un moment pour poser ton attention.',
    ];
  },

  record: () => null,
  describeSession: s => `${s.level} min`,
  perf: () => null, // pas une mesure de performance : exclu du bilan
  minutes: (o, n) => n,

  async run({ body, setProgress, setInfo, signal, opts, level: minutes }) {
    const [inS, outS] = RHYTHMS[opts.rythme] ?? RHYTHMS[55];
    const cycles = breathCycles(minutes, [inS, outS]);
    setInfo(`${minutes} min`);

    const target = focusTarget([0.001, 0, 0].map(f => ({ id: 'respiration', f })), '');
    const core = target.querySelector('.target-core');
    const fill = target.querySelector('.ring-fill');
    fill.style.visibility = 'hidden'; // l'anneau se remplit après la première respiration
    const label = h('p', { class: 'br-label' }, 'Installe-toi confortablement');
    const secs = h('p', { class: 'br-secs' });
    body.append(h('div', { class: 'br-main' }, target, label, secs));

    async function phase(name, seconds, scale, freq, t) {
      label.textContent = name;
      core.style.transitionDuration = `${seconds}s`;
      core.style.transform = `scale(${scale})`;
      tone(freq, { dur: 0.6, vol: 0.05 });
      buzz(12);
      for (let s = seconds; s > 0; s--) {
        secs.textContent = s;
        t += 1000;
        await waitUntil(t, signal);
      }
      return t;
    }

    await wait(2000, signal);
    let t = performance.now();
    for (let c = 0; c < cycles; c++) {
      t = await phase('Inspire', inS, 2.4, 392, t);
      t = await phase('Expire', outS, 1, 294, t);
      const f = (c + 1) / cycles;
      fill.setAttribute('stroke-dasharray', `${(f * 100).toFixed(1)} 100`);
      fill.style.visibility = '';
      setProgress(f);
    }
    label.textContent = 'Terminé';
    secs.textContent = '';
    await wait(800, signal);

    return {
      level: minutes,
      nextLevel: minutes,
      score: null,
      headline: `${minutes} min`,
      headlineSub: 'de respiration',
      message: 'Ton attention est posée. Tu peux enchaîner.',
      lines: [
        ['Respirations', cycles],
        ['Rythme', `${inS} s / ${outS} s`],
      ],
      data: { cycles },
    };
  },
};
