// Relaxation : la respiration au soleil couchant et des sons d'ambiance à mélanger (voir
// ../relax.js et ../sons.js). Les deux sont indépendants et se lancent ensemble si on veut :
// respirer avec la pluie en fond, ou garder les sons pendant les exercices.
import { h, wait, waitUntil, isAbort, fr, segmented, formatTime } from '../ui.js';
import { icon } from '../icons.js';
import { store } from '../store.js';
import { unlockAudio, ambience, chime, breathCue, playbackSession } from '../audio.js';
import { GROUPS, SOUNDS, TIMERS, mixer, cleanMix, cleanPresets, sameMix, mixName, addPreset, MAX_PRESETS, PRESET_NAME_MAX } from '../sons.js';
import { applyTheme } from './settings.js';
import { breathPlan, sky, DUREES, RYTHMES } from '../relax.js';

const NIGHT = '#130b21'; // fond de nuit (barre d'état comprise)
const isNight = () => { const hr = new Date().getHours(); return hr >= 21 || hr < 5; };
const DEFAULT_MIX = { pluie: 0.6 };
const BY_ID = Object.fromEntries(SOUNDS.map(s => [s.id, s]));

// Tant qu'on est sur cet écran : palette de nuit et thème sombre, quel que soit le réglage.
function nightMode(signal) {
  document.documentElement.dataset.theme = 'dark';
  document.body.classList.add('nuit');
  const meta = h('meta', { name: 'theme-color', content: NIGHT });
  document.head.prepend(meta);
  signal.addEventListener('abort', () => {
    document.body.classList.remove('nuit');
    meta.remove();
    applyTheme();
  }, { once: true });
  return { color: c => meta.setAttribute('content', c) };
}

// Curseur de volume. Un simple toucher ne change rien : il faut glisser à l'horizontale, et le
// volume part de sa valeur actuelle. Faire défiler la liste ne dérègle donc jamais un son.
function slider(label, onChange) {
  let value = 0;
  let drag = null; // { x, y, v, on } : geste en cours
  const el = h('div', { class: 'mix-slider', role: 'slider', tabindex: 0, 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': 100 },
    h('i', { class: 'mix-track' }), h('i', { class: 'mix-thumb' }));
  const show = v => {
    value = Math.min(1, Math.max(0, v));
    el.style.setProperty('--v', value.toFixed(3));
    el.setAttribute('aria-valuenow', Math.round(value * 100));
  };
  const commit = v => { show(Math.round(v * 100) / 100); onChange(value); };
  el.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, y: e.clientY, v: value, on: false };
    if (e.pointerType === 'mouse') { // à la souris, cliquer sur la piste place le curseur
      const r = el.getBoundingClientRect();
      drag = { x: e.clientX, y: e.clientY, v: (e.clientX - r.left - 13) / (r.width - 26), on: true };
      el.setPointerCapture(e.pointerId);
      commit(drag.v);
    }
  });
  el.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.on) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - drag.y) * 1.2) return;
      drag = { x: e.clientX, y: e.clientY, v: value, on: true }; // le glissement part d'ici : pas de saut
      el.setPointerCapture(e.pointerId);
      el.classList.add('dragging');
      return;
    }
    commit(drag.v + dx / (el.clientWidth - 26));
  });
  const stop = () => { drag = null; el.classList.remove('dragging'); };
  el.addEventListener('pointerup', stop);
  el.addEventListener('pointercancel', stop);
  el.addEventListener('keydown', e => {
    const step = { ArrowRight: 0.05, ArrowUp: 0.05, ArrowLeft: -0.05, ArrowDown: -0.05 }[e.key];
    if (!step) return;
    e.preventDefault();
    commit(value + step);
  });
  return { el, show };
}

const timerLabel = m => (m === 0 ? 'Sans fin' : m === 60 ? '1 h' : `${m} min`);

