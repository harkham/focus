// Bilan : relie le ressenti du jour (sommeil, énergie, concentration) aux résultats des exercices.
// Chaque séance est située par rapport aux séances du même exercice faites dans les semaines
// autour (0 à 100). Comparer à une fenêtre proche, et non à tout l'historique, évite que
// les progrès dus à l'entraînement ne se fassent passer pour un effet du sommeil.

const WINDOW = 15 * 86400000; // ± 15 jours
export const MIN_DAYS = 3; // jours nécessaires dans chaque groupe pour comparer

// Rang de chaque séance (0 à 100) parmi les séances voisines du même exercice et du même mode.
export function sessionRanks(sessions, perfOf) {
  const groups = new Map();
  for (const s of sessions) {
    const p = perfOf(s);
    if (p == null || !Number.isFinite(p)) continue;
    if (!groups.has(s.levelKey)) groups.set(s.levelKey, []);
    groups.get(s.levelKey).push({ s, p });
  }
  const ranks = new Map();
  for (const list of groups.values()) {
    for (const a of list) {
      let below = 0, equal = 0, n = 0;
      for (const b of list) {
        if (b === a || Math.abs(b.s.at - a.s.at) > WINDOW) continue;
        n++;
        if (b.p < a.p) below++;
        else if (b.p === a.p) equal++;
      }
      if (n >= 2) ranks.set(a.s, (100 * (below + equal / 2)) / n);
    }
  }
  return ranks;
}

// Score de chaque jour : moyenne des rangs de ses séances.
export function dayScores(sessions, perfOf) {
  const sums = new Map();
  for (const [s, r] of sessionRanks(sessions, perfOf)) {
    const v = sums.get(s.day) ?? { sum: 0, n: 0 };
    v.sum += r;
    v.n++;
    sums.set(s.day, v);
  }
  return new Map([...sums].map(([day, v]) => [day, v.sum / v.n]));
}

// Score moyen des jours notés bas (1-2) et hauts (4-5) pour une question du ressenti.
export function compareBy(checkins, scores, key) {
  const group = () => ({ n: 0, mean: null, sum: 0 });
  const low = group(), high = group();
  for (const c of checkins) {
    const v = c[key];
    if (v == null || !scores.has(c.day)) continue;
    const g = v <= 2 ? low : v >= 4 ? high : null;
    if (!g) continue;
    g.n++;
    g.sum += scores.get(c.day);
  }
  for (const g of [low, high]) {
    g.mean = g.n ? Math.round(g.sum / g.n) : null;
    delete g.sum;
  }
  return { low, high, enough: low.n >= MIN_DAYS && high.n >= MIN_DAYS };
}
