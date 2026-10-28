// Séance du jour : petit point sur l'état du moment, respiration, puis les exercices enchaînés.
// Si on s'arrête en route, on peut reprendre plus tard dans la journée.
import { h, plural, focusTarget, fr } from '../ui.js';
import { icon } from '../icons.js';
import { store, streak, dayKey } from '../store.js';
import { sfx } from '../audio.js';
import { runExercise, resultView } from '../runner.js';
import { nback } from '../exercises/nback.js';
import { sequence } from '../exercises/sequence.js';
import { calcul } from '../exercises/calcul.js';
import { lecture } from '../exercises/lecture.js';
import { respiration } from '../exercises/respiration.js';
import { describeOpts } from '../exercises/index.js';

const BY_ID = { nback, sequence, calcul, lecture, respiration };

// Numéro du jour, insensible aux changements d'heure, pour alterner d'un jour à l'autre.
const dayNumber = day => {
  const [y, m, d] = day.split('-').map(Number);
  return Date.UTC(y, m - 1, d) / 86400000;
};

// Programme du jour : respiration (si activée), N-back en 3 blocs, séquences,
// puis calcul mental ou lecture flash, un jour sur deux.
export function planFor(day = dayKey(), breath = store.settings.seanceBreath) {
  return [
    breath && { ex: respiration, blocks: 1, warmup: true },
    { ex: nback, blocks: 3 },
    { ex: sequence, blocks: 1 },
    { ex: dayNumber(day) % 2 ? lecture : calcul, blocks: 1 },
  ].filter(Boolean);
}

export const planMinutes = plan =>
  10 + (plan[0]?.warmup ? store.getLevel(respiration.levelKey(), respiration.defaultLevel()) : 0);

export const CHECKIN = [
  { key: 'sommeil', label: 'Comment as-tu dormi ?', ends: ['Très mal', 'Très bien'] },
  { key: 'energie', label: 'Ton énergie en ce moment', ends: ['À plat', 'En forme'] },
  { key: 'concentration', label: 'Ta concentration en ce moment', ends: ['Dispersée', 'Très bonne'] },
];

const optsFor = ex => {
  const o = store.getOpts(ex.id, ex.defaults);
  return ex.seanceOpts ? ex.seanceOpts(o) : o;
};

