// Exécution d'un exercice en plein écran + écran de résultat, communs aux
// exercices libres et à la séance du jour.
import { h, keepAwake, isAbort, fr, flash } from './ui.js';
import { icon } from './icons.js';
import { store } from './store.js';
import { unlockAudio, sfx } from './audio.js';
import { describeOpts } from './exercises/index.js';
import { levelGauge } from './gauge.js';

// Renvoie le résultat, null si l'exercice a été interrompu, ou 'skip' si on l'a passé
// (bouton « Passer », proposé avec `skippable`).
// Doit être appelé directement depuis un tap (déverrouillage du son sur iOS).
export async function runExercise(ex, root, { opts, signal: outer, seance = false, skippable = false }) {
  unlockAudio();
  const ctrl = new AbortController();
  const abort = () => ctrl.abort();
  let skipped = false;
  outer?.addEventListener('abort', abort, { once: true });
  // Si l'app passe en arrière-plan, le chronométrage n'a plus de sens : on arrête.
  document.addEventListener('visibilitychange', () => { if (document.hidden) abort(); }, { signal: ctrl.signal });

  const bar = h('div', { class: 'stage-bar-fill' });
  const info = h('div', { class: 'stage-info' });
  const body = h('div', { class: 'stage-body' });
  const levelRow = h('div', { class: 'stage-level', hidden: true });
  const toast = h('div', { class: 'stage-toast', 'aria-live': 'polite' });
  const quit = h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Arrêter', onclick: abort }, icon('close'));
  const skip = skippable && h('button', {
    type: 'button', class: 'skip-btn', onclick: () => { skipped = true; abort(); },
  }, 'Passer', icon('skip', 18));
  root.replaceChildren(h('div', { class: `stage stage-${ex.id} t-${ex.id}` },
    h('div', { class: 'stage-top' }, quit, h('div', { class: 'stage-bar' }, bar), info, skip),
    levelRow,
    h('div', { class: 'stage-main' }, body),
  ));
  document.body.classList.add('immersive');
  keepAwake(ctrl.signal);

  const key = ex.levelKey(opts);
  const level = store.getLevel(key, ex.defaultLevel(opts));
  const started = Date.now();

  const announce = text => {
    toast.textContent = text;
    flash(toast, 'show', 1800);
  };

  // Jauge de niveau affichée sous la barre du haut (voir gauge.js). L'exercice signale
  // chaque réussite (hit) ou erreur (miss) ; un changement de niveau est annoncé ici, dans une bulle
  // posée sur la jauge elle-même : elle ne recouvre jamais la consigne de l'exercice, juste en dessous.
  function gauge(params) {
    const g = levelGauge(params);
    const label = h('span', { class: 'lv-label' });
    const cells = Array.from({ length: g.size }, () => h('i'));
    const meter = h('div', { class: 'lv-meter', role: 'meter', 'aria-label': 'Jauge de niveau', 'aria-valuemin': 0, 'aria-valuemax': g.size }, cells);
    levelRow.replaceChildren(label, meter, icon('arrowUp', 16), toast);
    levelRow.hidden = false;
    const paint = () => {
      label.textContent = ex.formatLevel(g.level, opts);
      cells.forEach((c, i) => c.classList.toggle('on', i < g.value));
      meter.setAttribute('aria-valuenow', g.value);
    };
    const after = change => {
      paint();
      if (change > 0) { flash(levelRow, 'up', 900); sfx.levelUp(); announce(`Niveau supérieur : ${label.textContent}`); }
      if (change < 0) { flash(levelRow, 'down', 900); sfx.levelDown(); announce(`On redescend : ${label.textContent}`); }
      return change;
    };
    paint();
    return {
      get level() { return g.level; },
      hit: () => after(g.hit()),
      miss: () => after(g.miss()),
      add: units => after(g.add(units)),
    };
  }
  try {
    const res = await ex.run({
      body,
      signal: ctrl.signal,
      opts,
      level,
      setProgress: f => { bar.style.transform = `scaleX(${f})`; },
      setInfo: t => { info.textContent = t; },
      gauge,
      announce,
    });
    store.setLevel(key, res.nextLevel);
    store.addSession({
      ex: ex.id, opts, levelKey: key, level, nextLevel: res.nextLevel,
      score: res.score, durationMs: Date.now() - started, seance, data: res.data,
    });
    sfx.done();
    return res;
  } catch (e) {
    if (isAbort(e)) return skipped ? 'skip' : null;
    throw e;
  } finally {
    ctrl.abort(); // libère les écouteurs et le maintien de l'écran allumé
    outer?.removeEventListener('abort', abort);
    document.body.classList.remove('immersive');
  }
}

// actions : [[libellé, fonction, 'primary' | 'ghost'], ...]
export function resultView(ex, opts, res, actions) {
  const up = res.nextLevel > res.level;
  const down = res.nextLevel < res.level;
  return h('div', { class: `result t-${ex.id}` },
    h('div', { class: 'result-ex' },
      h('span', { class: 'result-badge' }, icon(ex.icon, 22)),
      h('span', {}, ex.title, ' ', h('span', { class: 'result-opts' }, describeOpts(ex, opts)))),
    h('div', { class: 'result-hero' }, res.headline),
    res.headlineSub && h('div', { class: 'result-sub' }, res.headlineSub),
    h('p', { class: 'result-msg' }, fr(res.message)),
    h('div', { class: `level-change${up ? ' up' : ''}` },
      up && icon('arrowUp', 18), down && icon('arrowDown', 18),
      `Prochaine fois : ${ex.formatLevel(res.nextLevel, opts)}`),
    h('dl', { class: 'result-lines card' },
      res.lines.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v)))),
    h('div', { class: 'result-actions' },
      actions.map(([label, fn, kind = 'primary']) =>
        h('button', { type: 'button', class: `btn btn-${kind} btn-block`, onclick: fn }, label))),
  );
}
