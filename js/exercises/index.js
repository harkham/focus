// Catalogue des exercices. Pour en ajouter un : créer le module et l'inscrire ici.
import { nback } from './nback.js';
import { sequence } from './sequence.js';
import { calcul } from './calcul.js';
import { lecture } from './lecture.js';

export const EXERCISES = [nback, sequence, calcul, lecture];

export function describeOpts(ex, opts) {
  return ex.options
    .map(g => g.choices.find(c => c.value === opts[g.key])?.label)
    .filter(Boolean)
    .join(', ')
    .toLowerCase();
}
