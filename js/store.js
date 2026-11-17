// Persistance locale : tout reste dans le navigateur de l'appareil (localStorage).
const KEY = 'focus.v1';

const DEFAULT_SETTINGS = {
  theme: 'auto', // 'auto' | 'light' | 'dark'
  sound: true,
  vibrate: true,
  nbackTrialMs: 3000,
  nbackLetters: 'voice', // 'voice' | 'visual'
  calcDuration: 90,
  seanceExercises: ['nback', 'sequence', 'calcul', 'lecture'], // exercices de la séance du jour
  lectureTexts: 2,
  lectureText: '', // texte collé pour la lecture flash « Mon texte »
  lecturePos: 0, // mot où reprendre ce texte
  // Relaxation
  relaxRythme: 'detente', // 'detente' | 'coherence' | '478'
  relaxDuree: 3, // minutes de respiration
  relaxCarillon: true, // une note douce à chaque inspiration et expiration
  relaxVagues: true, // vagues qui suivent le souffle pendant la respiration
  relaxMix: { pluie: 0.6 }, // sons d'ambiance : volume de chaque son, de 0 à 1
  relaxPresets: [], // mélanges enregistrés : [{ id, name, mix }]
  relaxMinuterie: 30, // arrêt automatique des sons, en minutes (0 : sans fin)
  opts: {}, // dernières options choisies, par exercice
};

function fresh() {
  return {
    version: 1,
    createdAt: Date.now(),
    settings: { ...DEFAULT_SETTINGS, relaxMix: { ...DEFAULT_SETTINGS.relaxMix }, relaxPresets: [], opts: {} },
    levels: {},
    sessions: [],
    checkins: [],
    seances: [],
    seanceDraft: null, // séance du jour commencée mais pas finie
  };
}

function normalize(d) {
  const base = fresh();
  if (!d || typeof d !== 'object') return base;
  const settings = { ...base.settings, ...(d.settings || {}), opts: { ...(d.settings?.opts || {}) } };
  // Version 1.7 : l'exercice Respiration et l'atterrissage du soir ont laissé la place au mode
  // Relaxation (respiration au soleil couchant et sons d'ambiance).
  if (Array.isArray(settings.seanceExercises)) {
    const ids = settings.seanceExercises.filter(id => id !== 'respiration');
    settings.seanceExercises = ids.length ? ids : [...base.settings.seanceExercises];
  }
  if (d.settings?.relaxVagues == null && typeof d.settings?.soirSon === 'boolean') settings.relaxVagues = d.settings.soirSon;
  for (const k of Object.keys(settings)) if (k.startsWith('soir') || k === 'seanceBreath') delete settings[k];
  delete settings.opts.respiration;
  settings.relaxMix = { ...(d.settings?.relaxMix && typeof d.settings.relaxMix === 'object' ? d.settings.relaxMix : base.settings.relaxMix) };
  settings.relaxPresets = Array.isArray(d.settings?.relaxPresets) ? d.settings.relaxPresets.map(p => ({ ...p })) : [];
  const { soirs, soirPlan, ...rest } = d; // anciennes données de l'atterrissage
  return {
    ...base,
    ...rest,
    settings,
    levels: { ...(d.levels || {}) },
    sessions: Array.isArray(d.sessions) ? d.sessions : [],
    checkins: Array.isArray(d.checkins) ? d.checkins : [],
    seances: Array.isArray(d.seances) ? d.seances : [],
    seanceDraft: d.seanceDraft && typeof d.seanceDraft === 'object' && !d.seanceDraft.ids?.includes('respiration') ? d.seanceDraft : null,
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
