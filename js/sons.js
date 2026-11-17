// Sons d'ambiance, à mélanger librement (pour se détendre, se concentrer ou s'endormir).
// Presque tous sont de vrais enregistrements (dossier sons/, préparés par tools/make_sounds.mjs) ;
// les bruits blanc, rose et brun sont calculés sur place.
// Tout joue en boucle sur l'horloge audio, arrêt automatique compris : rien ne dépend des
// minuteries de la page, que le téléphone ralentit quand l'écran s'éteint.
import { audioCtx, hold, noiseLoop } from './audio.js';

const rec = (id, label, hint, icon, color) => ({ id, label, hint, icon, color, file: `sons/${id}.m4a` });
const calc = (id, label, hint, color, noise, gain) => ({ id, label, hint, icon: 'bruit', color, noise, gain });

export const GROUPS = [
  { title: 'Pluie', sounds: [
    rec('pluie', 'Pluie', 'Une averse régulière', 'pluie', '#6fb6ff'),
    rec('vitre', 'Pluie sur la vitre', 'Bien à l’abri', 'vitre', '#8fa8ff'),
    rec('toit', 'Pluie sur le toit', 'Douce, sur les tuiles', 'toit', '#74d0ff'),
    rec('tente', 'Pluie sur la tente', 'Au chaud dans le duvet', 'tente', '#b79cff'),
    rec('pluieforet', 'Pluie en forêt', 'Les gouttes sur les feuilles', 'arbre', '#5fd39a'),
    rec('tonnerre', 'Tonnerre', 'L’orage gronde au loin', 'eclair', '#ffd166'),
  ] },
  { title: 'Eau', sounds: [
    rec('vagues', 'Vagues', 'Le ressac sur la plage', 'vagues', '#3fd9c6'),
    rec('mer', 'Bord de mer', 'Vagues douces, oiseaux, mouettes', 'oiseau', '#9ad8ff'),
    rec('ruisseau', 'Ruisseau', 'L’eau qui court', 'ruisseau', '#7de38f'),
    rec('riviere', 'Rivière', 'Elle gargouille en forêt', 'riviere', '#45e3c4'),
    rec('cascade', 'Cascade', 'Une chute d’eau continue', 'cascade', '#5ecbff'),
    rec('grenouilles', 'Grenouilles', 'Le chœur de l’étang', 'grenouille', '#8ee05a'),
    rec('sousleau', 'Sous l’eau', 'Le monde du silence', 'bulles', '#4aa8ff'),
    rec('grotte', 'Grotte marine', 'La mer qui roule dans la roche', 'grotte', '#7fb2c9'),
  ] },
  { title: 'Nature', sounds: [
    rec('vent', 'Vent', 'Un vrai vent, ample et lent', 'vent', '#c9b8ff'),
    rec('feuillage', 'Feuillage', 'Les feuilles qui bruissent', 'feuille', '#a6da2e'),
    rec('feu', 'Feu de bois', 'La cheminée qui crépite', 'flame', '#ff7a45'),
    rec('oiseaux', 'Oiseaux', 'Quelques chants au jardin', 'oiseau', '#ffb25e'),
    rec('foret', 'Forêt', 'Le chœur des oiseaux à l’aube', 'arbre', '#6ee79a'),
    rec('nuit', 'Nuit d’été', 'Les grillons dans le noir', 'moon', '#9b7cff'),
    rec('cigales', 'Cigales', 'L’été, en plein soleil', 'sun', '#ffd23f'),
    rec('jungle', 'Jungle la nuit', 'Insectes et grenouilles d’Amazonie', 'palmier', '#3fcf8e'),
    rec('blizzard', 'Tempête de neige', 'Le vent d’hiver qui hurle', 'flocon', '#cfe8ff'),
  ] },
  { title: 'Cocon', sounds: [
    rec('chat', 'Chat', 'Il ronronne contre toi', 'chat', '#ffab6e'),
    rec('carillons', 'Carillons', 'Ils tintent dans le vent', 'cloche', '#f5d0ff'),
    rec('vinyle', 'Vinyle', 'Le disque qui craque', 'disque', '#e85d8f'),
    rec('cafe', 'Café', 'Le brouhaha d’une salle', 'tasse', '#d49a6a'),
    rec('train', 'Train', 'Le roulis du wagon', 'train', '#ff9470'),
    rec('avion', 'Avion', 'Le souffle de la cabine', 'avion', '#a9b8d6'),
    rec('bateau', 'Bateau', 'Dans la cabine d’un voilier', 'bateau', '#45c8e3'),
    rec('village', 'Village la nuit', 'Calme, quelques bruits lointains', 'home', '#74bcff'),
    rec('horloge', 'Horloge', 'Son tic-tac régulier', 'horloge', '#e8c48a'),
    rec('bibliotheque', 'Bibliothèque', 'Le calme feutré des pages', 'livre', '#c9a27a'),
  ] },
  { title: 'Bruits', sounds: [
    calc('blanc', 'Bruit blanc', 'Un souffle clair, qui masque tout', '#fbeadb', 'white', 0.09),
    calc('rose', 'Bruit rose', 'Plus doux, plus rond', '#ff86ba', 'pink', 0.26),
    calc('brun', 'Bruit brun', 'Grave et enveloppant', '#d49a6a', 'brown', 0.45),
  ] },
];
export const SOUNDS = GROUPS.flatMap(g => g.sounds);
const BY_ID = Object.fromEntries(SOUNDS.map(s => [s.id, s]));
export const FILES = SOUNDS.filter(s => s.file).map(s => s.file);
export const FILES_MO = 67; // poids de tous les enregistrements (vérifié par les tests)

