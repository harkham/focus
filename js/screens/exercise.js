// Écran d'un exercice en mode libre : présentation, options, lancement, résultat.
import { h, segmented, field, fr } from '../ui.js';
import { icon } from '../icons.js';
import { store } from '../store.js';
import { runExercise, resultView } from '../runner.js';

export function exerciseScreen(ex) {
  return (root, { signal }) => {
    let opts = store.getOpts(ex.id, ex.defaults);
    let status = null;
    intro();

    function intro() {
      const key = ex.levelKey(opts);
      const level = store.getLevel(key, ex.defaultLevel(opts));
      const record = ex.record(store.sessions.filter(s => s.levelKey === key), opts);
      status = h('p', { class: 'start-status', role: 'status' });
      root.replaceChildren(h('div', { class: `screen t-${ex.id}` },
        h('a', { class: 'back', href: '#/' }, icon('back', 20), 'Accueil'),
        h('header', { class: 'ex-hero' },
          h('span', { class: 'ex-hero-motif' }, icon(ex.icon, 200)),
          h('h1', {}, ex.title),
          h('p', {}, ex.subtitle)),
        h('div', { class: 'ex-layout' },
          h('div', {},
            ex.options.map(g => field(g.label, segmented(g.choices, opts[g.key], v => {
              opts = { ...opts, [g.key]: v };
              store.setOpts(ex.id, opts);
              intro();
            }))),
            h('div', { class: 'level-card' },
              h('div', {},
                h('div', { class: 'level-label' }, ex.levelName),
                h('div', { class: 'level-value' }, ex.formatLevel(level, opts)),
                record && h('div', { class: 'level-record' }, record)),
              // Exercices dont on peut régler le niveau soi-même (ex. vitesse de lecture).
              ex.adjustLevel && h('div', { class: 'level-adjust' }, [[-1, 'minus', 'Diminuer'], [1, 'plus', 'Augmenter']].map(([dir, ic, label]) => {
                const next = ex.adjustLevel(level, dir);
                return h('button', {
                  type: 'button', class: 'icon-btn', 'aria-label': label, disabled: next === level,
                  onclick: () => { store.setLevel(key, next); intro(); },
                }, icon(ic, 26));
              }))),
          ),
          h('div', {},
            h('ul', { class: 'howto' }, ex.howTo(opts, level).map(t => h('li', {}, fr(t)))),
            ex.introExtra?.(opts, intro),
            h('button', { type: 'button', class: 'btn btn-ex btn-block btn-lg', onclick: start }, icon('play', 20), 'Commencer'),
            status,
          ),
        ),
      ));
    }

    async function start() {
      // Certains exercices ont besoin d'une préparation (ex. coller un texte) avant de démarrer.
      const why = ex.cannotStart?.(opts);
      if (why) { status.textContent = why; return; }
      const res = await runExercise(ex, root, { opts, signal });
      if (signal.aborted) return;
      if (!res) return intro();
      root.replaceChildren(h('div', { class: `screen narrow t-${ex.id}` }, resultView(ex, opts, res, [
        ['Encore', start],
        ['Retour', intro, 'ghost'],
      ])));
      window.scrollTo(0, 0);
    }
  };
}