export function seanceScreen(root, { signal }) {
  const today = dayKey();
  let plan = [];
  let done = []; // exercices terminés : { id, opts, headline }

  const draft = store.seanceDraft;
  const resumable = draft?.day === today && (draft.i > 0 || draft.block > 1) && draft.plan?.every(s => BY_ID[s.id]);
  if (resumable) resumeChoice(draft);
  else begin();

  function begin() {
    store.setSeanceDraft(null);
    plan = planFor(today);
    done = [];
    if (store.checkinFor()) step(0, 1);
    else checkin();
  }

  function save(i, block) {
    store.setSeanceDraft({
      day: today,
      plan: plan.map(({ ex, blocks, warmup }) => ({ id: ex.id, blocks, warmup: !!warmup })),
      i, block, done,
    });
  }

  // Déclaration de fonction (et non `const`) : step() peut l'appeler dès l'ouverture de l'écran.
  function header() {
    return h('div', { class: 'seance-top' },
      h('a', { class: 'back', href: '#/' }, icon('back', 20), 'Quitter'),
      h('div', { class: 'stepper' }, plan.map(({ ex }, i) =>
        h('span', { class: `t-${ex.id}${i < done.length ? ' done' : i === done.length ? ' cur' : ''}` }))));
  }

  function resumeChoice(d) {
    plan = d.plan.map(s => ({ ex: BY_ID[s.id], blocks: s.blocks, warmup: s.warmup }));
    done = d.done ?? [];
    const cur = plan[d.i];
    if (!cur) return finish();
    const rings = plan.filter(s => !s.warmup).map(s => ({
      id: s.ex.id,
      f: done.some(x => x.id === s.ex.id) ? 1 : s === cur ? (d.block - 1) / s.blocks : 0,
    }));
    root.replaceChildren(h('div', { class: 'screen narrow' },
      h('a', { class: 'back', href: '#/' }, icon('back', 20), 'Accueil'),
      h('div', { class: 'resume' },
        focusTarget(rings, icon('play', 30)),
        h('h1', {}, 'On reprend ?'),
        h('p', { class: 'muted' }, cur.blocks > 1 && d.block > 1
          ? `Ta séance s’est arrêtée pendant l’exercice ${cur.ex.title} (bloc ${d.block} sur ${cur.blocks}).`
          : `Ta séance s’est arrêtée juste avant l’exercice ${cur.ex.title}.`),
        h('div', { class: 'result-actions' },
          h('button', { type: 'button', class: 'btn btn-primary btn-block btn-lg', onclick: () => step(d.i, d.block) }, 'Reprendre'),
          h('button', { type: 'button', class: 'btn btn-ghost btn-block', onclick: begin }, 'Recommencer du début'))),
    ));
  }

  function checkin() {
    const values = {};
    const rows = CHECKIN.map(q => {
      const buttons = [1, 2, 3, 4, 5].map(v => h('button', {
        type: 'button',
        'aria-pressed': 'false',
        'aria-label': `${q.label} : ${v} sur 5`,
        onclick: () => {
          values[q.key] = v;
          buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i + 1 === v)));
        },
      }, v));
      return h('div', { class: 'checkin-row' },
        h('div', { class: 'checkin-q' }, q.label),
        h('div', { class: 'scale' }, buttons),
        h('div', { class: 'scale-ends' }, h('span', {}, q.ends[0]), h('span', {}, q.ends[1])));
    });
    root.replaceChildren(h('div', { class: 'screen narrow' },
      h('a', { class: 'back', href: '#/' }, icon('back', 20), 'Accueil'),
      h('h1', {}, 'Avant de commencer'),
      h('p', { class: 'muted' }, 'Trois questions rapides. Avec le temps, la page Progrès te montrera le lien entre ton état du jour et tes résultats.'),
      h('div', { class: 'card checkin' }, rows),
      h('div', { class: 'result-actions' },
        h('button', {
          type: 'button', class: 'btn btn-primary btn-block btn-lg',
          onclick: () => { if (Object.keys(values).length) store.addCheckin(values); step(0, 1); },
        }, 'Continuer'),
        h('button', { type: 'button', class: 'btn btn-ghost btn-block', onclick: () => step(0, 1) }, 'Passer')),
    ));
  }

  function step(i, block) {
    if (i >= plan.length) return finish();
    const { ex, blocks, warmup } = plan[i];
    const opts = optsFor(ex);
    const level = store.getLevel(ex.levelKey(opts), ex.defaultLevel(opts));

    async function go() {
      const res = await runExercise(ex, root, { opts, signal, seance: true });
      if (signal.aborted) return;
      if (!res) return step(i, block);
      const last = block >= blocks;
      if (last) done.push({ id: ex.id, opts, headline: res.headline });
      save(last ? i + 1 : i, last ? 1 : block + 1);
      const nextLabel = !last ? `Bloc suivant (${block + 1}/${blocks})`
        : i + 1 < plan.length ? `Exercice suivant : ${plan[i + 1].ex.title}` : 'Voir le bilan';
      root.replaceChildren(h('div', { class: `screen narrow t-${ex.id}` }, header(), resultView(ex, opts, res, [
        [nextLabel, () => (last ? step(i + 1, 1) : step(i, block + 1))],
        ['Faire une pause', () => { location.hash = '#/'; }, 'ghost'],
      ])));
      window.scrollTo(0, 0);
    }

    // Les blocs suivants d'un même exercice s'enchaînent sans réexpliquer.
    if (block > 1) return go();

    const exercises = plan.filter(s => !s.warmup);
    const count = warmup ? 'Pour commencer' : `Exercice ${exercises.indexOf(plan[i]) + 1} sur ${exercises.length}`;
    const details = [describeOpts(ex, opts), ex.formatLevel(level, opts), blocks > 1 && `${blocks} blocs d’environ 1 min`];
    root.replaceChildren(h('div', { class: `screen narrow t-${ex.id}` },
      header(),
      h('div', { class: 'step-card' },
        h('header', { class: 'ex-hero' },
          h('span', { class: 'ex-hero-motif' }, icon(ex.icon, 200)),
          h('p', { class: 'step-count' }, count),
          h('h1', {}, ex.title),
          h('p', {}, details.filter(Boolean).join(', '))),
        h('ul', { class: 'howto' }, ex.howTo(opts, level).map(t => h('li', {}, fr(t)))),
        h('p', { class: 'muted small' }, warmup
          ? 'La respiration se désactive dans les réglages.'
          : 'Pour changer de mode, va dans l’exercice depuis l’accueil : la séance reprend ton dernier choix.'),
        h('div', { class: 'result-actions' },
          h('button', { type: 'button', class: 'btn btn-ex btn-block btn-lg', onclick: go }, icon('play', 20), 'C’est parti'),
          warmup && h('button', { type: 'button', class: 'btn btn-ghost btn-block', onclick: () => step(i + 1, 1) }, 'Passer la respiration'))),
    ));
    window.scrollTo(0, 0);
  }

  function finish() {
    store.addSeance({ steps: done.length });
    store.setSeanceDraft(null);
    sfx.done();
    const days = streak();
    const rings = plan.filter(s => !s.warmup).map(s => ({ id: s.ex.id, f: 1 }));
    root.replaceChildren(h('div', { class: 'screen narrow' },
      h('div', { class: 'finish' },
        focusTarget(rings, icon('check', 30), { celebrate: true }),
        h('h1', {}, 'Séance terminée'),
        h('p', { class: 'result-msg' }, days > 1
          ? `${plural(days, 'jour')} d’affilée. Bravo pour la régularité, c’est elle qui compte.`
          : 'Bravo ! Reviens demain pour commencer une série.'),
        h('dl', { class: 'result-lines card' }, done.map(({ id, opts, headline }) => {
          const ex = BY_ID[id];
          return h('div', { class: `t-${id}` },
            h('dt', {}, [ex.title, describeOpts(ex, opts)].filter(Boolean).join(', ')),
            h('dd', {}, headline));
        })),
        h('div', { class: 'result-actions' },
          h('a', { class: 'btn btn-primary btn-block', href: '#/progres' }, 'Voir mes progrès'),
          h('a', { class: 'btn btn-ghost btn-block', href: '#/' }, 'Accueil')),
      ),
    ));
    window.scrollTo(0, 0);
  }
}
