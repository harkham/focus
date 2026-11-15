// Progrès : régularité (série, calendrier), courbes par exercice, lien ressenti / résultats, historique.
import { h, formatLong, formatShort, formatTime, formatDuration, plural } from '../ui.js';
import { store, streak, dayKey, parseDay } from '../store.js';
import { lineChart, niceTicks } from '../charts.js';
import { EXERCISES, describeOpts } from '../exercises/index.js';
import { CHECKIN } from './seance.js';
import { dayScores, compareBy, MIN_DAYS } from '../bilan.js';

// Niveau le plus haut atteint pendant la séance (la jauge peut le faire monter en cours de route).
const reached = s => s.data?.maxLevel ?? s.level;

const CHARTS = [
  { key: 'nback:position', ex: 'nback', title: 'N-back en position', sub: 'Niveau le plus haut atteint chaque jour', unit: s => `${reached(s)}-back, ${s.score} %`, y: reached },
  { key: 'nback:dual', ex: 'nback', title: 'N-back double', sub: 'Niveau le plus haut atteint chaque jour', unit: s => `${reached(s)}-back, ${s.score} %`, y: reached },
  { key: 'seq:cases:normal', ex: 'sequence', title: 'Séquences de cases', sub: 'Plus longue suite réussie', unit: s => `${s.score} cases`, y: s => s.score },
  { key: 'seq:cases:inverse', ex: 'sequence', title: 'Séquences de cases à l’envers', sub: 'Plus longue suite réussie', unit: s => `${s.score} cases`, y: s => s.score },
  { key: 'seq:chiffres:normal', ex: 'sequence', title: 'Séquences de chiffres', sub: 'Plus longue suite réussie', unit: s => `${s.score} chiffres`, y: s => s.score },
  { key: 'seq:chiffres:inverse', ex: 'sequence', title: 'Séquences de chiffres à l’envers', sub: 'Plus longue suite réussie', unit: s => `${s.score} chiffres`, y: s => s.score },
  { key: 'calcul', ex: 'calcul', title: 'Calcul mental', sub: 'Score (difficulté × vitesse), meilleur du jour', unit: s => `score ${s.score} · ${s.data?.correct ?? '?'} bonnes`, y: s => s.score },
  { key: 'lecture', ex: 'lecture', title: 'Lecture flash', sub: 'Vitesse la plus haute lue chaque jour (mots/min)', unit: s => (s.data?.perso ? `${s.level} mots/min, texte perso` : `${reached(s)} mots/min, ${s.score} % compris`), y: reached },
  { key: 'gonogo', ex: 'gonogo', title: 'Go / No-Go', sub: 'Rythme le plus rapide atteint chaque jour', unit: s => `rythme ${reached(s)}, ${s.score} %`, y: reached },
  { key: 'stroop', ex: 'stroop', title: 'Stroop', sub: 'Niveau le plus haut atteint chaque jour', unit: s => `niveau ${reached(s)}, ${s.score} %`, y: reached },
  { key: 'suivi', ex: 'suivi', title: 'Suivi', sub: 'Niveau le plus haut atteint chaque jour', unit: s => `niveau ${reached(s)}, ${s.score} %`, y: reached },
  { key: 'veille', ex: 'veille', title: 'Veille', sub: 'Niveau le plus haut atteint chaque jour', unit: s => `niveau ${reached(s)}, ${s.data?.hits ?? '?'} / ${s.data?.targets ?? '?'} cibles`, y: reached },
  { key: 'schulte', ex: 'schulte', title: 'Schulte', sub: 'Nombres trouvés par minute, meilleur du jour', unit: s => `${s.score} nombres/min en ${s.level} × ${s.level}`, y: s => s.score },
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

// Comment formuler chaque question du ressenti, côté bas (1-2) et côté haut (4-5).
const MOODS = {
  sommeil: { name: 'Sommeil', low: 'après une mauvaise nuit', high: 'après une bonne nuit' },
  energie: { name: 'Énergie', low: 'quand tu es à plat', high: 'quand tu te sens en forme' },
  concentration: { name: 'Concentration', low: 'quand ta concentration est dispersée', high: 'quand ta concentration est bonne' },
};
const capFirst = s => s[0].toUpperCase() + s.slice(1);

// Deux points sur une échelle 0-100 : jours notés bas (anneau) et hauts (point plein).
function dumbbell({ low, high }, mood) {
  const lo = Math.min(low.mean, high.mean);
  const hi = Math.max(low.mean, high.mean);
  const dot = (g, kind, label) => h('div', {
    class: `db-dot ${kind}`, style: `left:${g.mean}%`, title: `${capFirst(label)} (${plural(g.n, 'jour')}) : ${g.mean} sur 100`,
  }, h('span', {}, g.mean));
  return h('div', {
    class: 'db', role: 'img',
    'aria-label': `${capFirst(mood.low)} : ${low.mean} sur 100. ${capFirst(mood.high)} : ${high.mean} sur 100.`,
  },
    h('div', { class: 'db-track' }),
    h('div', { class: 'db-mid' }),
    h('div', { class: 'db-span', style: `left:${lo}%;width:${hi - lo}%` }),
    dot(low, 'low', mood.low),
    dot(high, 'high', mood.high));
}

function bilanCard(sessions, checkins) {
  const perfOf = Object.fromEntries(EXERCISES.map(e => [e.id, e.perf]));
  const scores = dayScores(sessions, s => perfOf[s.ex]?.(s) ?? null);
  const rows = Object.entries(MOODS).map(([key, mood]) => {
    const cmp = compareBy(checkins, scores, key);
    if (!cmp.enough) {
      return h('div', { class: 'db-row' },
        h('div', { class: 'db-name' }, mood.name),
        h('p', { class: 'db-text muted' }, `Pas encore assez de jours : ${cmp.low.n} noté${cmp.low.n > 1 ? 's' : ''} 1 ou 2, ${cmp.high.n} noté${cmp.high.n > 1 ? 's' : ''} 4 ou 5. Il en faut ${MIN_DAYS} de chaque.`));
    }
    const diff = cmp.high.mean - cmp.low.mean;
    const text = diff >= 5 ? `${capFirst(mood.high)}, tes résultats sont meilleurs de ${diff} points.`
      : diff <= -5 ? `Étonnant : ${mood.high}, tes résultats sont moins bons de ${-diff} points.`
        : 'Pas de différence nette pour l’instant.';
    return h('div', { class: 'db-row' },
      h('div', { class: 'db-name' }, mood.name),
      dumbbell(cmp, mood),
      h('p', { class: 'db-text' }, text));
  });
  return h('div', { class: 'card bilan' },
    h('p', { class: 'muted small' }, 'Chaque jour reçoit un score de 0 à 100 : tes résultats comparés à tes séances des semaines autour. 50, c’est un jour dans ta moyenne.'),
    h('div', { class: 'db-legend' },
      h('span', {}, h('i', { class: 'db-key low' }), 'Jours notés 1 ou 2'),
      h('span', {}, h('i', { class: 'db-key high' }), 'Jours notés 4 ou 5')),
    rows,
    h('p', { class: 'muted small' }, 'C’est une tendance, pas une preuve : plus tu réponds aux trois questions, plus elle est fiable.'));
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
    const tip = p => `${formatShort(parseDay(p.day))} : ${c.unit(p.s)}`;
    return [chartCard(c.title, c.sub, lineChart(pts, { ticks, tip }), c.ex)];
  });
  if (charts.length) screen.append(h('h2', { class: 'section-title' }, 'Exercices'), h('div', { class: 'grid-2' }, charts));

  if (store.checkins.length) {
    const sorted = [...store.checkins].sort((a, b) => a.day.localeCompare(b.day)).slice(-60);
    const cards = CHECKIN.flatMap(q => {
      const pts = sorted.filter(c => c[q.key] != null).map(c => ({ day: c.day, y: c[q.key] }));
      if (!pts.length) return [];
      const tip = p => `${formatShort(parseDay(p.day))} : ${p.y} / 5`;
      return [chartCard(q.label, `De 1 (${q.ends[0].toLowerCase()}) à 5 (${q.ends[1].toLowerCase()})`,
        lineChart(pts, { ticks: [1, 2, 3, 4, 5], tip }))];
    });
    screen.append(
      h('h2', { class: 'section-title' }, 'Ton état et tes résultats'), bilanCard(sessions, store.checkins),
      h('h2', { class: 'section-title' }, 'Ressenti'), h('div', { class: 'grid-2' }, cards));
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
