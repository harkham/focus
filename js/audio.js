// Sons de réponse (Web Audio), vibrations et voix (synthèse vocale).
import { store } from './store.js';

const hasWindow = typeof window !== 'undefined';
let ctx = null;

function audioCtx() {
  if (!ctx && hasWindow) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  return ctx;
}

export const canSpeak = hasWindow && 'speechSynthesis' in window;
let speechUnlocked = false;

// À appeler pendant un geste (tap) : iOS bloque le son et la voix sinon.
export function unlockAudio() {
  const c = audioCtx();
  if (c && c.state === 'suspended') c.resume().catch(() => {});
  if (canSpeak && !speechUnlocked) {
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    speechSynthesis.speak(u);
    speechUnlocked = true;
  }
}

export function tone(freq, { dur = 0.14, type = 'sine', vol = 0.12, delay = 0 } = {}) {
  if (!store.settings.sound) return;
  const c = audioCtx();
  if (!c) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function buzz(pattern) {
  if (store.settings.vibrate && hasWindow && navigator.vibrate) navigator.vibrate(pattern);
}

export const sfx = {
  good() { tone(660, { dur: 0.08 }); tone(990, { dur: 0.13, delay: 0.06 }); buzz(12); },
  bad() { tone(196, { dur: 0.22, type: 'triangle', vol: 0.16 }); buzz([30, 40, 30]); },
  tick() { tone(520, { dur: 0.06, vol: 0.06 }); },
  done() { [523, 659, 784].forEach((f, i) => tone(f, { dur: 0.18, delay: i * 0.11 })); },
  levelUp() { [523, 659, 784, 1047].forEach((f, i) => tone(f, { dur: 0.12, delay: i * 0.07, vol: 0.1 })); buzz([20, 40, 20]); },
  levelDown() { [523, 415, 330].forEach((f, i) => tone(f, { dur: 0.14, type: 'triangle', delay: i * 0.09, vol: 0.1 })); },
};

let voice = null;
function pickVoice() {
  const voices = speechSynthesis.getVoices();
  voice = voices.find(v => v.lang === 'fr-FR' && v.localService)
    || voices.find(v => v.lang?.toLowerCase().startsWith('fr'))
    || null;
}
if (canSpeak) {
  pickVoice();
  speechSynthesis.addEventListener('voiceschanged', pickVoice);
}

// La voix fait partie de l'exercice : elle ne dépend pas du réglage « sons ».
export function speak(text) {
  if (!canSpeak) return;
  if (speechSynthesis.speaking) speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'fr-FR';
  if (voice) u.voice = voice;
  u.rate = 1.05;
  speechSynthesis.speak(u);
}

// ---------- Atterrissage du soir : vagues, carillon, voix lente ----------
// Ces sons font partie du rituel : ils suivent le réglage de l'atterrissage, pas les « sons de réponse ».

const AMBIENCE_VOL = 0.7;

// Garde la valeur atteinte par un paramètre avant de programmer une nouvelle rampe.
function hold(param, t) {
  if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(t);
  else { param.cancelScheduledValues(t); param.setValueAtTime(param.value, t); }
}

// Bruit rose en boucle (filtre de Paul Kellet), fondu sur lui-même pour que la boucle ne s'entende pas.
function pinkNoise(c, seconds) {
  const len = Math.round(c.sampleRate * seconds);
  const fade = Math.round(c.sampleRate * 0.5);
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    const tail = new Float32Array(fade);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len + fade; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.016898;
      const v = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
      if (i < len) d[i] = v; else tail[i - len] = v;
    }
    for (let i = 0; i < fade; i++) {
      const k = i / fade;
      d[i] = d[i] * Math.sqrt(k) + tail[i] * Math.sqrt(1 - k);
    }
  }
  return buf;
}

