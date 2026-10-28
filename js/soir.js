// Atterrissage du soir : un rituel en quatre paliers pour quitter les écrans.
// Décrocher (un exercice court qui prend toute l'attention), ralentir (respiration, l'écran
// s'assombrit), éteindre (téléphone retourné, relaxation guidée à la voix), basculer (ce
// qu'on a décidé à l'avance de faire ensuite). Ce module regroupe la logique du rituel et
// les pièces d'interface partagées par l'accueil, la séance, les réglages et les progrès.
import { h, fr, field } from './ui.js';
import { icon } from './icons.js';
import { store, dayKey, parseDay } from './store.js';
import { EXERCISES } from './exercises/index.js';

export const STEPS = ['Décrocher', 'Ralentir', 'Éteindre', 'Basculer'];

// Ce qu'on peut prévoir de faire une fois le téléphone posé (ou un texte libre).
export const APRES = [
  'Lire un livre au lit',
  'Prendre une douche chaude',
  'Écrire trois lignes dans un carnet',
  'Préparer les affaires de demain',
  'Dormir directement',
];

const NIGHT_END = 5; // jusqu'à 5 h du matin, on est encore dans la soirée de la veille
export const EARLY = 45; // l'atterrissage est proposé à partir de 45 min avant l'heure prévue
const LATER_KEY = 'focus.soirPlusTard';
const LATER_MIN = 20; // « Plus tard » : l'appli ne repropose pas l'atterrissage avant 20 min

// Soirée à laquelle appartient un instant : la nuit de lundi à mardi, c'est lundi soir.
export const nightKey = (date = new Date()) => dayKey(new Date(new Date(date).getTime() - NIGHT_END * 3600e3));

// '22:30' → minutes depuis minuit le soir même ; une heure du matin compte après minuit (+ 24 h).
export function clockMinutes(heure) {
  const [hh, mm] = String(heure).split(':').map(Number);
  const m = (hh || 0) * 60 + (mm || 0);
  return hh < 12 ? m + 1440 : m;
}

const eveningMinutes = d => {
  const m = d.getHours() * 60 + d.getMinutes();
  return d.getHours() < NIGHT_END ? m + 1440 : m;
};

// Vrai entre 45 min avant l'heure prévue et 5 h du matin.
export function inEvening(date, heure) {
  const n = eveningMinutes(new Date(date));
  return n >= clockMinutes(heure) - EARLY && n < 1440 + NIGHT_END * 60;
}

export const isLate = (date, heure) => eveningMinutes(new Date(date)) >= clockMinutes(heure);

// '22:30' → « 22 h 30 », '23:00' → « 23 h ».
export function formatHeure(heure) {
  const [hh, mm] = String(heure).split(':').map(Number);
  return mm ? `${hh}\u00a0h\u00a0${String(mm).padStart(2, '0')}` : `${hh}\u00a0h`;
}
export const formatClock = ts => {
  const d = new Date(ts);
  return formatHeure(`${d.getHours()}:${d.getMinutes()}`);
};

const lc = s => s.charAt(0).toLowerCase() + s.slice(1);
export const quote = s => `« ${lc(s)} »`;
export const lower = lc;

// Respiration du palier « Ralentir » : inspiration de 4 s, expiration qui s'allonge de 6 à 8 s.
export function breathPlan(total = 180) {
  const plan = [];
  for (let k = 0, sum = 0; sum < total - 5; k++) {
    const out = Math.min(8, 6 + 0.5 * Math.floor(k / 2));
    plan.push([4, out]);
    sum += 4 + out;
  }
  return plan;
}

// Relaxation musculaire progressive (Jacobson), téléphone retourné : [phrase, silence après (ms)].
// Contracter quelques secondes, puis relâcher longuement, des pieds jusqu'au visage.
export function relaxScript({ voice = true, waves = true } = {}) {
  if (!voice) {
    return [[waves
      ? 'Respire au rythme des vagues : inspire quand elles montent, expire quand elles se retirent. Le carillon marquera la fin.'
      : 'Respire lentement, en gonflant le ventre. Le carillon marquera la fin.', 240000]];
  }
  return [
    ['Installe-toi confortablement, assis ou allongé. Ferme les yeux si tu veux.', 3000],
    ['Prends une grande inspiration… et souffle, longuement.', 5000],
    ['On va contracter puis relâcher chaque partie du corps, en commençant par les pieds.', 1500],
    ['Serre les orteils et tends les pieds, fort.', 4500],
    ['Et relâche. Les deux pieds, le gauche aussi. Laisse-les devenir lourds.', 13000],
    ['Maintenant les jambes : tends-les, serre les mollets et les cuisses.', 4500],
    ['Relâche. Tes jambes s’enfoncent, lourdes, immobiles.', 13000],
    ['Serre le ventre, comme pour encaisser un petit choc.', 4500],
    ['Relâche, et laisse la respiration revenir toute seule, dans le ventre.', 13000],
    ['Serre les poings, et contracte les bras.', 4500],
    ['Relâche. Ouvre les mains. Tes bras deviennent lourds.', 13000],
    ['Monte les épaules vers les oreilles, le plus haut possible.', 4500],
    ['Et laisse-les tomber. Encore un peu plus bas.', 13000],
    ['Plisse tout le visage : les yeux, la mâchoire, le front.', 4500],
    ['Relâche. La mâchoire s’entrouvre, le front devient lisse.', 13000],
    ['Une dernière fois : contracte tout le corps en même temps.', 4500],
    ['Et relâche tout. Complètement.', 12000],
    [waves
      ? 'Reste comme ça. Écoute les vagues, et laisse ta respiration ralentir avec elles.'
      : 'Reste comme ça, et laisse ta respiration ralentir toute seule.', 30000],
    ['Ton corps est lourd, et calme.', 10000],
  ];
}