// Auteurs des enregistrements, tous publiés sur freesound.org sauf mention contraire.
export const CREDITS = 'Enregistrements de freesound.org : alex36917 (pluie, CC BY), Luftrum (vagues, CC BY), tim.kahn (pluie en forêt, CC BY), LG (avion, CC BY), unfa, richwise, pulswelle, jackmichaelking, gluckose, nicoproson, datapopstar2, UnderlinedDesigns, visionear, kvgarlic, squashy555, Defelozedd94, AstronautDown, Littleboot, WhiteNoiseSleeper, myLoop, JarredGibb, Kinoton, musicbrain, simous00, kyles, DBlover, photogtony, Andy_Gardner et morosopher (CC0). Tonnerre, feuillage, train et village : projet Moodist (licences Pixabay et CC0).';

const REC_GAIN = 1.8; // les enregistrements sont gravés bas (−28 LUFS) : on les remonte au niveau des bruits
export const SOUNDS_CACHE = 'ambiance-sons-2'; // même cache que le service worker (sw.js)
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

// ---------- Mélanges enregistrés ----------
// Des combinaisons de sons nommées, à rappeler d'un toucher : { id, name, mix }.

export const MAX_PRESETS = 12;
export const PRESET_NAME_MAX = 32;

// Deux mélanges sont les mêmes s'ils ont les mêmes sons, à des volumes presque égaux.
export function sameMix(a, b) {
  const x = cleanMix(a), y = cleanMix(b);
  const ids = Object.keys(x);
  return ids.length === Object.keys(y).length && ids.every(id => Math.abs(x[id] - (y[id] ?? 0)) < 0.02);
}

// Nom proposé pour un mélange : ses sons, du plus fort au plus doux (« Pluie, Feu de bois et Chat »).
export function mixName(mix) {
  const ids = Object.entries(cleanMix(mix)).sort((a, b) => b[1] - a[1]).map(([id]) => BY_ID[id].label);
  if (ids.length > 3) return `${ids.slice(0, 2).join(', ')} et ${ids.length - 2} autres`;
  return ids.length > 1 ? `${ids.slice(0, -1).join(', ')} et ${ids.at(-1)}` : ids[0] ?? '';
}

// Mélanges enregistrés → liste valide : nom non vide, au moins un son connu, pas plus de MAX_PRESETS.
export function cleanPresets(list) {
  if (!Array.isArray(list)) return [];
  return list.flatMap(p => {
    const mix = cleanMix(p?.mix);
    const name = String(p?.name ?? '').trim().slice(0, PRESET_NAME_MAX) || mixName(mix);
    return Object.keys(mix).length && p?.id ? [{ id: String(p.id), name, mix }] : [];
  }).slice(0, MAX_PRESETS);
}

// Enregistre `mix` sous `name`. Un mélange du même nom est remplacé (pour le mettre à jour).
export function addPreset(list, name, mix, id) {
  const clean = cleanMix(mix);
  name = name.trim().slice(0, PRESET_NAME_MAX) || mixName(clean);
  const same = list.find(p => p.name.toLocaleLowerCase('fr') === name.toLocaleLowerCase('fr'));
  if (same) return list.map(p => (p === same ? { ...p, name, mix: clean } : p));
  if (list.length >= MAX_PRESETS) return list;
  return [...list, { id, name, mix: clean }];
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
  setTimeout(() => {
    v.gain.disconnect();
    // Un son qui ne joue plus quitte la mémoire : un enregistrement décodé pèse plusieurs dizaines de Mo.
    if (!live?.voices.has(id)) buffers.delete(id);
  }, (fade + 0.3) * 1000);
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

  setLevel(id, v, fade) {
    if (v > 0) mix[id] = Math.min(1, v); else delete mix[id];
    if (live) setVoice(id, fade);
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

// ---------- Écoute hors connexion ----------
// Chaque enregistrement est gardé sur l'appareil à sa première écoute ; on peut aussi tout prendre d'un coup.

const absolute = file => new URL(file, location.href).href;

// Nombre d'enregistrements déjà gardés sur l'appareil (null si le navigateur ne sait pas faire).
export async function savedCount() {
  if (typeof caches === 'undefined') return null;
  const cache = await caches.open(SOUNDS_CACHE);
  const hits = await Promise.all(FILES.map(f => cache.match(absolute(f))));
  return hits.filter(Boolean).length;
}

// Télécharge ceux qui manquent, l'un après l'autre. `onProgress(faits, total)` à chaque fichier.
export async function saveAll(onProgress) {
  const cache = await caches.open(SOUNDS_CACHE);
  let done = 0;
  for (const f of FILES) {
    const url = absolute(f);
    if (!(await cache.match(url))) {
      const res = await fetch(url);
      if (res.status !== 200) throw new Error(`${f} : ${res.status}`);
      await cache.put(url, res);
    }
    onProgress?.(++done, FILES.length);
  }
}
