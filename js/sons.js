// Sons d'ambiance, à mélanger librement (pour se détendre, se concentrer ou s'endormir).
// Pluie, vagues, vent, feu, ruisseau et nuit d'été sont de vrais enregistrements (dossier sons/,
// préparés par tools/make_sounds.mjs) ; les bruits blanc, rose et brun sont calculés sur place.
// Tout joue en boucle sur l'horloge audio, arrêt automatique compris : rien ne dépend des
// minuteries de la page, que le téléphone ralentit quand l'écran s'éteint.
import { audioCtx, hold, noiseLoop } from './audio.js';

export const SOUNDS = [
  { id: 'pluie', label: 'Pluie', hint: 'Une averse régulière', icon: 'pluie', file: 'sons/pluie.m4a' },
  { id: 'vagues', label: 'Vagues', hint: 'Le ressac sur la plage', icon: 'vagues', file: 'sons/vagues.m4a' },
  { id: 'vent', label: 'Vent', hint: 'Il souffle dans les arbres', icon: 'vent', file: 'sons/vent.m4a' },
  { id: 'feu', label: 'Feu de bois', hint: 'Le bois qui crépite', icon: 'flame', file: 'sons/feu.m4a' },
  { id: 'ruisseau', label: 'Ruisseau', hint: 'L’eau qui court', icon: 'ruisseau', file: 'sons/ruisseau.m4a' },
  { id: 'nuit', label: 'Nuit d’été', hint: 'Les grillons au loin', icon: 'moon', file: 'sons/nuit.m4a' },
  { id: 'blanc', label: 'Bruit blanc', hint: 'Un souffle clair, qui masque tout', icon: 'bruit', noise: 'white', gain: 0.09 },
  { id: 'rose', label: 'Bruit rose', hint: 'Plus doux, plus rond', icon: 'bruit', noise: 'pink', gain: 0.26 },
  { id: 'brun', label: 'Bruit brun', hint: 'Grave et enveloppant', icon: 'bruit', noise: 'brown', gain: 0.45 },
];
const BY_ID = Object.fromEntries(SOUNDS.map(s => [s.id, s]));

// Auteurs des enregistrements (réunis et mis en boucle par le projet Blanket).
export const CREDITS = 'Pluie : alex36917 (CC BY). Vagues : Luftrum (CC BY). Vent : felix.blume (CC0). Feu : ezwa (domaine public). Ruisseau : gluckose (CC0). Nuit d’été : Lisa Redfern (domaine public). Sons tirés de freesound.org et soundbible.com, réunis par le projet Blanket.';

const REC_GAIN = 1.8; // les enregistrements sont gravés bas : on les remonte au niveau des bruits
const PAD = 0.25; // marge recopiée avant et après la boucle dans chaque fichier (tools/make_sounds.mjs)

export const TIMERS = [15, 30, 60, 0]; // minutes avant l'arrêt automatique (0 : sans fin)
const MASTER = 0.9;
const FADE_OUT = 30; // l'arrêt automatique baisse le son sur les 30 dernières secondes

// Le curseur (0 à 1) agit comme un bouton de volume : au carré, pour que le bas de la course reste fin.
export const levelGain = v => Math.min(1, Math.max(0, v)) ** 2;

// Mélange enregistré → volumes valides, sons inconnus écartés.
export function cleanMix(mix) {
  const out = {};
  for (const { id } of SOUNDS) {
    const v = Number(mix?.[id]);
    if (v > 0) out[id] = Math.min(1, v);
  }
  return out;
}

// Un seul exemplaire de chaque son en mémoire, chargé à la première écoute.
const buffers = new Map();
function load(c, sound) {
  if (!buffers.has(sound.id)) {
    const p = sound.noise
      ? Promise.resolve(noiseLoop(c, sound.noise === 'white' ? 5 : 8, sound.noise))
      : fetch(sound.file)
        .then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`${sound.file} : ${r.status}`))))
        .then(data => new Promise((resolve, reject) => c.decodeAudioData(data, resolve, reject)));
    p.catch(() => buffers.delete(sound.id)); // on réessaiera à la prochaine écoute
    buffers.set(sound.id, p);
  }
  return buffers.get(sound.id);
}

// Sortie commune. Quand c'est possible, le son passe par un lecteur audio : le téléphone le traite
// alors comme de la musique, qui continue écran verrouillé. Sinon, sortie directe.
let bus = null;
let player = null;
function output(c) {
  if (bus) return bus;
  bus = c.createDynamicsCompressor(); // garde-fou : plusieurs sons à fond ne saturent pas
  bus.threshold.value = -12;
  bus.ratio.value = 8;
  try {
    const dest = c.createMediaStreamDestination();
    const el = new Audio();
    el.srcObject = dest.stream;
    bus.connect(dest);
    player = el;
  } catch {
    direct(c);
  }
  return bus;
}
function direct(c) {
  player = null;
  try { bus.disconnect(); } catch { /* rien de branché */ }
  bus.connect(c.destination);
}

function mediaSession(on, stop) {
  const ms = typeof navigator !== 'undefined' && navigator.mediaSession;
  if (!ms) return;
  try {
    ms.metadata = on && typeof MediaMetadata !== 'undefined' ? new MediaMetadata({ title: 'Sons d’ambiance', artist: 'Focus' }) : null;
    ms.playbackState = on ? 'playing' : 'none';
    for (const action of ['pause', 'stop']) ms.setActionHandler(action, on ? stop : null);
  } catch {
    // Commandes de l'écran verrouillé indisponibles : sans importance.
  }
}

