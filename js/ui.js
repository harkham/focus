// Aides DOM, temporisations annulables et petits composants partagés.
import { sfx } from './audio.js';
import { icon } from './icons.js';

const PROPS = new Set(['checked', 'disabled', 'value', 'hidden']);

export function h(tag, props, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (PROPS.has(k)) el[k] = v;
    else if (v == null || v === false) continue;
    else if (k === 'class') el.className = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  append(el, children);
  return el;
}

function append(el, children) {
  for (const c of children) {
    if (c == null || c === false) continue;
    if (Array.isArray(c)) append(el, c);
    else el.append(c instanceof Node ? c : String(c));
  }
}

export const abortError = () => new DOMException('Interrompu', 'AbortError');
export const isAbort = e => e?.name === 'AbortError';

// Promesse qui rejette avec AbortError dès que le signal est déclenché.
export function until(signal, executor) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(abortError());
    const onAbort = () => reject(abortError());
    signal.addEventListener('abort', onAbort, { once: true });
    executor(value => {
      signal.removeEventListener('abort', onAbort);
      resolve(value);
    });
  });
}

export function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(abortError());
    const id = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    function onAbort() {
      clearTimeout(id);
      reject(abortError());
    }
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

// Attente jusqu'à un instant absolu (performance.now) : évite la dérive des timers.
export const waitUntil = (t, signal) => wait(Math.max(0, t - performance.now()), signal);

const flashTimers = new WeakMap();
export function flash(el, cls, ms = 320) {
  clearTimeout(flashTimers.get(el));
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  flashTimers.set(el, setTimeout(() => el.classList.remove(cls), ms));
}

export async function countdown(container, signal) {
  const num = h('span');
  const overlay = h('div', { class: 'countdown' }, num);
  container.append(overlay);
  try {
    for (const n of [3, 2, 1]) {
      num.textContent = n;
      num.classList.remove('pop');
      void num.offsetWidth;
      num.classList.add('pop');
      sfx.tick();
      await wait(700, signal);
    }
  } finally {
    overlay.remove();
  }
}

// Pavé numérique tactile. `left` : touche optionnelle en bas à gauche.
export function keypad(onKey, left = null) {
  const key = (k, label, cls, aria) =>
    h('button', { type: 'button', class: cls, 'data-key': k, 'aria-label': aria }, label);
  const pad = h('div', { class: 'keypad' },
    ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => key(d, d)),
    left ? key(left.key, left.label, 'fn') : h('span'),
    key('0', '0'),
    key('back', icon('backspace', 26), 'fn', 'Effacer'),
  );
  pad.addEventListener('pointerdown', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    e.preventDefault();
    flash(btn, 'pressed', 140);
    onKey(btn.dataset.key);
  });
  return pad;
}

export function keyFromEvent(e) {
  if (/^[0-9]$/.test(e.key)) return e.key;
  if (e.key === 'Backspace') return 'back';
  if (e.key === 'Enter') return 'enter';
  return null;
}

export async function keepAwake(signal) {
  if (!('wakeLock' in navigator)) return;
  try {
    const lock = await navigator.wakeLock.request('screen');
    if (signal.aborted) lock.release();
    else signal.addEventListener('abort', () => lock.release().catch(() => {}), { once: true });
  } catch {
    // Refusé ou non supporté : l'écran pourra se mettre en veille, rien de grave.
  }
}

export function segmented(choices, value, onChange) {
  return h('div', { class: 'seg', role: 'group' },
    choices.map(c => h('button', {
      type: 'button',
      'aria-pressed': String(c.value === value),
      onclick: () => onChange(c.value),
    }, c.label)),
  );
}

// Cible de concentration : un anneau gradué par exercice (de l'extérieur vers le centre),
// rempli selon l'avancement f entre 0 et 1. `core` : contenu du disque central.
// `celebrate` : les anneaux se remplissent l'un après l'autre, puis le centre apparaît.
export function focusTarget(rings, core, { breathe = false, celebrate = false } = {}) {
  const stagger = celebrate ? 480 : 140;
  // Les anneaux se partagent l'espace entre le bord (r = 104) et le disque central :
  // plus il y a d'exercices, plus ils sont fins et rapprochés.
  const gap = rings.length > 1 ? Math.min(23, 50 / (rings.length - 1)) : 0;
  const width = Math.min(13, gap ? gap * 0.6 : 13);
  const svg = rings.map(({ id, f }, i) => {
    const r = 104 - i * gap;
    const ticks = Math.round(r * 0.6); // graduations à espacement égal sur chaque anneau
    const fill = f > 0
      ? `<circle class="ring-fill" cx="120" cy="120" r="${r}" pathLength="100" stroke-dasharray="${(f * 100).toFixed(1)} 100" transform="rotate(-90 120 120)" style="stroke-width:${width};animation-delay:${i * stagger}ms"/>`
      : '';
    return `<g class="t-${id}"><circle class="ring-track" cx="120" cy="120" r="${r}" pathLength="${ticks}" stroke-dasharray="0.22 0.78" style="stroke-width:${width}"/>${fill}</g>`;
  }).join('');
  const t = document.createElement('template');
  t.innerHTML = `<svg viewBox="0 0 240 240" aria-hidden="true">${svg}</svg>`;
  return h('div', { class: `target${celebrate ? ' celebrate' : ''}` }, t.content.firstChild,
    h('span', { class: `target-core${breathe ? ' breathe' : ''}`, style: celebrate ? `animation-delay:${rings.length * stagger + 500}ms` : null }, core));
}

export const field = (label, control) =>
  h('div', { class: 'field' }, h('div', { class: 'field-label' }, label), control);

const fmtLong = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
const fmtShort = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
const fmtTime = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit' });
export const formatLong = d => fmtLong.format(d);
export const formatShort = d => fmtShort.format(d);
export const formatTime = d => fmtTime.format(d);

export function formatDuration(ms) {
  const min = Math.round(ms / 60000);
  if (min < 60) return `${min} min`;
  return `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}`;
}

export const plural = (n, word, many = word + 's') => `${n} ${n > 1 ? many : word}`;

// Espaces fines insécables de la typographie française (évite un « : » ou un « ? » seul en début de ligne).
export const fr = s => s.replace(/ ([?!:;»%])/g, '\u202f$1').replace(/« /g, '«\u202f');
