// Icônes au trait (24×24), couleur héritée du texte.
const PATHS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9v11h13V9"/><path d="M10 20v-5h4v5"/>',
  chart: '<path d="M4 4v16h16"/><path d="m8 15 3.5-4 3 2.5L20 7"/>',
  sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
  nback: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2" fill="currentColor"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
  sequence: '<circle cx="5.5" cy="17.5" r="2.5"/><circle cx="12" cy="6.5" r="2.5"/><circle cx="18.5" cy="15.5" r="2.5" fill="currentColor"/><path d="m6.9 15.3 3.7-6.6M13.6 8.6l3.4 4.9"/>',
  calcul: '<path d="M4 7h6M7 4v6M14 7h6M5 15l4 4M9 15l-4 4M14 15.5h6M14 18.5h6"/>',
  lecture: '<path d="M4 4.5h16M4 19.5h16M12 4.5V8M12 16v3.5"/><path d="M5.5 12h4M14.5 12h4"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
  gonogo: '<circle cx="7.5" cy="12" r="4.5" fill="currentColor"/><rect x="13" y="7.5" width="8.5" height="9" rx="1.5"/>',
  stroop: '<path d="M3 19 8 5h1.5l5 14M5.2 14h7"/><circle cx="18.5" cy="16.5" r="3" fill="currentColor"/>',
  schulte: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M9.2 3.5v17M14.8 3.5v17M3.5 9.2h17M3.5 14.8h17"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
  suivi: '<circle cx="6.5" cy="7.5" r="3" fill="currentColor"/><circle cx="17" cy="6" r="2.5"/><circle cx="16.5" cy="16.5" r="3" fill="currentColor"/><circle cx="7" cy="17.5" r="2.5"/><path d="M10.5 9.5l2.5 3"/>',
  veille: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8" fill="currentColor"/>',
  vent: '<path d="M3 8.5h10a2.5 2.5 0 1 0-2.5-2.5"/><path d="M3 15.5h13a2.5 2.5 0 1 1-2.5 2.5"/><path d="M3 12h17.5"/>',
  pluie: '<path d="M7 14.5a4 4 0 0 1-.4-8 5.5 5.5 0 0 1 10.6 1.3A3.4 3.4 0 0 1 17 14.5Z"/><path d="M8.5 18l-1 2.5M12.5 18l-1 2.5M16.5 18l-1 2.5"/>',
  vagues: '<path d="M2.5 8.5c2.4 0 2.4-2 4.75-2s2.4 2 4.75 2 2.4-2 4.75-2 2.4 2 4.75 2"/><path d="M2.5 13.5c2.4 0 2.4-2 4.75-2s2.4 2 4.75 2 2.4-2 4.75-2 2.4 2 4.75 2"/><path d="M2.5 18.5c2.4 0 2.4-2 4.75-2s2.4 2 4.75 2 2.4-2 4.75-2 2.4 2 4.75 2"/>',
  ruisseau: '<path d="M12 3.5c3 3.6 5.5 6.6 5.5 10a5.5 5.5 0 0 1-11 0c0-3.4 2.5-6.4 5.5-10Z"/><path d="M9.5 14a2.6 2.6 0 0 0 2.5 2.5"/>',
  bruit: '<path d="M4 10v4M8 6.5v11M12 9v6M16 4.5v15M20 10v4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  back: '<path d="m14.5 18-6-6 6-6"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  flame: '<path d="M12 3c.8 3.2 5 5.3 5 10a5 5 0 0 1-10 0c0-2.4 1.3-4 2.4-5 .3 1.7 1.1 2.6 2.4 3-.9-2.9.7-5.6.2-8Z"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  pause: '<path d="M9 6v12M15 6v12"/>',
  skip: '<path d="M6 6.5v11l8-5.5z" fill="currentColor"/><path d="M18 6v12"/>',
  arrowUp: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  arrowDown: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  backspace: '<path d="M9 5h11v14H9l-6-7z"/><path d="m12.5 9.5 5 5M17.5 9.5l-5 5"/>',
  moon: '<path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1Z"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
  sparkle: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M18 6l-2.5 2.5M8.5 15.5 6 18"/>',
};

export function icon(name, size = 24) {
  const t = document.createElement('template');
  t.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[name]}</svg>`;
  return t.content.firstChild;
}
