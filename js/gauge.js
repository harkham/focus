// Jauge de niveau commune aux exercices : chaque réussite la fait monter, chaque erreur la fait
// descendre (en général plus fort). Pleine, on passe tout de suite au niveau supérieur ; vide,
// on redescend. Elle repart du milieu après chaque changement.
// Le rapport entre montée et descente fixe le taux de réussite où l'on se stabilise :
// +1 / −2 → environ 67 %, +1 / −3 → 75 %, +1 / −4 → 80 %. Juste assez dur pour ne pas s'ennuyer.

// step(niveau, ±1) → niveau voisin (le même si on est déjà à la borne).
export function levelGauge({ level, step, size, up = 1, down = 2 }) {
  const mid = Math.floor(size / 2);
  let value = mid;
  return {
    size,
    get level() { return level; },
    get value() { return value; },
    // Ajoute (ou retire) des crans. Renvoie +1 ou −1 si le niveau change, sinon 0.
    add(units) {
      value += units;
      if (value >= size) {
        const next = step(level, 1);
        if (next !== level) { level = next; value = mid; return 1; }
        value = size;
      } else if (value <= 0) {
        const next = step(level, -1);
        if (next !== level) { level = next; value = mid; return -1; }
        value = 0;
      }
      return 0;
    },
    hit() { return this.add(up); },
    miss() { return this.add(-down); },
  };
}

// Niveaux entiers bornés.
export const bounded = (min, max) => (level, dir) => Math.min(max, Math.max(min, level + dir));
