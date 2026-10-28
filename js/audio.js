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
  speechSynthesis.onvoiceschanged = pickVoice;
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
