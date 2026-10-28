// Atterrissage du soir : le rituel en quatre paliers (voir ../soir.js).
// Décrocher → Ralentir → Éteindre → Basculer. Chaque palier est moins stimulant que le
// précédent, et le dernier se passe écran noir, téléphone retourné.
import { h, wait, waitUntil, until, isAbort, fr } from '../ui.js';
import { icon } from '../icons.js';
import { store } from '../store.js';
import { canSpeak, unlockAudio, ambience, chime, say, frenchVoices, playbackSession } from '../audio.js';
import { runExercise } from '../runner.js';
import { applyTheme } from './settings.js';
import {
  STEPS, tonight, planSentence, decrocherEx, soirOpts, exLabel, breathPlan, relaxScript, sky,
  requestMotion, motionNeedsPermission, flipWatcher, soirStreak, formatClock, quote, lower, remindLater,
} from '../soir.js';

const NIGHT = '#130b21'; // fond de nuit (barre d'état comprise)
const AUTO_MS = 8000; // après l'exercice, on enchaîne tout seul sur la respiration
const BREATH_S = 180;
const RELAX_MIN = 5;

// Pendant tout le rituel : palette de nuit et thème sombre, quel que soit le réglage.
function nightMode(signal) {
  document.documentElement.dataset.theme = 'dark';
  document.body.classList.add('nuit');
  const meta = h('meta', { name: 'theme-color', content: NIGHT });
  document.head.prepend(meta);
  signal.addEventListener('abort', () => {
    document.body.classList.remove('nuit');
    meta.remove();
    applyTheme();
    playbackSession(false);
  }, { once: true });
  return { color: c => meta.setAttribute('content', c) };
}

