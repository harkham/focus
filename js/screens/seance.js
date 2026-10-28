// Séance du jour : petit point sur l'état du moment, puis 3 exercices enchaînés (~10 min).
import { h, plural, focusTarget, fr } from '../ui.js';
import { icon } from '../icons.js';
import { store, streak } from '../store.js';
import { sfx } from '../audio.js';
import { runExercise, resultView } from '../runner.js';
import { nback } from '../exercises/nback.js';
import { sequence } from '../exercises/sequence.js';
import { calcul } from '../exercises/calcul.js';
import { describeOpts } from '../exercises/index.js';

export const PLAN = [
  { ex: nback, blocks: 3 },
  { ex: sequence, blocks: 1 },
  { ex: calcul, blocks: 1 },
];

export const CHECKIN = [
  { key: 'sommeil', label: 'Comment as-tu dormi ?', ends: ['Très mal', 'Très bien'] },
  { key: 'energie', label: 'Ton énergie en ce moment', ends: ['À plat', 'En forme'] },
  { key: 'concentration', label: 'Ta concentration en ce moment', ends: ['Dispersée', 'Très bonne'] },
];

export function seanceScreen(root, { signal }) {
  const done = [];
  if (store.checkinFor()) step(0, 1);
  else checkin();

  const header = () => h('div', { class: 'seance-top' },
    h('a', { class: 'back', href: '#/' }, icon('back', 20), 'Quitter'),
    h('div', { class: 'stepper' }, PLAN.map(({ ex }, i) =>
      h('span', { class: `t-${ex.id}${i < done.length ? ' done' : i === done.length ? ' cur' : ''}` }))));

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
      h('p', { class: 'muted' }, 'Trois questions rapides. Avec le temps, tu verras si l’entraînement change ton sommeil et ton énergie.'),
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
    if (i >= PLAN.length) return finish();
    const { ex, blocks } = PLAN[i];
    const opts = store.getOpts(ex.id, ex.defaults);
    const level = store.getLevel(ex.levelKey(opts), ex.defaultLevel(opts));

    async function go() {
      const res = await runExercise(ex, root, { opts, signal, seance: true });
      if (signal.aborted) return;
      if (!res) return step(i, block);
      const last = block >= blocks;
      if (last) done.push({ ex, opts, res });
      const nextLabel = !last ? `Bloc suivant (${block + 1}/${blocks})`
        : i + 1 < PLAN.length ? `Exercice suivant : ${PLAN[i + 1].ex.title}` : 'Voir le bilan';
      root.replaceChildren(h('div', { class: `screen narrow t-${ex.id}` }, header(), resultView(ex, opts, res, [
        [nextLabel, () => (last ? step(i + 1, 1) : step(i, block + 1))],
        ['Arrêter la séance', () => { location.hash = '#/'; }, 'ghost'],
      ])));
      window.scrollTo(0, 0);
    }

    // Les blocs suivants d'un même exercice s'enchaînent sans réexpliquer.
    if (block > 1) return go();

    const details = [describeOpts(ex, opts), ex.formatLevel(level, opts), blocks > 1 && `${blocks} blocs d’environ 1 min`];
    root.replaceChildren(h('div', { class: `screen narrow t-${ex.id}` },
      header(),
      h('div', { class: 'step-card' },
        h('header', { class: 'ex-hero' },
          h('span', { class: 'ex-hero-motif' }, icon(ex.icon, 200)),
          h('p', { class: 'step-count' }, `Exercice ${i + 1} sur ${PLAN.length}`),
          h('h1', {}, ex.title),
          h('p', {}, details.filter(Boolean).join(', '))),
        h('ul', { class: 'howto' }, ex.howTo(opts, level).map(t => h('li', {}, fr(t)))),
        h('p', { class: 'muted small' }, 'Pour changer de mode, va dans l’exercice depuis l’accueil : la séance reprend ton dernier choix.'),
        h('button', { type: 'button', class: 'btn btn-ex btn-block btn-lg', onclick: go }, icon('play', 20), 'C’est parti')),
    ));
    window.scrollTo(0, 0);
  }

  function finish() {
    store.addSeance({ steps: done.length });
    sfx.done();
    const days = streak();
    root.replaceChildren(h('div', { class: 'screen narrow' },
      h('div', { class: 'finish' },
        focusTarget(PLAN.map(({ ex }) => ({ id: ex.id, f: 1 })), icon('check', 30)),
        h('h1', {}, 'Séance terminée'),
        h('p', { class: 'result-msg' }, days > 1
          ? `${plural(days, 'jour')} d’affilée. Bravo pour la régularité, c’est elle qui compte.`
          : 'Bravo ! Reviens demain pour commencer une série.'),
        h('dl', { class: 'result-lines card' }, done.map(({ ex, opts, res }) =>
          h('div', {}, h('dt', {}, [ex.title, describeOpts(ex, opts)].filter(Boolean).join(', ')),
            h('dd', {}, `${res.headline} ${ex.id === 'calcul' ? '✓' : ''}`.trim())))),
        h('div', { class: 'result-actions' },
          h('a', { class: 'btn btn-primary btn-block', href: '#/progres' }, 'Voir mes progrès'),
          h('a', { class: 'btn btn-ghost btn-block', href: '#/' }, 'Accueil')),
      ),
    ));
    window.scrollTo(0, 0);
  }
}
