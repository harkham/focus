// Sons de réponse (Web Audio), vibrations, voix des lettres du N-back, et sons de la respiration (mode Relaxation).
import { store } from './store.js';

const hasWindow = typeof window !== 'undefined';
let ctx = null;

export function audioCtx() {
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

// ---------- Relaxation : vagues et carillon de la respiration ----------
// Ces sons suivent le réglage de la relaxation, pas les « sons de réponse ».

const AMBIENCE_VOL = 0.7;

// Garde la valeur atteinte par un paramètre avant de programmer une nouvelle rampe.
export function hold(param, t) {
  if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(t);
  else { param.cancelScheduledValues(t); param.setValueAtTime(param.value, t); }
}

// Générateurs de bruit, échantillon par échantillon : blanc, rose (filtre de Paul Kellet), brun.
const NOISE = {
  white: () => () => Math.random() * 2 - 1,
  pink: () => {
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    return () => {
      const w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856;
      b4 = 0.55 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.016898;
      const v = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
      return v;
    };
  },
  brown: () => {
    let b = 0;
    return () => {
      b = (b + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      return b * 3.5;
    };
  },
};

// Bruit en boucle, fondu sur lui-même pour que la boucle ne s'entende pas.
export function noiseLoop(c, seconds, kind = 'pink') {
  const len = Math.round(c.sampleRate * seconds);
  const fade = Math.round(c.sampleRate * 0.5);
  const buf = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    const tail = new Float32Array(fade);
    const next = NOISE[kind]();
    for (let i = 0; i < len + fade; i++) {
      const v = next();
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
  src.buffer = noiseLoop(c, 7);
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
  let stopped = false;

  return {
    // La vague monte pendant l'inspiration, reste haute pendant la pause, se retire à l'expiration.
    wave(inS, outS, holdS = 0) {
      if (stopped) return;
      const t = c.currentTime;
      hold(swell.gain, t);
      hold(lp.frequency, t);
      swell.gain.linearRampToValueAtTime(1, t + inS);
      swell.gain.linearRampToValueAtTime(holdS ? 0.8 : 1, t + inS + holdS);
      swell.gain.linearRampToValueAtTime(0.2, t + inS + holdS + outS);
      lp.frequency.linearRampToValueAtTime(1100, t + inS);
      lp.frequency.linearRampToValueAtTime(holdS ? 900 : 1100, t + inS + holdS);
      lp.frequency.linearRampToValueAtTime(320, t + inS + holdS + outS);
    },
    stop(fade = 2) {
      if (stopped) return;
      stopped = true;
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

// Repère du souffle : une note de carillon très douce, haute pour inspirer ('in'), plus grave pour
// expirer ('out'), et une note intermédiaire, encore plus discrète, pour retenir son souffle ('hold').
export function breathCue(phase) {
  const c = audioCtx();
  if (!c) return;
  const t = c.currentTime + 0.02;
  const base = { in: 523.25, hold: 440, out: 392 }[phase]; // do, la, sol : la mélodie descend
  const vol = phase === 'hold' ? 0.028 : 0.045;
  for (const [ratio, amp, decay] of [[1, 1, 3.6], [2, 0.16, 2.2], [2.76, 0.07, 1.2]]) {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.frequency.value = base * ratio;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.linearRampToValueAtTime(vol * amp, t + 0.06); // attaque fondue : pas de « clic »
    gain.gain.exponentialRampToValueAtTime(0.0001, t + decay);
    osc.connect(gain).connect(c.destination);
    osc.start(t);
    osc.stop(t + decay + 0.05);
  }
}

// Sur iPhone, le son de la relaxation doit passer même quand le téléphone est en mode silencieux.
export function playbackSession(on) {
  try {
    if (hasWindow && navigator.audioSession) navigator.audioSession.type = on ? 'playback' : 'auto';
  } catch {
    // Non pris en charge : rien à faire.
  }
}
