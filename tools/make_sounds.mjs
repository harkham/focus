// Prépare les sons d'ambiance du mode Relaxation (dossier sons/) à partir des enregistrements
// du projet Blanket (https://github.com/rafaelmardojai/blanket, dossier data/resources/sounds).
// Pour chaque son : on garde au plus `max` secondes, on fond la fin sur le début pour que la boucle
// ne s'entende pas, on ajuste le volume, puis on encode en AAC (lu par tous les navigateurs).
// Usage : FFMPEG=/chemin/vers/ffmpeg node tools/make_sounds.mjs dossier-des-ogg
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const src = process.argv[2];
if (!src) throw new Error('Indique le dossier des fichiers .ogg de Blanket.');
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'sons');
mkdirSync(out, { recursive: true });

const RATE = 44100;
export const PAD = 0.25; // marge recopiée de part et d'autre de la boucle (voir js/sons.js)

// [fichier Blanket, nom chez nous, durée maximale (s), fondu (s), volume (dB)]
const SOUNDS = [
  ['rain', 'pluie', 75, 3, 0],
  ['waves', 'vagues', 75, 4, -1],
  ['wind', 'vent', 60, 1.5, 0],
  ['fireplace', 'feu', 60, 1.5, 8],
  ['stream', 'ruisseau', 70, 3, 11],
  ['summer-night', 'nuit', 60, 2, -3],
];

for (const [from, name, max, fadeS, db] of SOUNDS) {
  const raw = execFileSync(FFMPEG, ['-v', 'error', '-i', join(src, `${from}.ogg`), '-f', 'f32le', '-ac', '2', '-ar', String(RATE), '-'],
    { maxBuffer: 1 << 30 });
  const x = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
  const frames = Math.min(x.length / 2, Math.round(max * RATE));
  const fade = Math.round(fadeS * RATE);
  const loop = frames - fade;
  const pad = Math.round(PAD * RATE);
  const gain = 10 ** (db / 20);
  // La boucle : le début est un fondu entre ce qui suit la fin et le vrai début.
  const y = new Float32Array(loop * 2);
  for (let i = 0; i < loop; i++) {
    for (let ch = 0; ch < 2; ch++) {
      let v = x[i * 2 + ch];
      if (i < fade) {
        const k = i / fade;
        v = v * Math.sqrt(k) + x[(loop + i) * 2 + ch] * Math.sqrt(1 - k);
      }
      y[i * 2 + ch] = Math.max(-1, Math.min(1, v * gain));
    }
  }
  // Fichier : fin de boucle + boucle + début de boucle. L'encodage peut décaler le son de quelques
  // millisecondes ; avec cette marge, la boucle lue entre PAD et PAD + durée reste sans couture.
  const file = new Float32Array((loop + 2 * pad) * 2);
  for (let i = 0; i < loop + 2 * pad; i++) {
    const j = (((i - pad) % loop) + loop) % loop;
    file[i * 2] = y[j * 2];
    file[i * 2 + 1] = y[j * 2 + 1];
  }
  const tmp = join(out, `${name}.f32`);
  writeFileSync(tmp, Buffer.from(file.buffer));
  execFileSync(FFMPEG, ['-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', String(RATE), '-i', tmp,
    '-c:a', 'aac', '-b:a', '192k', '-aac_pns', '0', '-movflags', '+faststart', join(out, `${name}.m4a`)]);
  rmSync(tmp);
  console.log(`${name}.m4a : boucle de ${(loop / RATE).toFixed(2)} s`);
}
