// Relaxation : la respiration au soleil couchant et des sons d'ambiance à mélanger (voir
// ../relax.js et ../sons.js). Les deux sont indépendants et se lancent ensemble si on veut :
// respirer avec la pluie en fond, ou garder les sons pendant les exercices.
import { h, wait, waitUntil, isAbort, fr, segmented, formatTime } from '../ui.js';
import { icon } from '../icons.js';
import { store } from '../store.js';
import { unlockAudio, ambience, chime, playbackSession } from '../audio.js';
import { SOUNDS, TIMERS, mixer, cleanMix } from '../sons.js';
import { applyTheme } from './settings.js';
import { breathPlan, sky, DUREES } from '../relax.js';

const NIGHT = '#130b21'; // fond de nuit (barre d'état comprise)
const isNight = () => { const hr = new Date().getHours(); return hr >= 21 || hr < 5; };
const DEFAULT_MIX = { pluie: 0.6 };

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

const timerLabel = m => (m === 0 ? 'Sans fin' : m === 60 ? '1 h' : `${m} min`);

export function relaxScreen(root, { signal }) {
  const theme = nightMode(signal);
  let ctrl = null; // annule la respiration en cours
  let amb = null; // vagues de la respiration
  let lock = null; // écran maintenu allumé
  let paint = null; // met à jour ce qui dépend des sons sur la vue affichée
  let black = null; // écran noir affiché

  signal.addEventListener('abort', () => {
    // Les sons d'ambiance, eux, continuent sur les autres écrans.
    stopBreath();
    release();
    black?.remove();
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

  // Le mélangeur : un curseur par son, la minuterie, et le grand bouton lecture / pause.
  function mixerPanel() {
    const rows = SOUNDS.map(snd => {
      const range = h('input', {
        type: 'range', class: 'mix-range', min: 0, max: 100, step: 1, 'aria-label': `Volume : ${snd.label}`,
        oninput: () => {
          const v = Number(range.value) / 100;
          const mix = { ...savedMix() };
          if (v > 0) mix[snd.id] = v; else delete mix[snd.id];
          store.setSetting('relaxMix', mix);
          if (mixer.playing) mixer.setLevel(snd.id, v);
          else if (v > 0) playSounds(); // bouger un curseur lance l'écoute
          set(v);
        },
      });
      const row = h('label', { class: `mix-row m-${snd.id}` },
        h('span', { class: 'mix-icon' }, icon(snd.icon, 22)),
        h('span', { class: 'mix-text' }, h('span', { class: 'mix-name' }, snd.label), h('span', { class: 'mix-hint' }, snd.hint)),
        range);
      function set(v) {
        range.style.setProperty('--v', `${Math.round(v * 100)}%`);
        row.classList.toggle('on', v > 0);
      }
      return { el: row, sync: () => { const v = savedMix()[snd.id] ?? 0; range.value = Math.round(v * 100); set(v); } };
    });

    const timer = h('div', { class: 'mix-timer' });
    const toggle = h('button', {
      type: 'button', class: 'mix-play',
      onclick: () => { if (mixer.playing) mixer.stop(); else playSounds(); },
    });
    const state = h('p', { class: 'mix-state', role: 'status' });
    const dark = h('button', { type: 'button', class: 'btn btn-ghost btn-block', onclick: openBlack }, icon('moon', 20), 'Écran noir');
    const reset = h('button', {
      type: 'button', class: 'link-btn mix-reset',
      onclick: () => {
        store.setSetting('relaxMix', {});
        SOUNDS.forEach(s => mixer.setLevel(s.id, 0));
        mixer.stop(0.4);
        update();
      },
    }, 'Tout remettre à zéro');

    function update() {
      const on = mixer.playing;
      rows.forEach(r => r.sync());
      toggle.replaceChildren(icon(on ? 'pause' : 'play', 28));
      toggle.setAttribute('aria-label', on ? 'Couper les sons' : 'Lancer les sons');
      toggle.classList.toggle('on', on);
      state.replaceChildren(
        h('strong', {}, on ? 'Les sons jouent' : 'Sons coupés'),
        h('span', {}, on ? remaining() : 'Mélange-les comme tu veux.'));
      dark.hidden = !on;
      reset.hidden = !Object.keys(savedMix()).length;
      timer.replaceChildren(segmented(TIMERS.map(m => ({ value: m, label: timerLabel(m) })), store.settings.relaxMinuterie, m => {
        store.setSetting('relaxMinuterie', m);
        mixer.setTimer(m);
        update();
      }));
    }
    update();

    return {
      update,
      el: h('section', { class: 'soir-panel mix', 'aria-labelledby': 'mix-title' },
        h('div', { class: 'mix-head' },
          toggle,
          h('div', {}, h('h2', { id: 'mix-title' }, 'Sons d’ambiance'), state)),
        h('div', { class: 'mix-rows' }, rows.map(r => r.el)),
        h('div', { class: 'mix-foot' },
          h('div', { class: 'mix-label' }, 'Minuteur', h('span', {}, 'À la fin, le son s’éteint doucement et l’écran peut se mettre en veille.')),
          timer,
          dark,
          reset)),
    };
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

    root.replaceChildren(h('div', { class: 'screen narrow relax' },
      h('header', { class: 'soir-hero' },
        sky(isNight() ? 3 : 1).el,
        h('div', { class: 'soir-hero-text' },
          h('h1', {}, 'Relaxation'),
          h('p', {}, 'Respire avec le soleil, mets des sons d’ambiance, ou les deux à la fois.'))),
      h('section', { class: 'soir-panel breath', 'aria-labelledby': 'breath-title' },
        h('h2', { id: 'breath-title' }, 'Respirer avec le soleil'),
        h('p', {}, 'Il monte quand tu inspires, il descend quand tu expires. L’écran s’assombrit avec lui.'),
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
      const plan = breathPlan(seconds);
      const total = plan.reduce((a, [i, o]) => a + i + o, 0);
      let t = performance.now();
      let done = 0;
      for (const [inS, outS] of plan) {
        const y = 84 + 40 * (done / total); // à chaque respiration, le soleil se rapproche de l'horizon
        label.textContent = 'Inspire';
        scene.sun(y - 12, 1.1, inS);
        amb?.wave(inS, outS);
        await waitUntil(t += inS * 1000, sig);
        label.textContent = 'Expire';
        scene.sun(y + 2, 0.94, outS);
        await waitUntil(t += outS * 1000, sig);
        done += inS + outS;
        bar.style.setProperty('--f', (done / total).toFixed(3));
      }
    } catch (e) {
      if (!isAbort(e)) throw e;
      return;
    }
    ctrl = null;
    amb?.stop(8);
    amb = null;
    if (store.settings.relaxVagues) chime({ base: 220, vol: 0.08 });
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
