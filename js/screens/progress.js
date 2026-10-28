// Progrès : régularité (série, calendrier), courbes par exercice, ressenti, historique.
import { h, formatLong, formatShort, formatTime, formatDuration, plural } from '../ui.js';
import { store, streak, dayKey, parseDay } from '../store.js';
import { lineChart, niceTicks } from '../charts.js';
import { EXERCISES, describeOpts } from '../exercises/index.js';
import { CHECKIN } from './seance.js';

const CHARTS = [
  { key: 'nback:position', ex: 'nback', title: 'N-back en position', sub: 'Niveau le plus haut joué chaque jour', unit: s => `${s.level}-back · ${s.score} %`, y: s => s.level },
  { key: 'nback:dual', ex: 'nback', title: 'N-back double', sub: 'Niveau le plus haut joué chaque jour', unit: s => `${s.level}-back · ${s.score} %`, y: s => s.level },
  { key: 'seq:cases:normal', ex: 'sequence', title: 'Séquences de cases', sub: 'Plus longue suite réussie', unit: s => `${s.score} cases`, y: s => s.score },
  { key: 'seq:cases:inverse', ex: 'sequence', title: 'Séquences de cases à l’envers', sub: 'Plus longue suite réussie', unit: s => `${s.score} cases`, y: s => s.score },
  { key: 'seq:chiffres:normal', ex: 'sequence', title: 'Séquences de chiffres', sub: 'Plus longue suite réussie', unit: s => `${s.score} chiffres`, y: s => s.score },
  { key: 'seq:chiffres:inverse', ex: 'sequence', title: 'Séquences de chiffres à l’envers', sub: 'Plus longue suite réussie', unit: s => `${s.score} chiffres`, y: s => s.score },
  { key: 'calcul', ex: 'calcul', title: 'Calcul mental', sub: 'Score (difficulté × vitesse), meilleur du jour', unit: s => `score ${s.score} · ${s.data?.correct ?? '?'} bonnes`, y: s => s.score },
  { key: 'lecture', ex: 'lecture', title: 'Lecture flash', sub: 'Vitesse la plus haute lue chaque jour (mots/min)', unit: s => `${s.level} mots/min · ${s.score} % compris`, y: s => s.level },
];

// Meilleure valeur par jour, sur les 60 derniers jours actifs.
function bestPerDay(sessions, y) {
  const byDay = new Map();
  for (const s of sessions) {
    const v = y(s);
    if (!byDay.has(s.day) || v > byDay.get(s.day).y) byDay.set(s.day, { day: s.day, y: v, s });
  }
  return [...byDay.values()].sort((a, b) => a.day.localeCompare(b.day)).slice(-60);
}

function chartCard(title, sub, chart, exId) {
  return h('div', { class: `card chart-card${exId ? ` t-${exId}` : ''}` }, h('h3', {}, title), h('p', {}, sub), chart);
}

function calendar(sessions, seances) {
  const level = new Map();
  for (const s of sessions) level.set(s.day, Math.max(level.get(s.day) || 0, 1));
  for (const s of seances) level.set(s.day, 2);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = new Date(today);
  start.setDate(start.getDate() - ((today.getDay() + 6) % 7) - 7 * 11); // lundi, il y a 11 semaines
  const todayKey = dayKey(today);
  const detail = h('p', { class: 'cal-detail muted small' }, 'Touche un jour pour le détail.');

  const cells = [];
  for (const d = new Date(start); cells.length < 7 * 12; d.setDate(d.getDate() + 1)) {
    const key = dayKey(d);
    const future = d > today;
    const lv = level.get(key) || 0;
    cells.push(h('button', {
      type: 'button',
      class: `cal-cell l${lv}${key === todayKey ? ' today' : ''}${future ? ' future' : ''}`,
      'aria-label': formatLong(d),
      disabled: future,
      onclick: () => {
        const list = sessions.filter(s => s.day === key);
        const mins = list.reduce((a, s) => a + (s.durationMs || 0), 0);
        detail.textContent = list.length
          ? `${formatLong(parseDay(key))} : ${plural(list.length, 'exercice')}, ${formatDuration(mins)}${lv === 2 ? ', séance complète' : ''}`
          : `${formatLong(parseDay(key))} : pas d’entraînement`;
      },
    }));
  }
  return h('div', { class: 'card' },
    h('h3', {}, '12 dernières semaines'),
    h('div', { class: 'cal-wrap' },
      h('div', { class: 'cal-days' }, ['L', '', 'M', '', 'V', '', 'D'].map(l => h('span', {}, l))),
      h('div', { class: 'cal' }, cells)),
    h('div', { class: 'cal-legend' },
      h('span', {}, h('i', { class: 'cal-cell l1' }), 'Exercice'),
      h('span', {}, h('i', { class: 'cal-cell l2' }), 'Séance complète')),
    detail);
}