export function relaxScreen(root, { signal }) {
  const theme = nightMode(signal);
  let ctrl = null; // annule la respiration en cours
  let amb = null; // vagues de la respiration
  let lock = null; // écran maintenu allumé
  let paint = null; // met à jour ce qui dépend des sons sur la vue affichée
  let black = null; // écran noir affiché
  let sheet = null; // bibliothèque de sons ouverte
  let preview = null; // son écouté seul dans la bibliothèque (mélange coupé)
  const last = {}; // dernier volume de chaque son, pour le rallumer d'un toucher sur son icône
  let shown = null; // sons affichés dans le mélangeur (même coupés), dans l'ordre du catalogue

  signal.addEventListener('abort', () => {
    // Les sons d'ambiance, eux, continuent sur les autres écrans.
    stopBreath();
    release();
    black?.remove();
    stopPreview();
    sheet?.remove();
    clearInterval(tick);
    unsubscribe();
    if (!mixer.playing) playbackSession(false);
  }, { once: true });

  const refresh = () => {
    mixer.sync();
    if (black && !mixer.playing) closeBlack();
    paint?.();
  };
  const unsubscribe = mixer.subscribe(refresh);
  const tick = setInterval(refresh, 1000);

  // Téléphone verrouillé ou appli quittée : les sons continuent, mais la respiration n'a plus de sens.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (ctrl) home(); } else refresh();
  }, { signal });

  home();

  async function awake() {
    if (lock && !lock.released) return;
    try { lock = await navigator.wakeLock?.request('screen'); } catch { /* refusé : rien de grave */ }
  }
  function release() {
    lock?.release().catch(() => {});
    lock = null;
  }

  function stopPreview() {
    if (!preview) return;
    preview = null;
    mixer.stop(0.4);
  }

  function stopBreath() {
    ctrl?.abort();
    ctrl = null;
    amb?.stop(0.6);
    amb = null;
    document.body.classList.remove('immersive');
  }

  // ---------- Sons ----------

  function savedMix() {
    return cleanMix(store.settings.relaxMix);
  }

  function playSounds() {
    unlockAudio();
    playbackSession(true);
    let mix = savedMix();
    if (!Object.keys(mix).length) {
      mix = { ...DEFAULT_MIX };
      store.setSetting('relaxMix', mix);
    }
    mixer.play(mix, store.settings.relaxMinuterie);
  }

  function remaining() {
    if (!mixer.endsAt) return 'Sans fin';
    const min = Math.max(1, Math.ceil((mixer.endsAt - Date.now()) / 60000));
    return `Encore ${min} min`;
  }

  // Le mélangeur : le grand bouton lecture / pause, un curseur pour chaque son choisi, la minuterie.
  // Les sons se choisissent dans la bibliothèque (une grille de tuiles), pas dans une longue liste.

  function saveLevel(id, v) {
    const mix = { ...savedMix() };
    if (v > 0) { mix[id] = v; last[id] = v; } else delete mix[id];
    store.setSetting('relaxMix', mix);
  }

  function setLevel(id, v) {
    saveLevel(id, v);
    if (mixer.playing) mixer.setLevel(id, v);
    else if (v > 0) playSounds(); // régler un son lance l'écoute
  }

  // ---------- Mélanges enregistrés ----------

  function presets() { return cleanPresets(store.settings.relaxPresets); }

  // Rappelle un mélange : il remplace celui en cours (en fondu s'il joue), ou se lance.
  function applyPreset(p) {
    const mix = cleanMix(p.mix);
    store.setSetting('relaxMix', mix);
    Object.assign(last, mix);
    shown = new Set(Object.keys(mix));
    if (!mixer.playing) return playSounds();
    for (const { id } of SOUNDS) mixer.setLevel(id, mix[id] ?? 0, 1.5);
  }

  // Les mélanges en pastilles (un toucher les rappelle), et de quoi enregistrer le mélange en cours.
  function presetsPanel(onApply) {
    const el = h('div', { class: 'presets' });
    let editing = false; // mode « Gérer » : un toucher supprime
    let naming = null; // champ du nom ouvert : on ne redessine pas pendant la saisie

    function save(name) {
      const uid = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      store.setSetting('relaxPresets', addPreset(presets(), name, savedMix(), uid));
      naming = null;
      paint();
    }

    function nameForm() {
      const input = h('input', {
        type: 'text', class: 'preset-input', maxlength: PRESET_NAME_MAX, enterkeyhint: 'done',
        'aria-label': 'Nom du mélange', value: mixName(savedMix()),
      });
      const cancel = () => { naming = null; paint(); };
      input.addEventListener('input', () => { input.value = input.value.slice(0, PRESET_NAME_MAX); });
      input.addEventListener('keydown', e => { if (e.key === 'Escape') cancel(); });
      const form = h('form', { class: 'preset-form', onsubmit: e => { e.preventDefault(); save(input.value); } },
        input,
        h('div', { class: 'preset-form-actions' },
          h('button', { type: 'button', class: 'btn btn-ghost', onclick: cancel }, 'Annuler'),
          h('button', { type: 'submit', class: 'btn btn-sunset' }, 'Enregistrer')));
      requestAnimationFrame(() => { input.focus(); input.select(); });
      return form;
    }

    function paint(force) {
      if (naming && !force) return;
      const list = presets();
      const mix = savedMix();
      const hasMix = Object.keys(mix).length > 0;
      const current = list.find(p => sameMix(p.mix, mix));
      if (!list.length) editing = false;
      if (!list.length && !hasMix) return el.replaceChildren();

      const chips = list.map(p => h('button', {
        type: 'button', class: `preset-chip${editing ? ' editing' : ''}`,
        'aria-pressed': String(!editing && p === current),
        'aria-label': editing ? `Supprimer : ${p.name}` : `${p.name} : ${mixName(p.mix)}`,
        onclick: () => {
          if (editing) {
            store.setSetting('relaxPresets', list.filter(q => q !== p));
            paint();
          } else {
            applyPreset(p);
            onApply();
          }
        },
      },
      h('span', { class: 'preset-dots', 'aria-hidden': 'true' },
        Object.keys(p.mix).slice(0, 4).map(id => h('i', { style: `--c:${BY_ID[id].color}` }))),
      h('span', { class: 'preset-name' }, p.name),
      editing ? icon('close', 16) : null));

      const full = list.length >= MAX_PRESETS;
      const canSave = hasMix && !current && !editing;
      el.replaceChildren(...[
        h('div', { class: 'presets-head' },
          h('h3', { class: 'mix-group' }, 'Mes mélanges'),
          list.length ? h('button', { type: 'button', class: 'link-btn', onclick: () => { editing = !editing; paint(); } },
            editing ? 'Terminé' : 'Gérer') : null),
        list.length
          ? h('div', { class: 'preset-chips' }, chips)
          : h('p', { class: 'mix-empty' }, 'Enregistre un mélange qui te plaît pour le retrouver d’un toucher.'),
        editing ? h('p', { class: 'preset-hint' }, 'Touche un mélange pour le supprimer.') : null,
        !canSave ? null : naming ?? h('button', {
          type: 'button', class: 'btn btn-ghost btn-block preset-save', disabled: full,
          onclick: () => { naming = nameForm(); paint(true); },
        }, icon('plus', 20), full ? `${MAX_PRESETS} mélanges au plus : supprimes-en un` : 'Enregistrer ce mélange'),
      ].filter(Boolean)); // replaceChildren écrirait « null » en toutes lettres
    }
    paint();
    return { el, paint };
  }

  function mixerPanel() {
    shown ??= new Set(Object.keys(savedMix()));
    const rowsEl = h('div', { class: 'mix-rows' });
    let rows = [];

    function buildRows() {
      rows = SOUNDS.filter(snd => shown.has(snd.id)).map(snd => {
        const sl = slider(`Volume : ${snd.label}`, v => { setLevel(snd.id, v); paintRow(v); });
        const toggle = h('button', {
          type: 'button', class: 'mix-icon',
          onclick: () => {
            const v = savedMix()[snd.id] ?? 0;
            setLevel(snd.id, v > 0 ? 0 : last[snd.id] ?? 0.5);
            sync();
          },
        }, icon(snd.icon, 22));
        const row = h('div', { class: 'mix-row', style: `--c:${snd.color}` },
          toggle, h('div', { class: 'mix-name' }, snd.label), sl.el);
        function paintRow(v) {
          row.classList.toggle('on', v > 0);
          toggle.setAttribute('aria-label', `${v > 0 ? 'Couper' : 'Remettre'} : ${snd.label}`);
          toggle.setAttribute('aria-pressed', String(v > 0));
        }
        function sync() { const v = savedMix()[snd.id] ?? 0; sl.show(v); paintRow(v); }
        return { el: row, sync };
      });
      rowsEl.replaceChildren(...(rows.length ? rows.map(r => r.el)
        : [h('p', { class: 'mix-empty' }, 'Aucun son choisi pour l’instant.')]));
    }

    const timer = h('div', { class: 'mix-timer' });
    const toggle = h('button', {
      type: 'button', class: 'mix-play',
      onclick: () => { if (mixer.playing) mixer.stop(); else playSounds(); },
    });
    const state = h('p', { class: 'mix-state', role: 'status' });
    const choose = h('button', { type: 'button', class: 'btn btn-ghost btn-block mix-choose', onclick: () => openLibrary(() => { buildRows(); update(); }) });
    const dark = h('button', { type: 'button', class: 'btn btn-ghost btn-block', onclick: openBlack }, icon('moon', 20), 'Écran noir');

    function update() {
      const on = mixer.playing;
      rows.forEach(r => r.sync());
      const n = Object.keys(savedMix()).length;
      toggle.replaceChildren(icon(on ? 'pause' : 'play', 28));
      toggle.setAttribute('aria-label', on ? 'Couper les sons' : 'Lancer les sons');
      toggle.classList.toggle('on', on);
      state.replaceChildren(
        h('strong', {}, on ? 'Les sons jouent' : 'Sons coupés'),
        h('span', {}, on ? `${n} son${n > 1 ? 's' : ''} · ${remaining().toLowerCase()}` : 'Glisse un curseur pour régler un volume.'));
      choose.replaceChildren(icon('plus', 20), shown.size ? 'Ajouter ou retirer des sons' : 'Choisir des sons');
      dark.hidden = !on;
      saved.paint();
      timer.replaceChildren(segmented(TIMERS.map(m => ({ value: m, label: timerLabel(m) })), store.settings.relaxMinuterie, m => {
        store.setSetting('relaxMinuterie', m);
        mixer.setTimer(m);
        update();
      }));
    }
    const saved = presetsPanel(() => { buildRows(); update(); });
    buildRows();
    update();

    return {
      update,
      el: h('section', { class: 'soir-panel mix', 'aria-labelledby': 'mix-title' },
        h('div', { class: 'mix-head' },
          toggle,
          h('div', {}, h('h2', { id: 'mix-title' }, 'Sons d’ambiance'), state)),
        saved.el,
        rowsEl,
        choose,
        h('div', { class: 'mix-foot' },
          h('div', { class: 'mix-label' }, 'Minuteur', h('span', {}, 'À la fin, le son s’éteint doucement et l’écran peut se mettre en veille.')),
          timer,
          dark)),
    };
  }

  // Bibliothèque : tous les sons en tuiles, par famille. Un toucher ajoute le son au mélange, un
  // autre le retire. Si le mélange joue, le son s'y ajoute en direct ; s'il est coupé, on écoute
  // le son choisi tout seul, et rien ne continue à jouer une fois la bibliothèque refermée.
  function openLibrary(onClose) {
    if (sheet) return;
    const solo = !mixer.playing; // mélange coupé : écoute isolée
    const count = h('p', { class: 'sheet-count', role: 'status' });
    const tiles = [];
    const paintTiles = () => {
      tiles.forEach(({ snd, el }) => {
        el.setAttribute('aria-pressed', String(shown.has(snd.id)));
        el.classList.toggle('preview', preview === snd.id);
      });
      const n = `${shown.size} son${shown.size > 1 ? 's' : ''} dans ton mélange`;
      count.textContent = !shown.size ? 'Touche un son pour l’écouter'
        : preview ? `${n} · tu écoutes ce son seul` : n;
    };
    const close = () => {
      stopPreview();
      sheet?.remove();
      sheet = null;
      onClose();
    };
    sheet = h('div', { class: 'sheet nuit', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Choisir des sons' },
      h('div', { class: 'sheet-inner' },
        h('header', { class: 'sheet-head' },
          h('div', {}, h('h2', {}, 'Choisir des sons'), count),
          h('button', { type: 'button', class: 'btn btn-sunset sheet-done', onclick: close }, 'Terminé')),
        GROUPS.map(g => [
          h('h3', { class: 'mix-group' }, g.title),
          h('div', { class: 'son-tiles' }, g.sounds.map(snd => {
            const el = h('button', {
              type: 'button', class: 'son-tile', style: `--c:${snd.color}`,
              onclick: () => {
                const add = !shown.has(snd.id);
                const v = add ? last[snd.id] ?? 0.5 : 0;
                if (add) shown.add(snd.id); else shown.delete(snd.id);
                if (!solo) setLevel(snd.id, v);
                else {
                  saveLevel(snd.id, v);
                  if (add) {
                    unlockAudio();
                    playbackSession(true);
                    preview = snd.id;
                    mixer.play({ [snd.id]: v }, 0);
                  } else if (preview === snd.id) stopPreview();
                }
                paintTiles();
              },
            }, icon(snd.icon, 26), h('span', {}, snd.label));
            tiles.push({ snd, el });
            return el;
          })),
        ])));
    paintTiles();
    document.body.append(sheet);
  }

  // Écran noir : l'écran reste allumé mais éteint à l'œil, pour que le son ne soit jamais coupé
  // par la mise en veille. Un toucher suffit pour revenir.
  function openBlack() {
    if (black) return;
    awake();
    const text = h('p', { class: 'blackout-text' }, 'Les sons continuent. Touche l’écran pour revenir.');
    black = h('div', { class: 'blackout', onclick: closeBlack }, text);
    document.body.append(black);
    requestAnimationFrame(() => requestAnimationFrame(() => black?.classList.add('on')));
    setTimeout(() => text.classList.add('fade'), 6000);
    theme.color('#000000');
  }
  function closeBlack() {
    black?.remove();
    black = null;
    theme.color(NIGHT);
    if (!ctrl) release();
  }

  // ---------- Accueil de la relaxation ----------

  function home() {
    stopBreath();
    if (!black) release();
    const panel = mixerPanel();
    paint = panel.update;
    const duree = h('div', { class: 'breath-duree' });
    const paintDuree = () => duree.replaceChildren(
      segmented(DUREES.map(m => ({ value: m, label: `${m} min` })), store.settings.relaxDuree, m => { store.setSetting('relaxDuree', m); paintDuree(); }));
    paintDuree();
    const rythme = h('div', { class: 'breath-rythme' });
    const paintRythme = () => {
      const cur = RYTHMES.find(r => r.id === store.settings.relaxRythme) ?? RYTHMES[0];
      rythme.replaceChildren(
        segmented(RYTHMES.map(r => ({ value: r.id, label: r.label })), cur.id, id => { store.setSetting('relaxRythme', id); paintRythme(); }),
        h('p', { class: 'breath-hint' }, fr(cur.hint)));
    };
    paintRythme();

    root.replaceChildren(h('div', { class: 'screen narrow relax' },
      h('header', { class: 'soir-hero' },
        sky(isNight() ? 3 : 1).el,
        h('div', { class: 'soir-hero-text' },
          h('h1', {}, 'Relaxation'),
          h('p', {}, 'Respire avec le soleil, mets des sons d’ambiance, ou les deux à la fois.'))),
      h('section', { class: 'soir-panel breath', 'aria-labelledby': 'breath-title' },
        h('h2', { id: 'breath-title' }, 'Respirer avec le soleil'),
        h('p', {}, 'Il monte quand tu inspires, il descend quand tu expires. L’écran s’assombrit avec lui.'),
        rythme,
        duree,
        h('button', { type: 'button', class: 'btn btn-sunset btn-block btn-lg', onclick: breathe }, icon('play', 20), 'Commencer')),
      panel.el,
      h('p', { class: 'muted small center relax-note' }, 'Les sons continuent quand tu changes d’écran, par exemple pendant un exercice.')));
    window.scrollTo(0, 0);
  }

  // ---------- Respiration ----------

  async function breathe() {
    unlockAudio();
    playbackSession(true);
    awake();
    paint = null;
    document.body.classList.add('immersive');
    ctrl = new AbortController();
    const sig = ctrl.signal;
    const seconds = (DUREES.includes(store.settings.relaxDuree) ? store.settings.relaxDuree : DUREES[0]) * 60;
    const scene = sky(1);
    const label = h('p', { class: 'soir-breath-label' }, 'Suis le soleil');
    const hint = h('p', { class: 'soir-breath-hint' }, 'Il monte quand tu inspires, il descend quand tu expires.');
    const dim = h('div', { class: 'soir-dim', style: `transition-duration:${seconds}s` });
    const bar = h('div', { class: 'soir-bar', role: 'progressbar', 'aria-label': 'Avancement de la respiration' }, h('i'));
    root.replaceChildren(h('div', { class: 'soir-step' },
      h('div', { class: 'soir-top' },
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Arrêter la respiration', onclick: home }, icon('close')),
        bar),
      h('div', { class: 'soir-breath' }, scene.el, label, hint),
      dim));
    window.scrollTo(0, 0);
    // Les vagues suivent le souffle, sauf si le mélange en fait déjà entendre.
    if (store.settings.relaxVagues && !(mixer.playing && mixer.level('vagues') > 0)) amb = ambience();
    try {
      await wait(3500, sig); // le temps de lire la consigne
      dim.classList.add('on'); // l'écran s'assombrit sur toute la durée de la respiration
      hint.classList.add('fade');
      const plan = breathPlan(seconds, store.settings.relaxRythme);
      const total = plan.reduce((a, [i, p, o]) => a + i + p + o, 0);
      let t = performance.now();
      let done = 0;
      const cue = phase => { if (store.settings.relaxCarillon) breathCue(phase); };
      for (const [inS, holdS, outS] of plan) {
        const y = 84 + 40 * (done / total); // à chaque respiration, le soleil se rapproche de l'horizon
        label.textContent = 'Inspire';
        cue('in');
        scene.sun(y - 12, 1.1, inS);
        amb?.wave(inS, outS, holdS);
        await waitUntil(t += inS * 1000, sig);
        if (holdS) {
          label.textContent = 'Retiens';
          cue('hold');
          await waitUntil(t += holdS * 1000, sig);
        }
        label.textContent = 'Expire';
        cue('out');
        scene.sun(y + 2, 0.94, outS);
        await waitUntil(t += outS * 1000, sig);
        done += inS + holdS + outS;
        bar.style.setProperty('--f', (done / total).toFixed(3));
      }
    } catch (e) {
      if (!isAbort(e)) throw e;
      return;
    }
    ctrl = null;
    amb?.stop(8);
    amb = null;
    if (store.settings.relaxCarillon) chime({ base: 220, vol: 0.08 });
    end(Math.round(seconds / 60));
  }

  // Fin de la respiration : la nuit est tombée sur le dessin, l'écran peut se mettre en veille.
  function end(minutes) {
    if (!black) release();
    const night = isNight();
    const lead = h('p', { class: 'soir-lead' });
    const actions = h('div', { class: 'soir-actions' });
    paint = () => {
      const on = mixer.playing;
      const sounds = !on ? ''
        : mixer.endsAt ? ` Les sons s’arrêteront tout seuls à ${formatTime(new Date(mixer.endsAt))}.`
          : ' Les sons continuent jusqu’à ce que tu les coupes.';
      lead.textContent = fr(`${minutes} minutes de respiration lente.${night ? ' Tu peux poser ton téléphone.' : ''}${sounds}`);
      actions.replaceChildren(
        on
          ? h('button', { type: 'button', class: 'btn btn-ghost btn-block', onclick: openBlack }, icon('moon', 20), 'Écran noir')
          : h('button', { type: 'button', class: 'btn btn-sunset btn-block btn-lg', onclick: playSounds }, icon('play', 20), 'Lancer les sons d’ambiance'),
        h('button', { type: 'button', class: 'btn btn-ghost btn-block', onclick: home }, 'Retour à la relaxation'));
    };
    paint();
    root.replaceChildren(h('div', { class: 'soir-step soir-end' },
      h('div', { class: 'soir-main' },
        sky(4).el,
        h('h1', {}, night ? 'Bonne nuit' : 'Tout est calme'),
        lead),
      actions));
    window.scrollTo(0, 0);
  }
}
