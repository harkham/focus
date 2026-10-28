// Réglages : apparence, sons, options des exercices, sauvegarde des données, installation.
import { h, segmented } from '../ui.js';
import { store, dayKey } from '../store.js';
import { canSpeak, frenchVoices, say, unlockAudio } from '../audio.js';
import { icon } from '../icons.js';
import { EXERCISES } from '../exercises/index.js';
import { planFor, planMinutes } from './seance.js';
import { isStandalone } from './home.js';
import { planEditor, formatHeure, EARLY } from '../soir.js';

export function applyTheme() {
  const t = store.settings.theme;
  if (t === 'auto') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = t;
}

const row = (label, hint, control, stack = false) =>
  h('div', { class: `row${stack ? ' stack' : ''}` },
    h('div', {}, h('div', {}, label), hint && h('div', { class: 'hint' }, hint)),
    control);

const toggle = (key, onChange) => h('input', {
  type: 'checkbox', class: 'switch', checked: !!store.settings[key],
  onchange: e => { store.setSetting(key, e.target.checked); onChange?.(); },
});

const choice = (key, choices, onChange) =>
  segmented(choices, store.settings[key], v => { store.setSetting(key, v); onChange?.(); });

async function exportData() {
  const name = `focus-sauvegarde-${dayKey()}.json`;
  const file = new File([store.exportJSON()], name, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Sauvegarde Focus' }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  const url = URL.createObjectURL(file);
  const a = h('a', { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// Choix des exercices de la séance quotidienne (au moins un), avec la durée qui en découle.
function seancePicker(render) {
  const chosen = store.settings.seanceExercises;
  const plan = planFor(chosen);
  const ordered = [...EXERCISES.filter(e => e.id === 'respiration'), ...EXERCISES.filter(e => e.id !== 'respiration')];
  return h('div', { class: 'group' },
    h('div', { class: 'group-title' }, 'Séance du jour'),
    h('div', { class: 'rows' },
      ordered.map(ex => {
        const on = chosen.includes(ex.id);
        return h('label', { class: `row pick t-${ex.id}` },
          h('span', { class: 'pick-icon' }, icon(ex.icon, 20)),
          h('span', { class: 'pick-text' }, h('span', {}, ex.title), h('span', { class: 'hint' }, ex.subtitle)),
          h('input', {
            type: 'checkbox', class: 'switch', checked: on, disabled: on && chosen.length === 1,
            'aria-label': `${ex.title} dans la séance du jour`,
            onchange: e => {
              const ids = e.target.checked ? [...chosen, ex.id] : chosen.filter(id => id !== ex.id);
              store.setSetting('seanceExercises', EXERCISES.map(x => x.id).filter(id => ids.includes(id)));
              render();
            },
          }));
      }),
      h('div', { class: 'row pick-total' },
        h('div', {}, `${plan.length} exercice${plan.length > 1 ? 's' : ''}, une fois chacun`,
          h('div', { class: 'hint' }, `Environ ${planMinutes(plan)} minutes. La respiration ouvre la séance.`)))));
}

// Liste déroulante aux couleurs de l'app (le menu lui-même reste celui du système).
function select(choices, value, onChange, label) {
  return h('div', { class: 'select' },
    h('select', { 'aria-label': label, onchange: e => onChange(e.target.value) },
      choices.map(c => h('option', { value: c.value, selected: c.value === value }, c.label))),
    icon('chevronDown', 18));
}

// Atterrissage du soir : heure, activité d'après, exercice pour décrocher, voix et sons.
function soirGroup(render) {
  const s = store.settings;
  const ed = planEditor(render);
  const voices = frenchVoices();
  const exChoices = [
    ...EXERCISES.filter(e => e.id !== 'respiration').map(e => ({ value: e.id, label: e.id === 'lecture' ? 'Lecture flash (une histoire)' : e.title })),
    { value: '', label: 'Aucun : commencer par la respiration' },
  ];
  const test = () => {
    unlockAudio();
    say('Bonsoir. C’est moi qui te guiderai pendant l’atterrissage, quand l’écran sera noir.', { voiceName: store.settings.soirVoixNom });
  };
  return h('div', { class: 'group' },
    h('div', { class: 'group-title' }, 'Atterrissage du soir'),
    h('div', { class: 'rows' },
      row('Heure d’atterrissage', `Proposé à partir de ${EARLY} minutes avant`, ed.time),
      row('Ensuite', 'Ce que tu fais une fois le téléphone posé', ed.apres, true),
      row('Pour décrocher', 'Un exercice court qui prend toute ton attention', select(exChoices, s.soirExercice, v => { store.setSetting('soirExercice', v); render(); }, 'Exercice pour décrocher'), true),
      row('Relaxation guidée à la voix', canSpeak ? 'Pendant que l’écran est noir' : 'Synthèse vocale indisponible sur cet appareil', toggle('soirVoix', render)),
      s.soirVoix && voices.length > 0 && row('Voix', null, h('div', { class: 'voice-pick' },
        voices.length > 1 && select([{ value: '', label: `Automatique (${voices[0].name})` }, ...voices.map(v => ({ value: v.name, label: v.name }))],
          s.soirVoixNom, v => store.setSetting('soirVoixNom', v), 'Voix'),
        h('button', { type: 'button', class: 'btn btn-ghost', onclick: test }, 'Écouter')), true),
      row('Vagues et carillon', 'Pendant la respiration et la relaxation', toggle('soirSon')),
      row('Ouvrir sur l’atterrissage le soir', 'Quand tu lances Focus à l’heure prévue', toggle('soirOuvrir')),
    ),
    h('p', { class: 'muted small group-note' },
      `Pour ne pas laisser filer l’heure, mets une alarme à ${formatHeure(s.soirHeure)} sur ton téléphone. Et active son mode coucher (écran en noir et blanc) : les vidéos deviennent beaucoup moins attirantes.`));
}

export function settingsScreen(root, { signal } = {}) {
  render();
  // Les voix arrivent parfois après l'ouverture de l'écran.
  let voiceCount = frenchVoices().length;
  if (canSpeak && signal) {
    speechSynthesis.addEventListener('voiceschanged', () => {
      const n = frenchVoices().length;
      if (n !== voiceCount) { voiceCount = n; render(); }
    }, { signal });
  }

  function render() {
    const status = h('p', { class: 'muted small', role: 'status' });
    const fileInput = h('input', {
      type: 'file', accept: 'application/json,.json', hidden: true,
      onchange: async e => {
        const f = e.target.files[0];
        if (!f) return;
        try {
          store.importJSON(await f.text());
          applyTheme();
          render();
        } catch {
          status.textContent = 'Ce fichier n’est pas une sauvegarde valide.';
        }
      },
    });
    let armed = false;
    const resetBtn = h('button', {
      type: 'button', class: 'btn btn-danger btn-block',
      onclick: () => {
        if (!armed) {
          armed = true;
          resetBtn.textContent = 'Touche encore pour tout effacer';
          setTimeout(() => { armed = false; resetBtn.textContent = 'Effacer toutes les données'; }, 4000);
          return;
        }
        store.reset();
        applyTheme();
        render();
      },
    }, 'Effacer toutes les données');

    root.replaceChildren(h('div', { class: 'screen narrow' },
      h('h1', {}, 'Réglages'),

      h('div', { class: 'group' },
        h('div', { class: 'group-title' }, 'Général'),
        h('div', { class: 'rows' },
          row('Thème', null, choice('theme', [
            { value: 'auto', label: 'Auto' }, { value: 'light', label: 'Clair' }, { value: 'dark', label: 'Sombre' },
          ], () => { applyTheme(); render(); }), true),
          row('Sons de réponse', 'Petits bips quand tu as juste ou faux', toggle('sound')),
          'vibrate' in navigator && row('Vibrations', 'Sur Android uniquement', toggle('vibrate')),
        )),

      seancePicker(render),

      soirGroup(render),

      h('div', { class: 'group' },
        h('div', { class: 'group-title' }, 'N-back'),
        h('div', { class: 'rows' },
          row('Durée d’un tour', 'Plus court = plus difficile', choice('nbackTrialMs', [
            { value: 3500, label: '3,5 s' }, { value: 3000, label: '3 s' }, { value: 2500, label: '2,5 s' },
          ], render), true),
          row('Lettres du mode Double', canSpeak ? 'Affichées : utile sans écouteurs' : 'Synthèse vocale indisponible : lettres affichées', choice('nbackLetters', [
            { value: 'voice', label: 'Parlées' }, { value: 'visual', label: 'Affichées' },
          ], render), true),
        )),

      h('div', { class: 'group' },
        h('div', { class: 'group-title' }, 'Calcul mental'),
        h('div', { class: 'rows' },
          row('Durée du sprint', null, choice('calcDuration', [
            { value: 60, label: '60 s' }, { value: 90, label: '90 s' }, { value: 120, label: '120 s' },
          ], render), true),
        )),

      h('div', { class: 'group' },
        h('div', { class: 'group-title' }, 'Lecture flash'),
        h('div', { class: 'rows' },
          row('Textes par exercice', 'Chaque texte est suivi de 3 questions. La vitesse se règle sur l’écran de l’exercice.', choice('lectureTexts', [
            { value: 1, label: '1' }, { value: 2, label: '2' }, { value: 3, label: '3' },
          ], render), true),
        )),

      h('div', { class: 'group' },
        h('div', { class: 'group-title' }, 'Mes données'),
        h('div', { class: 'card stack-gap' },
          h('p', { class: 'small' }, 'Tout est enregistré uniquement sur cet appareil, rien n’est envoyé sur internet. Fais une sauvegarde de temps en temps pour ne rien perdre.'),
          h('button', { type: 'button', class: 'btn btn-ghost btn-block', onclick: exportData }, 'Sauvegarder (fichier)'),
          h('button', { type: 'button', class: 'btn btn-ghost btn-block', onclick: () => fileInput.click() }, 'Restaurer une sauvegarde'),
          h('p', { class: 'muted small' }, 'Restaurer remplace les données actuelles.'),
          fileInput,
          resetBtn,
          status,
        )),

      !isStandalone() && h('div', { class: 'group', id: 'installer' },
        h('div', { class: 'group-title' }, 'Installer l’application'),
        h('div', { class: 'card stack-gap small' },
          h('p', {}, h('strong', {}, 'iPhone / iPad (Safari) : '), 'bouton Partager, puis « Sur l’écran d’accueil ».'),
          h('p', {}, h('strong', {}, 'Android (Chrome) : '), 'menu ⋮, puis « Installer l’application ».'),
          h('p', { class: 'muted' }, 'Une fois installée, elle s’ouvre en plein écran et marche sans connexion.'))),

      h('p', { class: 'muted small center about' }, 'Focus, version 1.6'),
    ));
  }
}