let mix = {}; // volume demandé pour chaque son (0 à 1)
let live = null; // ce qui joue : { c, master, voices: Map(id → { gain, src }) }
let endsAt = 0; // heure de l'arrêt automatique (0 : sans fin)
let endTimer = 0;
const listeners = new Set();
const changed = () => listeners.forEach(f => f());

function stopVoice(session, id, fade) {
  const v = session.voices.get(id);
  if (!v) return;
  session.voices.delete(id);
  const t = session.c.currentTime;
  hold(v.gain.gain, t);
  v.gain.gain.linearRampToValueAtTime(0.0001, t + fade);
  v.src?.stop(t + fade + 0.05);
  setTimeout(() => v.gain.disconnect(), (fade + 0.3) * 1000);
}

// Règle une voie sur le volume demandé ; la crée (et charge le son) si elle ne joue pas encore.
function setVoice(id, fade = 0.25) {
  const session = live;
  const sound = BY_ID[id];
  const level = levelGain(mix[id] ?? 0) * (sound.gain ?? REC_GAIN);
  if (!level) return stopVoice(session, id, fade);
  const { c, master, voices } = session;
  let v = voices.get(id);
  if (!v) {
    v = { gain: c.createGain(), src: null };
    v.gain.gain.value = 0.0001;
    v.gain.connect(master);
    voices.set(id, v);
    const voice = v;
    load(c, sound).then(buf => {
      if (voices.get(id) !== voice) return; // coupée pendant le chargement
      const src = c.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      if (sound.file) {
        src.loopStart = PAD;
        src.loopEnd = buf.duration - PAD;
      }
      // Départ à un endroit au hasard : on ne réentend pas chaque soir le même début.
      src.connect(voice.gain);
      src.start(0, PAD + Math.random() * (buf.duration - 2 * PAD));
      voice.src = src;
    }, () => { if (voices.get(id) === voice) stopVoice(session, id, 0); });
  }
  const t = c.currentTime;
  hold(v.gain.gain, t);
  v.gain.gain.linearRampToValueAtTime(level, t + fade);
}

// Programme (ou annule) l'arrêt automatique sur l'horloge audio.
function schedule(minutes) {
  clearTimeout(endTimer);
  endsAt = 0;
  if (!live) return;
  const { c, master } = live;
  const t = c.currentTime;
  hold(master.gain, t);
  master.gain.linearRampToValueAtTime(MASTER, t + 1.5);
  if (!minutes) return;
  const end = t + minutes * 60;
  master.gain.setValueAtTime(MASTER, Math.max(t + 1.5, end - FADE_OUT));
  master.gain.linearRampToValueAtTime(0.0001, end);
  endsAt = Date.now() + minutes * 60000;
  endTimer = setTimeout(() => mixer.sync(), minutes * 60000 + 500);
}

export const mixer = {
  get playing() { return !!live; },
  get endsAt() { return endsAt; },
  level: id => mix[id] ?? 0,
  // Prévenu à chaque changement d'état (lecture, arrêt, minuterie).
  subscribe(f) { listeners.add(f); return () => listeners.delete(f); },

  // À appeler pendant un geste (tap) : le navigateur refuse sinon de lancer le son.
  play(levels, minutes = 0) {
    const c = audioCtx();
    if (!c) return false;
    if (c.state !== 'running') c.resume().catch(() => {});
    mix = cleanMix(levels);
    if (!live) {
      const out = output(c);
      const master = c.createGain();
      master.gain.value = 0.0001;
      master.connect(out);
      live = { c, master, voices: new Map() };
      // Lecteur refusé ou indisponible : on repasse en sortie directe plutôt que de rester muet.
      player?.play().catch(() => { if (player) direct(c); });
      mediaSession(true, () => mixer.stop());
    }
    for (const { id } of SOUNDS) setVoice(id, 1.5);
    schedule(minutes);
    changed();
    return true;
  },

  setLevel(id, v) {
    if (v > 0) mix[id] = Math.min(1, v); else delete mix[id];
    if (live) setVoice(id);
  },

  setTimer(minutes) {
    if (!live) return;
    schedule(minutes);
    changed();
  },

  stop(fade = 1.5) {
    if (!live) return;
    const session = live;
    live = null;
    clearTimeout(endTimer);
    endsAt = 0;
    const t = session.c.currentTime;
    hold(session.master.gain, t);
    session.master.gain.linearRampToValueAtTime(0.0001, t + fade);
    for (const id of [...session.voices.keys()]) stopVoice(session, id, fade);
    setTimeout(() => {
      session.master.disconnect();
      if (!live) player?.pause();
    }, (fade + 0.4) * 1000);
    mediaSession(false);
    changed();
  },

  // Remet l'état d'accord avec la réalité : minuterie écoulée, ou son coupé par le téléphone.
  sync() {
    if (!live) return;
    if (endsAt && Date.now() >= endsAt) return this.stop(0.1);
    if (typeof document !== 'undefined' && !document.hidden && live.c.state !== 'running') {
      live.c.resume().catch(() => {});
    }
  },
};