export function soirScreen(root, { signal }) {
  const { night } = tonight();
  const theme = nightMode(signal);
  let step = 0; // palier en cours (0 : présentation, pause ou fin)
  let ctrl = null; // annule le palier en cours
  let amb = null; // vagues
  let lock = null; // écran maintenu allumé
  let landedNow = false; // téléphone posé pendant ce rituel
  let exId = null; // exercice fait pour décrocher

  const voiceOn = () => store.settings.soirVoix && frenchVoices().length > 0;
  // Sans voix, on laisse simplement le temps de lire la phrase affichée.
  // Une voix qui plante ne doit jamais bloquer le rituel : on continue sans elle.
  const speak = (text, sig) => (voiceOn()
    ? say(text, { signal: sig, voiceName: store.settings.soirVoixNom }).catch(e => { if (isAbort(e)) throw e; })
    : wait(Math.min(4000, 1200 + text.length * 40), sig));

  signal.addEventListener('abort', () => {
    ctrl?.abort();
    stopSound();
    release();
    if (!landedNow && !tonight().landed) remindLater();
  }, { once: true });

  // Sortir de l'appli en route : pause. Mais une fois le téléphone posé, le verrouiller,
  // c'est justement le but : l'atterrissage est réussi.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden || step < 2) return;
    ctrl?.abort();
    stopSound();
    if (landedNow) end();
    else paused(step);
  }, { signal });

  intro();

  function begin(n) {
    ctrl?.abort();
    ctrl = new AbortController();
    step = n;
    return ctrl.signal;
  }

  async function awake() {
    if (lock && !lock.released) return;
    try { lock = await navigator.wakeLock?.request('screen'); } catch { /* refusé : rien de grave */ }
  }
  function release() {
    lock?.release().catch(() => {});
    lock = null;
  }

  function sound() {
    if (!amb && store.settings.soirSon) amb = ambience();
    return amb;
  }
  function stopSound(fade = 0.6) {
    amb?.stop(fade);
    amb = null;
    if (canSpeak) speechSynthesis.cancel();
  }

  // Barre du haut : pause, les quatre paliers, « Passer ».
  function screen(n, { skip, quit = true } = {}, ...children) {
    const steps = h('ol', { class: 'soir-steps', 'aria-label': `Palier ${n} sur ${STEPS.length} : ${STEPS[n - 1]}` },
      STEPS.map((_, i) => h('li', { class: `s${i + 1}${i + 1 < n ? ' done' : i + 1 === n ? ' cur' : ''}` })));
    const top = h('div', { class: 'soir-top' },
      quit
        ? h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Mettre l’atterrissage en pause', onclick: () => { ctrl?.abort(); stopSound(); paused(n); } }, icon('close'))
        : h('span', { class: 'soir-top-gap' }),
      steps,
      skip && h('button', { type: 'button', class: 'skip-btn', onclick: () => { ctrl?.abort(); skip(); } }, 'Passer', icon('skip', 18)));
    root.replaceChildren(h('div', { class: `soir-step soir-step-${n}` }, top, ...children));
    window.scrollTo(0, 0);
    return steps.querySelector('.cur');
  }

  function intro() {
    step = 0;
    const t = tonight();
    const ex = decrocherEx();
    const opts = ex && soirOpts(ex);
    const exMin = ex ? Math.max(1, Math.round(ex.minutes?.(opts, store.getLevel(ex.levelKey(opts), ex.defaultLevel(opts))) ?? 2)) : 0;
    const voice = store.settings.soirVoix && canSpeak;
    const lead = t.landed
      ? `Tu as déjà atterri ce soir à ${formatClock(t.landed.at)}. Si les écrans t’ont rattrapé, recommence : ça marche aussi la deuxième fois.`
      : planSentence(t);
    const items = [
      [ex ? `${exMin} min` : null, ex
        ? `${exLabel(ex)}. Ça prend toute ton attention : c’est ce qui te sort des vidéos.`
        : 'Pas d’exercice choisi : on commence directement à ralentir.'],
      ['3 min', 'Respiration lente. Le soleil descend à chaque expiration, l’écran s’assombrit avec lui.'],
      [`${RELAX_MIN} min`, voice
        ? 'Téléphone retourné, écran noir. Une voix te guide pour relâcher tout le corps.'
        : 'Téléphone retourné, écran noir. Tu respires au rythme des vagues.'],
      [null, `Tu poses le téléphone et tu passes à ${quote(t.apres)}.`],
    ];
    const total = exMin + 3 + RELAX_MIN;
    root.replaceChildren(h('div', { class: 'screen narrow soir-intro' },
      h('a', { class: 'back', href: '#/' }, icon('back', 20), 'Accueil'),
      h('header', { class: 'soir-hero' },
        sky(0).el,
        h('div', { class: 'soir-hero-text' }, h('h1', {}, 'Atterrissage'), h('p', {}, fr(lead)))),
      h('ol', { class: 'descent' }, items.map(([min, text], i) =>
        h('li', { class: `s${i + 1}${i === 0 && !ex ? ' off' : ''}` },
          h('span', { class: 'descent-n' }, i + 1),
          h('div', {},
            h('div', { class: 'descent-head' }, h('strong', {}, STEPS[i]), min && h('span', {}, min)),
            h('p', {}, fr(text)))))),
      h('div', { class: 'result-actions' },
        h('button', { type: 'button', class: 'btn btn-sunset btn-block btn-lg', onclick: start }, 'Commencer l’atterrissage'),
        h('a', { class: 'btn btn-ghost btn-block', href: '#/', onclick: remindLater }, 'Plus tard')),
      h('p', { class: 'muted small soir-note' }, fr(`Environ ${total} minutes. Monte un peu le son : la fin se passe à l’oreille, les yeux fermés.${
        motionNeedsPermission() ? ' Si ton téléphone demande l’accès à son orientation, accepte : c’est pour sentir quand tu le retournes.' : ''}`)),
      h('a', { class: 'soir-link', href: '#/reglages' }, 'Changer l’heure, l’exercice ou la suite'),
    ));
  }

  // Premier geste : il débloque le son et la voix, et (sur iPhone) l'accès à l'orientation.
  function start() {
    unlockAudio();
    playbackSession(true);
    awake();
    requestMotion();
    decrocher();
  }

  function decrocher() {
    const ex = decrocherEx();
    if (!ex) return ralentir();
    begin(1);
    const opts = soirOpts(ex);
    const level = store.getLevel(ex.levelKey(opts), ex.defaultLevel(opts));
    screen(1, { skip: ralentir },
      h('div', { class: 'soir-main' },
        h('span', { class: `soir-badge t-${ex.id}` }, icon(ex.icon, 30)),
        h('p', { class: 'soir-count' }, 'Palier 1 sur 4'),
        h('h1', {}, 'Décrocher'),
        h('p', { class: 'soir-lead' }, fr(`${exLabel(ex)}, ${ex.formatLevel(level, opts)}. Ça prend toute ton attention : c’est ce qui te sort des vidéos.`))),
      h('div', { class: 'soir-actions' },
        h('button', { type: 'button', class: 'btn btn-sunset btn-block btn-lg', onclick: go }, icon('play', 20), 'C’est parti'),
        h('button', { type: 'button', class: 'btn btn-ghost btn-block', onclick: ralentir }, 'Passer ce palier')));

    async function go() {
      awake();
      const res = await runExercise(ex, root, { opts, signal, skippable: true });
      if (signal.aborted) return;
      if (res === 'skip') return ralentir();
      if (!res) return paused(1);
      exId = ex.id;
      afterExercise(res);
    }
  }

  // Petit temps de transition, puis on enchaîne seul : pas de décision à prendre, pas de porte de sortie.
  function afterExercise(res) {
    const sig = begin(1);
    const cur = screen(1, { quit: false },
      h('div', { class: 'soir-main' },
        h('p', { class: 'soir-count' }, 'Palier 1 terminé'),
        h('p', { class: 'soir-score' }, res.headline, res.headlineSub && h('span', {}, res.headlineSub)),
        h('p', { class: 'soir-lead' }, 'Ton attention a quitté les vidéos. Maintenant, on ralentit.')),
      h('div', { class: 'soir-actions' },
        h('button', { type: 'button', class: 'btn btn-sunset btn-block btn-lg soir-auto', onclick: ralentir, style: `--auto:${AUTO_MS}ms` },
          h('span', { class: 'soir-auto-fill' }), h('span', {}, 'Ralentir'))));
    cur.style.setProperty('--f', 1);
    wait(AUTO_MS, sig).then(ralentir, () => {});
  }

  async function ralentir() {
    const sig = begin(2);
    awake();
    const scene = sky(1);
    const label = h('p', { class: 'soir-breath-label' }, 'Suis le soleil');
    const hint = h('p', { class: 'soir-breath-hint' }, 'Il monte quand tu inspires, il descend quand tu expires.');
    const dim = h('div', { class: 'soir-dim' });
    const cur = screen(2, { skip: eteindre }, h('div', { class: 'soir-breath' }, scene.el, label, hint), dim);
    const waves = sound();
    try {
      await speak('On ralentit. Suis le soleil : il monte quand tu inspires, et il descend quand tu expires.', sig);
      dim.classList.add('on'); // l'écran s'assombrit sur toute la durée de la respiration
      hint.classList.add('fade');
      const plan = breathPlan(BREATH_S);
      const total = plan.reduce((a, [i, o]) => a + i + o, 0);
      let t = performance.now();
      let done = 0;
      for (const [inS, outS] of plan) {
        const y = 84 + 40 * (done / total); // à chaque respiration, le soleil se rapproche de l'horizon
        label.textContent = 'Inspire';
        scene.sun(y - 12, 1.1, inS);
        waves?.wave(inS, outS);
        await waitUntil(t += inS * 1000, sig);
        label.textContent = 'Expire';
        scene.sun(y + 2, 0.94, outS);
        await waitUntil(t += outS * 1000, sig);
        done += inS + outS;
        cur.style.setProperty('--f', (done / total).toFixed(3));
      }
      eteindre();
    } catch (e) {
      if (!isAbort(e)) throw e;
    }
  }

  async function eteindre() {
    const sig = begin(3);
    awake();
    const watch = flipWatcher(sig);
    const doneBtn = h('button', { type: 'button', class: 'btn btn-ghost btn-block' }, 'C’est fait');
    const hint = h('p', { class: 'soir-flip-hint', hidden: true }, 'La suite démarre toute seule dès qu’il est retourné.');
    screen(3, { skip: basculer },
      h('div', { class: 'soir-main' },
        sky(3).el,
        h('p', { class: 'soir-count' }, 'Palier 3 sur 4'),
        h('h1', {}, 'Retourne ton téléphone'),
        h('p', { class: 'soir-lead' }, fr('Écran contre la table ou le lit, et laisse-le allumé. La suite se passe à l’oreille, les yeux fermés.')),
        h('div', { class: 'flip', 'aria-hidden': 'true' }, h('i')),
        hint),
      h('div', { class: 'soir-actions' }, doneBtn));
    // Sans capteur d'orientation (ordinateur, accès refusé), c'est le bouton qui lance la suite.
    watch.seen.then(ok => {
      hint.hidden = !ok;
      doneBtn.classList.toggle('btn-sunset', !ok);
      doneBtn.classList.toggle('btn-ghost', ok);
    });
    sound()?.autoWaves(4, 8);
    speak('Maintenant, retourne ton téléphone, l’écran contre la table ou contre le lit. Laisse-le allumé : la suite se passe à l’oreille, les yeux fermés.', sig)
      .catch(() => {});
    try {
      const how = await until(sig, done => {
        watch.on(s => { if (s === 'down') done('flip'); });
        doneBtn.onclick = () => done('tap');
      });
      land(how === 'flip');
      if (store.settings.soirSon) chime();
      const black = blackout();
      await relax(sig, black, how === 'flip' ? watch : null);
      basculer();
    } catch (e) {
      if (!isAbort(e)) throw e;
    }
  }

  function land(flipped) {
    landedNow = true;
    const t = tonight();
    store.saveSoir({ night, at: Date.now(), heure: t.heure, apres: t.apres, ex: exId, flipped, done: false });
  }

  // Écran noir : seule une phrase très sombre rappelle la consigne, puis s'efface.
  function blackout() {
    const text = h('p', { class: 'blackout-text' });
    const stop = h('button', {
      type: 'button', class: 'btn btn-ghost blackout-stop', hidden: true,
      onclick: e => { e.stopPropagation(); ctrl?.abort(); stopSound(); end(); },
    }, 'Arrêter');
    let hideStop = 0;
    let fade = 0;
    const el = h('div', {
      class: 'blackout',
      onclick: () => {
        stop.hidden = false;
        clearTimeout(hideStop);
        hideStop = setTimeout(() => { if (!el.classList.contains('lifted')) stop.hidden = true; }, 5000);
      },
    }, text, stop);
    root.append(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
    theme.color('#000000');
    return {
      el,
      caption(s) {
        text.textContent = s;
        text.classList.remove('fade');
        clearTimeout(fade);
        fade = setTimeout(() => text.classList.add('fade'), 7000);
      },
      lifted(on) {
        el.classList.toggle('lifted', on);
        stop.hidden = !on;
        if (on) {
          clearTimeout(fade);
          text.textContent = 'Repose ton téléphone pour continuer.';
          text.classList.remove('fade');
        }
      },
    };
  }

  // Relaxation guidée. Si le téléphone est repris en main, la voix s'arrête et attend qu'on le repose.
  async function relax(sig, black, gate) {
    const script = relaxScript({ voice: voiceOn(), waves: !!amb });
    for (let i = 0; i < script.length;) {
      if (gate?.state === 'up') await liftPause(sig, black, gate);
      const seg = new AbortController();
      const stopSeg = () => seg.abort();
      sig.addEventListener('abort', stopSeg, { once: true });
      const unsub = gate?.on(s => { if (s === 'up') seg.abort(); });
      const [text, hold] = script[i];
      try {
        black.caption(text);
        amb?.volume(0.55);
        await speak(text, seg.signal);
        amb?.volume(1);
        await wait(hold, seg.signal);
        i++;
      } catch (e) {
        if (sig.aborted || !isAbort(e)) throw e;
        // Téléphone repris : on reprendra ce passage une fois reposé.
      } finally {
        unsub?.();
        sig.removeEventListener('abort', stopSeg);
      }
    }
  }

  async function liftPause(sig, black, gate) {
    black.lifted(true);
    amb?.volume(0.35);
    if (canSpeak) speechSynthesis.cancel();
    await until(sig, done => {
      const off = gate.on(s => { if (s === 'down') { off(); done(); } });
    });
    black.lifted(false);
    amb?.volume(1);
  }

  async function basculer() {
    const sig = begin(4);
    awake();
    if (!landedNow) land(false);
    const t = tonight();
    end({ keepBlack: true, speaking: true });
    try {
      await speak(`Voilà, tu as atterri. Ce que tu avais décidé : ${lower(t.apres)}. C’est le moment. Laisse le téléphone là où il est. Bonne nuit.`, sig);
      amb?.stop(8);
      amb = null;
      if (store.settings.soirSon) chime({ base: 220, vol: 0.08 });
      store.updateSoir(night, { done: true, end: Date.now() });
      await wait(2500, sig);
    } catch (e) {
      if (!isAbort(e)) throw e;
      return;
    }
    step = 0;
    root.querySelector('.blackout')?.classList.remove('on');
    theme.color(NIGHT);
    playbackSession(false);
    release(); // le téléphone peut se mettre en veille normalement
  }

  // « Bonne nuit ». Pendant la dernière phrase, l'écran noir reste par-dessus.
  function end({ keepBlack = false, speaking = false } = {}) {
    if (!speaking) {
      step = 0;
      ctrl?.abort();
      release();
      playbackSession(false);
      theme.color(NIGHT);
    }
    const t = tonight();
    const n = soirStreak();
    const el = h('div', { class: 'soir-step soir-end' },
      h('div', { class: 'soir-main' },
        sky(4).el,
        h('h1', {}, 'Bonne nuit'),
        h('p', { class: 'soir-lead' }, fr(`Ce que tu avais décidé : ${quote(t.apres)}. C’est le moment.`)),
        n > 1 && h('p', { class: 'soir-streak' }, icon('moon', 18), `${n} soirs d’affilée`)),
      h('div', { class: 'soir-actions' }, h('a', { class: 'link-btn soir-home', href: '#/' }, 'Accueil')));
    const black = root.querySelector('.blackout');
    root.replaceChildren(el, ...(keepBlack && black ? [black] : []));
    window.scrollTo(0, 0);
  }

  function paused(n) {
    step = 0;
    release();
    const resume = [decrocher, ralentir, eteindre][n - 1];
    const next = [ralentir, eteindre, basculer][n - 1];
    screen(n, { quit: false },
      h('div', { class: 'soir-main' },
        h('p', { class: 'soir-count' }, `Palier ${n} sur 4`),
        h('h1', {}, 'Atterrissage en pause'),
        h('p', { class: 'soir-lead' }, 'Tu peux reprendre où tu en étais, passer au palier suivant, ou t’arrêter là.')),
      h('div', { class: 'soir-actions' },
        h('button', { type: 'button', class: 'btn btn-sunset btn-block btn-lg', onclick: () => { unlockAudio(); playbackSession(true); awake(); resume(); } },
          icon('play', 20), `Reprendre : ${STEPS[n - 1].toLowerCase()}`),
        h('button', { type: 'button', class: 'btn btn-ghost btn-block', onclick: () => { unlockAudio(); playbackSession(true); awake(); next(); } },
          `Passer à : ${STEPS[n].toLowerCase()}`),
        h('a', { class: 'btn btn-ghost btn-block', href: '#/' }, 'Arrêter pour ce soir')));
  }
}