export function progressScreen(root) {
  const sessions = store.sessions;
  const screen = h('div', { class: 'screen wide' }, h('h1', {}, 'Progrès'));
  root.replaceChildren(screen);

  if (!sessions.length) {
    screen.append(h('div', { class: 'card empty' },
      h('p', {}, 'Rien pour l’instant. Fais ta première séance, tes progrès apparaîtront ici.'),
      h('a', { class: 'btn btn-primary', href: '#/seance' }, 'Commencer la séance du jour')));
    return;
  }

  const month = dayKey().slice(0, 7);
  const monthDays = new Set(sessions.filter(s => s.day.startsWith(month)).map(s => s.day)).size;
  const total = sessions.reduce((a, s) => a + (s.durationMs || 0), 0);
  const stat = (value, label) => h('div', { class: 'stat' }, h('div', { class: 'stat-value' }, value), h('div', { class: 'stat-label' }, label));
  screen.append(h('div', { class: 'card stats' },
    stat(plural(streak(), 'jour'), 'd’affilée'),
    stat(monthDays, monthDays > 1 ? 'jours ce mois-ci' : 'jour ce mois-ci'),
    stat(formatDuration(total), 'd’entraînement')));

  screen.append(calendar(sessions, store.seances));

  const charts = CHARTS.flatMap(c => {
    const pts = bestPerDay(sessions.filter(s => s.levelKey === c.key), c.y);
    if (!pts.length) return [];
    const ticks = niceTicks(Math.max(...pts.map(p => p.y)));
    const tip = p => `${formatShort(parseDay(p.day))} · ${c.unit(p.s)}`;
    return [chartCard(c.title, c.sub, lineChart(pts, { ticks, tip }), c.ex)];
  });
  if (charts.length) screen.append(h('h2', { class: 'section-title' }, 'Exercices'), h('div', { class: 'grid-2' }, charts));

  if (store.checkins.length) {
    const sorted = [...store.checkins].sort((a, b) => a.day.localeCompare(b.day)).slice(-60);
    const cards = CHECKIN.flatMap(q => {
      const pts = sorted.filter(c => c[q.key] != null).map(c => ({ day: c.day, y: c[q.key] }));
      if (!pts.length) return [];
      const tip = p => `${formatShort(parseDay(p.day))} · ${p.y} / 5`;
      return [chartCard(q.label, `De 1 (${q.ends[0].toLowerCase()}) à 5 (${q.ends[1].toLowerCase()})`,
        lineChart(pts, { ticks: [1, 2, 3, 4, 5], tip }))];
    });
    screen.append(h('h2', { class: 'section-title' }, 'Ressenti'), h('div', { class: 'grid-2' }, cards));
  }

  const byId = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
  const recent = [...sessions].reverse().slice(0, 15);
  screen.append(h('h2', { class: 'section-title' }, 'Historique'),
    h('div', { class: 'card history' }, recent.map(s => {
      const ex = byId[s.ex];
      if (!ex) return null;
      const when = s.day === dayKey() ? `Aujourd’hui ${formatTime(new Date(s.at))}` : `${formatShort(parseDay(s.day))} ${formatTime(new Date(s.at))}`;
      return h('div', { class: `history-row t-${ex.id}` },
        h('div', {},
          h('div', { class: 'title' }, ex.title, h('span', { class: 'opts' }, describeOpts(ex, s.opts || {}))),
          h('div', { class: 'muted small when' }, when)),
        h('div', { class: 'history-val' }, ex.describeSession(s)));
    })));
}