// Vagues : elles montent pendant l'inspiration et se retirent pendant l'expiration.
// Renvoie null si le son n'est pas disponible.
export function ambience() {
  const c = audioCtx();
  if (!c) return null;
  if (c.state === 'suspended') c.resume().catch(() => {});
  const src = c.createBufferSource();
  src.buffer = pinkNoise(c, 7);
  src.loop = true;
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 340;
  lp.Q.value = 0.4;
  const swell = c.createGain();
  swell.gain.value = 0.25;
  const master = c.createGain();
  master.gain.value = 0.0001;
  src.connect(lp).connect(swell).connect(master).connect(c.destination);
  src.start();
  master.gain.exponentialRampToValueAtTime(AMBIENCE_VOL, c.currentTime + 3);
  let timer = 0;
  let stopped = false;

  function wave(inS, outS) {
    if (stopped) return;
    const t = c.currentTime;
    hold(swell.gain, t);
    hold(lp.frequency, t);
    swell.gain.linearRampToValueAtTime(1, t + inS);
    swell.gain.linearRampToValueAtTime(0.2, t + inS + outS);
    lp.frequency.linearRampToValueAtTime(1100, t + inS);
    lp.frequency.linearRampToValueAtTime(320, t + inS + outS);
  }

  return {
    wave,
    // Vagues régulières, sans les déclencher une à une (pendant la relaxation).
    autoWaves(inS = 4, outS = 8) {
      clearInterval(timer);
      wave(inS, outS);
      timer = setInterval(() => wave(inS, outS), (inS + outS) * 1000);
    },
    // Volume relatif (1 : normal), par exemple plus bas pendant que la voix parle.
    volume(v, seconds = 1.2) {
      if (stopped) return;
      const t = c.currentTime;
      hold(master.gain, t);
      master.gain.exponentialRampToValueAtTime(Math.max(0.0001, v * AMBIENCE_VOL), t + seconds);
    },
    stop(fade = 2) {
      if (stopped) return;
      stopped = true;
      clearInterval(timer);
      const t = c.currentTime;
      hold(master.gain, t);
      master.gain.exponentialRampToValueAtTime(0.0001, t + fade);
      src.stop(t + fade + 0.1);
    },
  };
}

// Carillon de bol chantant : quelques partiels non harmoniques qui s'éteignent lentement.
export function chime({ base = 294, vol = 0.1 } = {}) {
  const c = audioCtx();
  if (!c) return;
  const t = c.currentTime + 0.03;
  for (const [ratio, amp, decay] of [[1, 1, 6], [2.71, 0.42, 3.6], [5.18, 0.2, 2], [8.4, 0.08, 1.1]]) {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.frequency.value = base * ratio;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol * amp, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + decay + 0.05);
  }
}

// Sur iPhone, le son du rituel doit passer même quand le téléphone est en mode silencieux.
export function playbackSession(on) {
  try {
    if (hasWindow && navigator.audioSession) navigator.audioSession.type = on ? 'playback' : 'auto';
  } catch {
    // Non pris en charge : rien à faire.
  }
}

// Voix françaises, les plus naturelles d'abord (les voix « fantaisie » d'Apple en dernier).
const NOVELTY = /grand|eddy|\bflo\b|reed|rocko|sandy|shelley|bahh|bells|boing|bubbles|cellos|wobble|organ|trinoids|whisper|zarvox|jester|superstar|albert|news|junior|ralph|fred|kathy/i;
export function frenchVoices() {
  if (!canSpeak) return [];
  const score = v => (/^fr[-_]FR$/i.test(v.lang) ? 4 : 0)
    + (/premium|enhanced|amélioré|natural|neural|siri/i.test(v.name) ? 3 : 0)
    + (/google/i.test(v.name) ? 2 : 0)
    + (v.localService ? 1 : 0)
    - (NOVELTY.test(v.name) ? 10 : 0);
  return speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang)).sort((a, b) => score(b) - score(a));
}

let utterance = null; // gardé en mémoire : sinon Chrome peut l'oublier en route et ne jamais signaler la fin

// Parle lentement et attend la fin de la phrase. Rejette (AbortError) si le signal est déclenché.
export function say(text, { signal, voiceName = '', rate = 0.9 } = {}) {
  return new Promise((resolve, reject) => {
    const abort = () => new DOMException('Interrompu', 'AbortError');
    if (signal?.aborted) return reject(abort());
    if (!canSpeak) return resolve();
    if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
    const voices = frenchVoices();
    const v = voices.find(x => x.name === voiceName) || voices[0];
    const u = new SpeechSynthesisUtterance(text);
    u.lang = v?.lang || 'fr-FR';
    try { if (v) u.voice = v; } catch { /* voix refusée : celle par défaut pour la langue */ }
    u.rate = rate;
    u.pitch = 0.95;
    utterance = u;
    // Filet de sécurité : certains navigateurs oublient de signaler la fin de la phrase.
    const guard = setTimeout(done, 4000 + text.length * 120);
    function done() {
      clearTimeout(guard);
      signal?.removeEventListener('abort', onAbort);
      if (utterance === u) utterance = null;
      resolve();
    }
    function onAbort() {
      clearTimeout(guard);
      speechSynthesis.cancel();
      reject(abort());
    }
    u.onend = done;
    u.onerror = done;
    signal?.addEventListener('abort', onAbort, { once: true });
    speechSynthesis.speak(u);
  });
}
