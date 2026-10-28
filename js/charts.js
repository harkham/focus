// Courbe simple en SVG (une seule série) avec info-bulle au survol / au toucher.
import { h, formatShort } from './ui.js';
import { parseDay } from './store.js';

const NS = 'http://www.w3.org/2000/svg';
function s(tag, attrs = {}, text) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  if (text != null) el.textContent = text;
  return el;
}

export function niceTicks(max, minStep = 1) {
  const raw = Math.max(max, 1) / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = Math.max(minStep, [1, 2, 5, 10].map(m => m * mag).find(v => v >= raw));
  let top = Math.ceil(max / step) * step;
  if (top <= max) top += step; // un peu d'air au-dessus du point le plus haut
  const ticks = [];
  for (let t = 0; t <= top + 1e-9; t += step) ticks.push(t);
  return ticks;
}

// points : [{ day: 'AAAA-MM-JJ', y, ... }] triés par jour.
export function lineChart(points, { ticks, tip, fmt = v => String(v) }) {
  const W = 340, H = 150, L = 28, R = 30, T = 12, B = 24;
  const yMin = ticks[0], yMax = ticks.at(-1);
  const ts = points.map(p => parseDay(p.day).getTime());
  const t0 = ts[0], t1 = ts.at(-1);
  const X = t => (t1 === t0 ? (L + W - R) / 2 : L + ((t - t0) / (t1 - t0)) * (W - R - L));
  const Y = v => T + (1 - (v - yMin) / (yMax - yMin)) * (H - T - B);
  const pts = points.map((p, i) => [X(ts[i]), Y(p.y)]);

  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' });
  for (const t of ticks) {
    svg.append(s('line', { x1: L, x2: W - R, y1: Y(t), y2: Y(t), class: t === yMin ? 'axis' : 'grid' }));
    svg.append(s('text', { x: L - 8, y: Y(t), class: 'tick', 'text-anchor': 'end', 'dominant-baseline': 'middle' }, fmt(t)));
  }
  svg.append(s('text', { x: pts[0][0], y: H - 6, class: 'tick', 'text-anchor': points.length > 1 ? 'start' : 'middle' }, formatShort(parseDay(points[0].day))));
  if (points.length > 1) {
    svg.append(s('text', { x: pts.at(-1)[0], y: H - 6, class: 'tick', 'text-anchor': 'end' }, formatShort(parseDay(points.at(-1).day))));
    const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
    svg.append(s('path', { d: `${d} L${pts.at(-1)[0].toFixed(1)} ${Y(yMin)} L${pts[0][0].toFixed(1)} ${Y(yMin)} Z`, class: 'area' }));
    svg.append(s('path', { d, class: 'line' }));
  }
  const showAll = pts.length <= 12;
  pts.forEach((p, i) => {
    if (showAll || i === pts.length - 1) svg.append(s('circle', { cx: p[0], cy: p[1], r: 4, class: 'dot' }));
  });
  const last = pts.at(-1);
  svg.append(s('text', { x: last[0] + 8, y: last[1], class: 'end-label', 'dominant-baseline': 'middle' }, fmt(points.at(-1).y)));

  const cross = s('line', { y1: T, y2: H - B, class: 'cross', visibility: 'hidden' });
  const hi = s('circle', { r: 5, class: 'dot', visibility: 'hidden' });
  const hit = s('rect', { x: 0, y: 0, width: W, height: H, fill: 'transparent' });
  svg.append(cross, hi, hit);

  const tipEl = h('div', { class: 'tip' });
  const wrap = h('div', { class: 'chart' }, svg, tipEl);

  function show(e) {
    const box = svg.getBoundingClientRect();
    const vx = ((e.clientX - box.left) / box.width) * W;
    let best = 0;
    pts.forEach((p, i) => { if (Math.abs(p[0] - vx) < Math.abs(pts[best][0] - vx)) best = i; });
    const [cx, cy] = pts[best];
    for (const [k, v] of [['x1', cx], ['x2', cx]]) cross.setAttribute(k, v);
    hi.setAttribute('cx', cx);
    hi.setAttribute('cy', cy);
    cross.setAttribute('visibility', 'visible');
    hi.setAttribute('visibility', 'visible');
    tipEl.textContent = tip(points[best]);
    tipEl.classList.add('show');
    const px = (cx / W) * box.width;
    const half = tipEl.offsetWidth / 2;
    tipEl.style.left = `${Math.min(Math.max(px, half), box.width - half)}px`;
    tipEl.style.top = `${(cy / H) * box.height}px`;
  }
  function hide() {
    cross.setAttribute('visibility', 'hidden');
    hi.setAttribute('visibility', 'hidden');
    tipEl.classList.remove('show');
  }
  hit.addEventListener('pointermove', show);
  hit.addEventListener('pointerdown', show);
  hit.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hide(); });
  return wrap;
}
