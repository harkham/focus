// Persistance locale : tout reste dans le navigateur de l'appareil (localStorage).
const KEY = 'focus.v1';

const DEFAULT_SETTINGS = {
  theme: 'auto', // 'auto' | 'light' | 'dark'
  sound: true,
  vibrate: true,
  nbackTrialMs: 3000,
  nbackLetters: 'voice', // 'voice' | 'visual'
  calcDuration: 90,
  seanceExercises: ['respiration', 'nback', 'sequence', 'calcul', 'lecture'], // exercices de la séance du jour
  lectureTexts: 2,
  lectureText: '', // texte collé pour la lecture flash « Mon texte »
  lecturePos: 0, // mot où reprendre ce texte
  // Atterrissage du soir
  soirHeure: '22:30',
  soirApres: 'Lire un livre au lit', // ce qu'on fait une fois le téléphone posé
  soirExercice: 'lecture', // exercice pour décrocher ('' : aucun)
  soirVoix: true, // relaxation guidée à la voix
  soirVoixNom: '', // '' : la meilleure voix française disponible
  soirSon: true, // vagues et carillon
  soirOuvrir: true, // le soir, l'appli s'ouvre sur l'atterrissage
  opts: {}, // dernières options choisies, par exercice
};

function fresh() {
  return {
    version: 1,
    createdAt: Date.now(),
    settings: { ...DEFAULT_SETTINGS, opts: {} },
    levels: {},
    sessions: [],
    checkins: [],
    seances: [],
    seanceDraft: null, // séance du jour commencée mais pas finie
    soirs: [], // atterrissages : { night, at, heure, apres, ex, flipped, done }
    soirPlan: null, // engagement pris dans la journée pour le soir : { day, at }
  };
}

function normalize(d) {
  const base = fresh();
  if (!d || typeof d !== 'object') return base;
  const settings = { ...base.settings, ...(d.settings || {}), opts: { ...(d.settings?.opts || {}) } };
  // Version 1.3 : un simple interrupteur pour la respiration en début de séance.
  if (settings.seanceBreath === false && !d.settings?.seanceExercises) {
    settings.seanceExercises = settings.seanceExercises.filter(id => id !== 'respiration');
  }
  delete settings.seanceBreath;
  return {
    ...base,
    ...d,
    settings,
    levels: { ...(d.levels || {}) },
    sessions: Array.isArray(d.sessions) ? d.sessions : [],
    checkins: Array.isArray(d.checkins) ? d.checkins : [],
    seances: Array.isArray(d.seances) ? d.seances : [],
    seanceDraft: d.seanceDraft && typeof d.seanceDraft === 'object' ? d.seanceDraft : null,
    soirs: Array.isArray(d.soirs) ? d.soirs : [],
    soirPlan: d.soirPlan && typeof d.soirPlan === 'object' ? d.soirPlan : null,
  };
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? normalize(JSON.parse(raw)) : fresh();
  } catch {
    return fresh();
  }
}

let data = load();

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Stockage plein ou indisponible (navigation privée) : on continue en mémoire.
  }
}

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

export function dayKey(date = new Date()) {
  const d = new Date(date);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function parseDay(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export const store = {
  get settings() { return data.settings; },
  setSetting(key, value) { data.settings[key] = value; save(); },

  getOpts(exId, defaults) { return { ...defaults, ...(data.settings.opts[exId] || {}) }; },
  setOpts(exId, opts) { data.settings.opts[exId] = { ...opts }; save(); },

  getLevel(key, fallback) { return data.levels[key] ?? fallback; },
  setLevel(key, value) { data.levels[key] = value; save(); },

  get sessions() { return data.sessions; },
  addSession(s) {
    const rec = { id: uid(), at: Date.now(), day: dayKey(), ...s };
    data.sessions.push(rec);
    save();
    return rec;
  },

  get checkins() { return data.checkins; },
  checkinFor(day = dayKey()) { return data.checkins.find(c => c.day === day); },
  addCheckin(values) {
    const day = dayKey();
    data.checkins = data.checkins.filter(c => c.day !== day);
    data.checkins.push({ at: Date.now(), day, ...values });
    save();
  },

  get seances() { return data.seances; },
  addSeance(s) { data.seances.push({ at: Date.now(), day: dayKey(), ...s }); save(); },

  get seanceDraft() { return data.seanceDraft; },
  setSeanceDraft(d) { data.seanceDraft = d; save(); },

  // Un atterrissage par soirée (le dernier compte si on le refait).
  get soirs() { return data.soirs; },
  soirFor(night) { return data.soirs.find(s => s.night === night); },
  saveSoir(rec) {
    data.soirs = data.soirs.filter(s => s.night !== rec.night);
    data.soirs.push(rec);
    save();
  },
  updateSoir(night, patch) {
    const rec = data.soirs.find(s => s.night === night);
    if (rec) { Object.assign(rec, patch); save(); }
  },
  get soirPlan() { return data.soirPlan; },
  setSoirPlan(p) { data.soirPlan = p; save(); },

  exportJSON() { return JSON.stringify(data, null, 2); },
  importJSON(text) {
    const d = JSON.parse(text);
    if (!d || d.version !== 1 || !Array.isArray(d.sessions)) throw new Error('Fichier non reconnu');
    data = normalize(d);
    save();
  },
  reset() { data = fresh(); save(); },
};

// Jours consécutifs d'entraînement. Si rien n'est fait aujourd'hui, la série
// d'hier compte encore : elle ne se « casse » qu'une fois la journée passée.
export function streak() {
  const days = new Set(data.sessions.map(s => s.day));
  const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
