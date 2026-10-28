// Séance du jour : petit point sur l'état du moment, puis les exercices choisis dans les
// réglages, une fois chacun. Après chaque exercice : suivant, refaire ou pause.
// Si on s'arrête en route, on peut reprendre plus tard dans la journée.
import { h, plural, focusTarget, fr } from '../ui.js';
import { icon } from '../icons.js';
import { store, streak, dayKey } from '../store.js';
import { sfx } from '../audio.js';
import { runExercise, resultView } from '../runner.js';
import { EXERCISES, describeOpts } from '../exercises/index.js';
import { engagementCard } from '../soir.js';

const BY_ID = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
const WARMUP = 'respiration'; // ouvre la séance quand elle est choisie

// Programme du jour : les exercices choisis, dans l'ordre du catalogue, la respiration en premier.
export function planFor(ids = store.settings.seanceExercises) {
  const chosen = EXERCISES.filter(e => ids.includes(e.id));
  return [...chosen.filter(e => e.id === WARMUP), ...chosen.filter(e => e.id !== WARMUP)]
    .map(ex => ({ ex, warmup: ex.id === WARMUP }));
}

const optsFor = ex => {
  const o = store.getOpts(ex.id, ex.defaults);
  return ex.seanceOpts ? ex.seanceOpts(o) : o;
};

// Durée annoncée de la séance, d'après l'estimation de chaque exercice à son niveau actuel.
export function planMinutes(plan) {
  const total = plan.reduce((sum, { ex }) => {
    const opts = optsFor(ex);
    return sum + (ex.minutes?.(opts, store.getLevel(ex.levelKey(opts), ex.defaultLevel(opts))) ?? 2);
  }, 0);
  return Math.max(1, Math.round(total));
}

export const CHECKIN = [
  { key: 'sommeil', label: 'Comment as-tu dormi ?', ends: ['Très mal', 'Très bien'] },
  { key: 'energie', label: 'Ton énergie en ce moment', ends: ['À plat', 'En forme'] },
  { key: 'concentration', label: 'Ta concentration en ce moment', ends: ['Dispersée', 'Très bonne'] },
];