// Téléphone posé écran contre la table, d'après son orientation (degrés).
export const faceDown = (beta, gamma) =>
  Math.cos((beta * Math.PI) / 180) * Math.cos((gamma * Math.PI) / 180) < -0.75;

// Soirs d'affilée avec un atterrissage. Ce soir ne compte pas encore tant qu'il n'est pas fait.
export function soirStreak(soirs = store.soirs, now = new Date()) {
  const nights = new Set(soirs.map(s => s.night));
  const d = parseDay(nightKey(now));
  if (!nights.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (nights.has(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

// Exercice du palier « Décrocher » (null : on commence directement par la respiration).
export const decrocherEx = () =>
  EXERCISES.find(e => e.id === store.settings.soirExercice && e.id !== 'respiration') ?? null;

export function soirOpts(ex) {
  const o = store.getOpts(ex.id, ex.defaults);
  return ex.soirOpts?.(o) ?? ex.seanceOpts?.(o) ?? o;
}

export const exLabel = ex => (ex.id === 'lecture' ? 'Une histoire en lecture flash' : ex.title);

// Où en est la soirée : heure prévue, activité d'après, engagement pris, atterrissage fait.
export function tonight(now = new Date()) {
  const night = nightKey(now);
  const plan = store.soirPlan;
  const { soirHeure: heure, soirApres: apres } = store.settings;
  return {
    night,
    heure,
    apres,
    engaged: plan?.day === night ? plan : null,
    landed: store.soirFor(night) ?? null,
    evening: inEvening(now, heure),
    late: isLate(now, heure),
  };
}

export function remindLater() {
  try { sessionStorage.setItem(LATER_KEY, String(Date.now())); } catch { /* indisponible */ }
}
function laterActive(now) {
  try { return now - Number(sessionStorage.getItem(LATER_KEY) || 0) < LATER_MIN * 60000; } catch { return false; }
}

// Ouvrir directement l'atterrissage ? (le soir, s'il n'est pas fait et qu'on ne l'a pas repoussé)
export function shouldLand(now = new Date()) {
  const t = tonight(now);
  return !!store.settings.soirOuvrir && t.evening && !t.landed && !laterActive(now.getTime());
}

// ---------- Orientation du téléphone ----------

export const motionNeedsPermission = () =>
  typeof window.DeviceOrientationEvent?.requestPermission === 'function';

// À appeler pendant un geste (tap) : sur iPhone, l'accès à l'orientation demande une autorisation.
export function requestMotion() {
  const DOE = window.DeviceOrientationEvent;
  if (!DOE) return Promise.resolve(false);
  if (typeof DOE.requestPermission !== 'function') return Promise.resolve(true);
  return DOE.requestPermission().then(r => r === 'granted', () => false);
}

// Suit le téléphone : 'down' (retourné) ou 'up'. Un changement ne compte qu'une fois stable.
// `seen` : promesse, vraie si l'appareil donne bien son orientation.
export function flipWatcher(signal) {
  let state = null;
  let pending = null;
  let timer = 0;
  const subs = new Set();
  let markSeen;
  const seen = new Promise(r => { markSeen = r; });
  const set = s => {
    state = s;
    subs.forEach(f => f(s));
  };
  window.addEventListener('deviceorientation', e => {
    if (e.beta == null || e.gamma == null) return;
    markSeen(true);
    const s = faceDown(e.beta, e.gamma) ? 'down' : 'up';
    if (state === null) return set(s);
    if (s === state) { clearTimeout(timer); pending = null; return; }
    if (s === pending) return;
    pending = s;
    clearTimeout(timer);
    timer = setTimeout(() => { pending = null; set(s); }, s === 'down' ? 700 : 1500);
  }, { signal });
  const giveUp = setTimeout(() => markSeen(false), 2000);
  signal.addEventListener('abort', () => { clearTimeout(timer); clearTimeout(giveUp); }, { once: true });
  return {
    seen,
    get state() { return state; },
    on(f) { subs.add(f); return () => subs.delete(f); },
  };
}

// ---------- Interface partagée ----------

let skyCount = 0;
const STARS = [[30, 22, 1.3], [74, 50, 1], [112, 14, 1.6], [150, 40, 0.9], [196, 24, 1.1], [228, 72, 1.2], [276, 16, 1], [298, 62, 1.4], [48, 94, 1], [104, 82, 0.8], [292, 104, 0.8]];
const REFLECT = [[144, 116], [154, 84], [164, 56], [174, 34], [184, 18]];

// Coucher de soleil, de stage 0 (soleil haut) à 4 (nuit : lune et étoiles).
// Le soleil reprend les anneaux gradués de la cible de concentration.
// `crop` : bandeau plus bas, coupé par le haut (carte de l'accueil).
export function sky(stage = 0, { crop = false } = {}) {
  const id = `sky${++skyCount}`;
  const ring = r => `<circle class="sky-ring" r="${r}" pathLength="${Math.round(r * 0.6)}" stroke-dasharray="0.22 0.78"/>`;
  const t = document.createElement('template');
  t.innerHTML = `<svg class="sky-svg" viewBox="0 0 320 200"${crop ? ' preserveAspectRatio="xMidYMax slice"' : ''} aria-hidden="true">
<defs>
<linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sky-top"/><stop offset="1" class="sky-low"/></linearGradient>
<linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="sea-top"/><stop offset="1" class="sky-floor"/></linearGradient>
<linearGradient id="${id}d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e85d8f" stop-opacity="0"/><stop offset=".7" stop-color="#e85d8f" stop-opacity=".22"/><stop offset="1" stop-color="#ff7a45" stop-opacity=".6"/></linearGradient>
<radialGradient id="${id}g"><stop offset="0" stop-color="#ffb25e" stop-opacity=".55"/><stop offset=".45" stop-color="#ff7a45" stop-opacity=".18"/><stop offset="1" stop-color="#ff7a45" stop-opacity="0"/></radialGradient>
<linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9a3"/><stop offset=".55" stop-color="#ff8f52"/><stop offset="1" stop-color="#e85d8f"/></linearGradient>
<clipPath id="${id}c"><rect x="-10" y="-10" width="340" height="142"/></clipPath>
<mask id="${id}m"><circle cx="252" cy="44" r="13" fill="#fff"/><circle cx="258.5" cy="39" r="11" fill="#000"/></mask>
</defs>
<rect x="-10" y="-10" width="340" height="142" fill="url(#${id}a)"/>
<rect x="-10" y="132" width="340" height="78" fill="url(#${id}w)"/>
<rect class="sky-dusk" x="-10" y="-10" width="340" height="142" fill="url(#${id}d)"/>
<g class="sky-stars">${STARS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>
<circle class="sky-moon" cx="252" cy="44" r="13" mask="url(#${id}m)"/>
<g clip-path="url(#${id}c)"><g class="sky-sun"><circle r="96" fill="url(#${id}g)"/>${ring(56)}${ring(42)}<circle r="28" fill="url(#${id}s)"/></g></g>
<line class="sky-horizon" x1="-10" y1="132" x2="330" y2="132"/>
<g class="sky-water">${REFLECT.map(([y, w]) => `<line x1="${160 - w / 2}" x2="${160 + w / 2}" y1="${y}" y2="${y}"/>`).join('')}</g>
</svg>`;
  const el = h('div', { class: `sky${crop ? ' crop' : ''}`, 'data-stage': stage }, t.content.firstChild);
  const sun = el.querySelector('.sky-sun');
  return {
    el,
    stage(n) {
      sun.style.transform = '';
      sun.style.transitionDuration = '';
      el.dataset.stage = n;
    },
    // Position libre du soleil (pendant la respiration) : hauteur du centre, taille, durée du mouvement.
    sun(y, scale, seconds) {
      sun.style.transitionDuration = `${seconds}s`;
      sun.style.transform = `translate(160px, ${y}px) scale(${scale})`;
    },
  };
}

// Heure d'atterrissage et activité d'après, enregistrées dans les réglages.
export function planEditor(onChange) {
  const s = store.settings;
  const time = h('input', {
    type: 'time', class: 'time-input', value: s.soirHeure, 'aria-label': 'Heure d’atterrissage',
    onchange: e => {
      if (!e.target.value) return;
      store.setSetting('soirHeure', e.target.value);
      onChange?.();
    },
  });
  const custom = h('input', {
    type: 'text', class: 'text-input', maxlength: 60, enterkeyhint: 'done',
    placeholder: 'Ou écris ce que tu feras', 'aria-label': 'Autre activité',
    value: APRES.includes(s.soirApres) ? '' : s.soirApres,
    oninput: e => {
      const v = e.target.value.trim();
      if (!v) return;
      store.setSetting('soirApres', v);
      paint();
    },
    onchange: () => onChange?.(),
  });
  const chips = APRES.map(a => h('button', {
    type: 'button', class: 'chip',
    onclick: () => {
      store.setSetting('soirApres', a);
      custom.value = '';
      paint();
      onChange?.();
    },
  }, a));
  function paint() {
    chips.forEach(c => c.setAttribute('aria-pressed', String(c.textContent === store.settings.soirApres)));
  }
  paint();
  return { time, apres: h('div', { class: 'apres' }, h('div', { class: 'chips' }, chips), custom) };
}

const when = at => {
  const hr = new Date(at).getHours();
  return hr < 12 ? 'Ce matin' : hr < 18 ? 'Cet après-midi' : 'Plus tôt ce soir';
};

// Phrase d'ouverture : la décision prise dans la journée, ou simplement le programme.
export function planSentence(t = tonight()) {
  if (t.engaged) return fr(`${when(t.engaged.at)}, tu as décidé : atterrissage à ${formatHeure(t.heure)}, puis ${quote(t.apres)}.`);
  return fr(`Prévu à ${formatHeure(t.heure)}, puis ${quote(t.apres)}.`);
}

// Carte de l'accueil : grande le soir, discrète dans la journée.
export function soirTeaser() {
  const t = tonight();
  if (t.landed) {
    return h('a', { class: 'soir-line nuit', href: '#/soir' },
      icon('moon', 20), h('span', {}, `Atterri ce soir à ${formatClock(t.landed.at)}. Bonne nuit !`));
  }
  if (t.evening) {
    return h('a', { class: 'soir-card nuit', href: '#/soir' },
      sky(t.late ? 2 : 1, { crop: true }).el,
      h('div', { class: 'soir-card-body' },
        h('div', {},
          h('h2', {}, t.late ? 'C’est l’heure d’atterrir' : `Atterrissage à ${formatHeure(t.heure)}`),
          h('p', {}, fr(`Dix minutes pour quitter les écrans, puis ${quote(t.apres)}.`))),
        h('span', { class: 'soir-card-go' }, icon('play', 22))));
  }
  return h('a', { class: 'soir-line nuit', href: '#/soir' },
    icon('moon', 20),
    h('span', {}, h('strong', {}, 'Atterrissage du soir'), ` à ${formatHeure(t.heure)}`),
    t.engaged && h('span', { class: 'soir-tag' }, 'promis'));
}

// Fin de la séance du jour : on décide maintenant de l'heure du soir, pas à 23 h devant une vidéo.
export function engagementCard() {
  const box = h('div', { class: 'soir-engage nuit' });
  let editing = false;
  render();
  return box;

  function render() {
    const t = tonight();
    box.hidden = !!t.landed;
    if (t.landed) return;
    const head = h('div', { class: 'soir-engage-head' }, icon('moon', 20), h('h3', {}, 'Ce soir'));
    if (t.evening) {
      box.replaceChildren(head,
        h('p', {}, 'C’est déjà l’heure d’atterrir.'),
        h('a', { class: 'btn btn-sunset btn-block', href: '#/soir' }, 'Commencer l’atterrissage'));
      return;
    }
    const engage = () => {
      store.setSoirPlan({ day: t.night, at: Date.now() });
      editing = false;
      render();
    };
    if (editing) {
      const ed = planEditor();
      box.replaceChildren(head,
        field('Heure d’atterrissage', ed.time),
        field('Ensuite', ed.apres),
        h('button', { type: 'button', class: 'btn btn-sunset btn-block', onclick: engage }, 'Je m’y engage'));
      return;
    }
    const edit = () => { editing = true; render(); };
    box.replaceChildren(head,
      h('p', { class: 'soir-engage-text' }, fr(`Atterrissage à ${formatHeure(t.heure)}, puis ${quote(t.apres)}.`)),
      t.engaged
        ? h('div', { class: 'soir-engage-done' },
          h('p', {}, icon('check', 18), fr(`C’est promis. Mets une alarme à ${formatHeure(t.heure)} pour ne pas laisser filer l’heure.`)),
          h('button', { type: 'button', class: 'link-btn', onclick: edit }, 'Changer'))
        : h('div', { class: 'soir-engage-actions' },
          h('button', { type: 'button', class: 'btn btn-sunset', onclick: engage }, 'Je m’y engage'),
          h('button', { type: 'button', class: 'btn btn-ghost', onclick: edit }, 'Changer')));
  }
}
