// Relaxation : la respiration au soleil couchant (l'écran s'assombrit avec lui) et le dessin du
// ciel. Les sons d'ambiance sont dans sons.js, l'écran dans screens/relax.js.
import { h } from './ui.js';

export const DUREES = [3, 5, 10]; // minutes de respiration proposées

// Respiration : inspiration de 4 s, expiration qui s'allonge de 6 à 8 s.
export function breathPlan(total = 180) {
  const plan = [];
  for (let k = 0, sum = 0; sum < total - 5; k++) {
    const out = Math.min(8, 6 + 0.5 * Math.floor(k / 2));
    plan.push([4, out]);
    sum += 4 + out;
  }
  return plan;
}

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