export function seanceScreen(root, { signal }) {
  const today = dayKey();
  let plan = [];
  let done = []; // exercices faits ou passés : { id, opts, headline, skipped }

  const draft = store.seanceDraft;
  const resumable = draft?.day === today && draft.i > 0 && Array.isArray(draft.ids) && draft.ids.every(id => BY_ID[id]);
  if (resumable) resumeChoice(draft);
  else begin();

  function begin() {
    store.setSeanceDraft(null);
    plan = planFor();
    done = [];
    if (!plan.length) return noExercise();
    if (store.checkinFor()) step(0);
    else checkin();
  }

  function save(i) {
    store.setSeanceDraft({ day: today, ids: plan.map(s => s.ex.id), i, done });
  }

  // Déclaration de fonction (et non `const`) : step() peut l'appeler dès l'ouverture de l'écran.
  function header() {
    return h('div', { class: 'seance-top' },
      h('a', { class: 'back', href: '#/' }, icon('back', 20), 'Quitter'),
      h('div', { class: 'stepper' }, plan.map(({ ex }, i) =>
        h('span', { class: `t-${ex.id}${i < done.length ? (done[i].skipped ? ' skipped' : ' done') : i === done.length ? ' cur' : ''}` }))));
  }

  function noExercise() {
    root.replaceChildren(h('div', { class: 'screen narrow' },
      h('a', { class: 'back', href: '#/' }, icon('back', 20), 'Accueil'),
      h('h1', {}, 'Aucun exercice choisi'),
      h('p', { class: 'muted' }, 'Choisis les exercices de ta séance quotidienne dans les réglages.'),
      h('div', { class: 'result-actions' },
        h('a', { class: 'btn btn-primary btn-block btn-lg', href: '#/reglages' }, 'Choisir les exercices'))));
  }

  function resumeChoice(d) {
    plan = d.ids.map(id => ({ ex: BY_ID[id], warmup: id === WARMUP }));
    done = d.done ?? [];
    const cur = plan[d.i];
    if (!cur) return finish();
    const rings = plan.filter(s => !s.warmup).map(s => ({
      id: s.ex.id,
      f: done.some(x => x.id === s.ex.id && !x.skipped) ? 1 : 0,
    }));
    root.replaceChildren(h('div', { class: 'screen narrow' },
      h('a', { class: 'back', href: '#/' }, icon('back', 20), 'Accueil'),
      h('div', { class: 'resume' },
        focusTarget(rings, icon('play', 30)),
        h('h1', {}, 'On reprend ?'),
        h('p', { class: 'muted' }, `Ta séance s’est arrêtée juste avant l’exercice ${cur.ex.title}.`),
        h('div', { class: 'result-actions' },
          h('button', { type: 'button', class: 'btn btn-primary btn-block btn-lg', onclick: () => step(d.i) }, 'Reprendre'),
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
          onclick: () => { if (Object.keys(values).length) store.addCheckin(values); step(0); },
        }, 'Continuer'),
        h('button', { type: 'button', class: 'btn btn-ghost btn-block', onclick: () => step(0) }, 'Passer')),
    ));
  }

  function step(i) {
    if (i >= plan.length) return finish();
    const { ex, warmup } = plan[i];
    const opts = optsFor(ex);
    const level = store.getLevel(ex.levelKey(opts), ex.defaultLevel(opts));
    const nextTitle = plan[i + 1]?.ex.title;
    const screen = (...children) => {
      root.replaceChildren(h('div', { class: `screen narrow t-${ex.id}` }, header(), ...children));
      window.scrollTo(0, 0);
    };

    function skip() {
      done.push({ id: ex.id, opts, skipped: true });
      save(i + 1);
      step(i + 1);
    }

    async function go() {
      const res = await runExercise(ex, root, { opts, signal, seance: true, skippable: true });
      if (signal.aborted) return;
      if (res === 'skip') return skip();
      if (!res) return interrupted();
      done.push({ id: ex.id, opts, headline: res.headline });
      save(i + 1);
      screen(resultView(ex, opts, res, [
        [nextTitle ? `Exercice suivant : ${nextTitle}` : 'Voir le bilan', () => step(i + 1)],
        ['Refaire l’exercice', redo, 'ghost'],
        ['Faire une pause', () => { location.hash = '#/'; }, 'ghost'],
      ]));
    }

    // Refaire : seul le dernier essai compte dans le bilan de la séance.
    function redo() {
      done.pop();
      save(i);
      go();
    }

    // La croix pendant l'exercice : recommencer, passer à la suite ou s'arrêter là.
    function interrupted() {
      screen(h('div', { class: 'interrupted' },
        h('h1', {}, 'Exercice interrompu'),
        h('p', { class: 'muted' }, nextTitle
          ? `Tu peux recommencer ${ex.title}, passer directement à ${nextTitle} ou t’arrêter là.`
          : `Tu peux recommencer ${ex.title}, terminer la séance ou t’arrêter là.`),
        h('div', { class: 'result-actions' },
          h('button', { type: 'button', class: 'btn btn-ex btn-block btn-lg', onclick: go }, icon('play', 20), 'Recommencer'),
          h('button', { type: 'button', class: 'btn btn-ghost btn-block', onclick: skip },
            nextTitle ? `Passer à l’exercice suivant : ${nextTitle}` : 'Passer et terminer la séance'),
          h('a', { class: 'btn btn-ghost btn-block', href: '#/' }, 'Quitter la séance'))));
    }

    const exercises = plan.filter(s => !s.warmup);
    const count = warmup ? 'Pour commencer' : `Exercice ${exercises.indexOf(plan[i]) + 1} sur ${exercises.length}`;
    screen(h('div', { class: 'step-card' },
      h('header', { class: 'ex-hero' },
        h('span', { class: 'ex-hero-motif' }, icon(ex.icon, 200)),
        h('p', { class: 'step-count' }, count),
        h('h1', {}, ex.title),
        h('p', {}, [describeOpts(ex, opts), ex.formatLevel(level, opts)].filter(Boolean).join(', '))),
      h('ul', { class: 'howto' }, ex.howTo(opts, level).map(t => h('li', {}, fr(t)))),
      h('p', { class: 'muted small' }, warmup
        ? 'Tu peux retirer la respiration de la séance dans les réglages.'
        : 'Pour changer de mode, va dans l’exercice depuis l’accueil : la séance reprend ton dernier choix.'),
      h('div', { class: 'result-actions' },
        h('button', { type: 'button', class: 'btn btn-ex btn-block btn-lg', onclick: go }, icon('play', 20), 'C’est parti'),
        h('button', { type: 'button', class: 'btn btn-ghost btn-block', onclick: skip }, warmup ? 'Passer la respiration' : 'Passer cet exercice'))));
  }

  function finish() {
    const did = done.filter(d => !d.skipped);
    if (did.length) store.addSeance({ steps: did.length });
    store.setSeanceDraft(null);
    sfx.done();
    const days = streak();
    const rings = plan.filter(s => !s.warmup).map(s => ({ id: s.ex.id, f: did.some(d => d.id === s.ex.id) ? 1 : 0 }));
    root.replaceChildren(h('div', { class: 'screen narrow' },
      h('div', { class: 'finish' },
        focusTarget(rings, icon('check', 30), { celebrate: true }),
        h('h1', {}, 'Séance terminée'),
        h('p', { class: 'result-msg' }, !did.length
          ? 'Tous les exercices ont été passés. Ce sera pour la prochaine fois !'
          : days > 1
            ? `${plural(days, 'jour')} d’affilée. Bravo pour la régularité, c’est elle qui compte.`
            : 'Bravo ! Reviens demain pour commencer une série.'),
        h('dl', { class: 'result-lines card' }, done.map(({ id, opts, headline, skipped }) => {
          const ex = BY_ID[id];
          return h('div', { class: `t-${id}${skipped ? ' skipped' : ''}` },
            h('dt', {}, [ex.title, describeOpts(ex, opts)].filter(Boolean).join(', ')),
            h('dd', {}, skipped ? 'passé' : headline));
        })),
        engagementCard(),
        h('div', { class: 'result-actions' },
          h('a', { class: 'btn btn-primary btn-block', href: '#/progres' }, 'Voir mes progrès'),
          h('a', { class: 'btn btn-ghost btn-block', href: '#/' }, 'Accueil')),
      ),
    ));
    window.scrollTo(0, 0);
  }
}
