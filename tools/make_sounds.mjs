// Prépare les sons d'ambiance du mode Relaxation (dossier sons/) à partir d'enregistrements libres :
// freesound.org (extraits « hq » en .ogg), et les projets Blanket et Moodist pour quelques-uns.
// Pour chaque son : on prend `durée` secondes à partir de `start`, on fond la fin sur le début
// pour que la boucle ne s'entende pas, on ramène tous les sons au même niveau, puis on encode en AAC.
// Usage : FFMPEG=/chemin/vers/ffmpeg node tools/make_sounds.mjs dossier-des-sources [nom…]
// Encodeur : afconvert (macOS) s'il existe, sinon fdkaac (FDKAAC=/chemin/vers/fdkaac, paquet « fdkaac »).
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const FDKAAC = process.env.FDKAAC || 'fdkaac';
const APPLE = spawnSync('afconvert', ['-h']).error === undefined;
const src = process.argv[2];
if (!src) throw new Error('Indique le dossier des enregistrements sources.');
const only = process.argv.slice(3);
const out = join(dirname(fileURLToPath(import.meta.url)), '..', 'sons');
mkdirSync(out, { recursive: true });

const RATE = 48000; // les sons ajoutés en novembre 2026 ; les premiers ont été faits à 44 100 Hz
const PAD = 0.25; // marge recopiée de part et d'autre de la boucle (voir js/sons.js)
// Durée prise dans la source (boucle + fondu), en secondes. Les premiers sons font 80 s ; les nouveaux
// 3 min environ. Plus long coûterait trop de mémoire : un son décodé pèse ~0,4 Mo par seconde.
const MAX = 80;
const TARGET = -28; // niveau visé (LUFS)
const BODY = 0.5; // plafond du « corps » du son (hors éclats rares), pour les sons à crêtes : tonnerre, feu, carillons
const KNEE = 0.75; // au-delà, les éclats les plus forts sont arrondis en douceur

// [fichier source, nom chez nous, début (s), fondu (s), correction de volume (dB), durée (s, MAX par défaut)]
// La correction baisse les sons très graves (chat, train, vent), que la mesure en LUFS sous-estime.
// Sources : fs/… = freesound.org (numéro du son en commentaire), le reste = Blanket (.ogg) et Moodist (.mp3).
const SOUNDS = [
  ['rain.ogg', 'pluie', 2, 4, 0], // alex36917, 524605
  ['fs/vitre.ogg', 'vitre', 20, 4, 0], // unfa, 533154
  ['fs/toit.ogg', 'toit', 30, 4, 0], // richwise, 466241
  ['fs/tente.ogg', 'tente', 20, 4, 0], // pulswelle, 251233
  ['thunder.mp3', 'tonnerre', 0, 3, -2],
  ['waves.ogg', 'vagues', 2, 5, 0], // Luftrum, 48412
  ['fs/mer.ogg', 'mer', 5, 5, 0], // jackmichaelking, 518637
  ['stream.ogg', 'ruisseau', 5, 4, 0], // gluckose, 333987
  ['fs/riviere.ogg', 'riviere', 5, 4, 0], // nicoproson, 642775
  ['fs/cascade.ogg', 'cascade', 10, 4, -2], // datapopstar2, 650699
  ['fs/vent.ogg', 'vent', 30, 5, -3], // UnderlinedDesigns, 172666
  ['wind-in-trees.mp3', 'feuillage', 0, 3, 0],
  ['fs/feu.ogg', 'feu', 60, 4, 0], // visionear, 501417
  ['birds.ogg', 'oiseaux', 2, 4, 0], // kvgarlic, 156826
  ['fs/foret2.ogg', 'foret', 20, 5, 0], // squashy555, 573080
  ['fs/nuit2.ogg', 'nuit', 20, 4, -2], // Defelozedd94, 522299
  ['night-village.mp3', 'village', 5, 4, 0],
  ['fs/chat.ogg', 'chat', 20, 3, -6], // AstronautDown, 376378
  ['fs/carillons.ogg', 'carillons', 10, 4, -2], // Littleboot, 196712
  ['fs/vinyle.ogg', 'vinyle', 20, 3, 0], // WhiteNoiseSleeper, 725597
  ['inside-a-train.mp3', 'train', 0, 3, -4],
  ['fs/bateau.ogg', 'bateau', 10, 4, 0], // myLoop, 851577
  ['fs/cafe.ogg', 'cafe', 30, 5, -1], // JarredGibb, 233281
  // Boucles de 3 min. Début choisi là où la fin et le début se ressemblent le plus (niveau, timbre).
  ['fs/pluie-foret.ogg', 'pluieforet', 156.5, 8, 0, 188], // tim.kahn, 169031 (CC BY 4.0)
  ['fs/sous-l-eau.ogg', 'sousleau', 108.5, 8, -6, 188], // Kinoton, 393819
  ['fs/grenouilles.ogg', 'grenouilles', 336.5, 8, 0, 188], // musicbrain, 426462
  ['fs/cigales.ogg', 'cigales', 89.5, 8, 0, 188], // simous00, 852877
  ['fs/jungle.ogg', 'jungle', 89.5, 8, 0, 188], // kyles, 450536
  ['fs/blizzard.ogg', 'blizzard', 111, 8, -2, 188], // DBlover, 505999
  ['fs/avion.ogg', 'avion', 53, 8, -4, 188], // LG, 69866 (CC BY 4.0)
  ['fs/grotte.ogg', 'grotte', 88, 8, 0, 188], // Andy_Gardner, 196713
  ['fs/bibliotheque.ogg', 'bibliotheque', 67.5, 8, -6, 188], // morosopher, 173344
  // Horloge : la boucle fait un nombre entier de tic-tac (180,145 s, mesuré), le fondu tient entre deux tics.
  ['fs/horloge.ogg', 'horloge', 293.038, 0.3, 0, 180.445], // photogtony, 242008
];

// Fichier WAV en nombres flottants 32 bits.
function wav(samples) {
  const data = Buffer.from(samples.buffer, samples.byteOffset, samples.byteLength);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVEfmt ', 8);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(3, 20); h.writeUInt16LE(2, 22);
  h.writeUInt32LE(RATE, 24); h.writeUInt32LE(RATE * 8, 28); h.writeUInt16LE(8, 32); h.writeUInt16LE(32, 34);
  h.write('data', 36); h.writeUInt32LE(data.length, 40);
  return Buffer.concat([h, data]);
}

let total = 0;
for (const [from, name, start, fadeS, db, dur] of SOUNDS) {
  if (only.length && !only.includes(name)) continue;
  const raw = execFileSync(FFMPEG, ['-v', 'error', '-ss', String(start), '-i', join(src, from), '-t', String((dur ?? MAX) + 1),
    '-af', 'aresample=resampler=soxr:precision=28', '-f', 'f32le', '-ac', '2', '-ar', String(RATE), '-'], { maxBuffer: 1 << 30 });
  const x = new Float32Array(raw.buffer, raw.byteOffset, Math.floor(raw.byteLength / 8) * 2);
  // Sans durée indiquée : MAX secondes au plus. Avec : exactement, sinon on s'arrête.
  const frames = Math.min(x.length / 2, Math.round((dur ?? MAX) * RATE));
  if (dur && frames < Math.round(dur * RATE)) throw new Error(`${name} : source trop courte pour ${dur} s à partir de ${start} s`);
  const fade = Math.round(Math.min(fadeS, frames / RATE / 5) * RATE);
  const loop = frames - fade;
  const pad = Math.round(PAD * RATE);
  // La boucle : le début est un fondu entre ce qui suit la fin et le vrai début.
  const y = new Float32Array(loop * 2);
  for (let i = 0; i < loop; i++) {
    for (let ch = 0; ch < 2; ch++) {
      let v = x[i * 2 + ch];
      if (i < fade) {
        const k = i / fade;
        v = v * Math.sqrt(k) + x[(loop + i) * 2 + ch] * Math.sqrt(1 - k);
      }
      y[i * 2 + ch] = v;
    }
  }
  // Même niveau pour tous : on mesure la boucle (LUFS), puis on plafonne les crêtes.
  const tmp = join(out, `${name}.wav`);
  writeFileSync(tmp, wav(y));
  const log = spawnSync(FFMPEG, ['-hide_banner', '-nostats', '-i', tmp, '-af', 'ebur128=framelog=quiet', '-f', 'null', '-']).stderr.toString();
  const lufs = Number(/I:\s+(-?[\d.]+) LUFS/.exec(log.slice(log.lastIndexOf('Summary')))[1]);
  // Niveau dépassé seulement 0,05 % du temps : le sommet habituel du son, sans ses rares éclats.
  const hist = new Uint32Array(4096);
  for (let i = 0; i < y.length; i++) hist[Math.min(4095, Math.floor(Math.abs(y[i]) * 4096))]++;
  let body = 4095;
  for (let left = y.length * 0.0005; body > 0 && (left -= hist[body]) > 0;) body--;
  body = (body + 1) / 4096;
  let gain = 10 ** ((TARGET - lufs) / 20);
  const capped = body * gain > BODY;
  if (capped) gain = BODY / body;
  gain *= 10 ** (db / 20);
  // Les éclats qui dépassent encore sont arrondis (jamais d'écrêtage dur).
  const soft = v => {
    const a = Math.abs(v);
    return a <= KNEE ? v : Math.sign(v) * (KNEE + (1 - KNEE) * Math.tanh((a - KNEE) / (1 - KNEE)) * 0.95);
  };
  // Fichier : fin de boucle + boucle + début de boucle. L'encodage peut décaler le son de quelques
  // millisecondes ; avec cette marge, la boucle lue entre PAD et PAD + durée reste sans couture.
  const file = new Float32Array((loop + 2 * pad) * 2);
  for (let i = 0; i < loop + 2 * pad; i++) {
    const j = (((i - pad) % loop) + loop) % loop;
    file[i * 2] = soft(y[j * 2] * gain);
    file[i * 2 + 1] = soft(y[j * 2 + 1] * gain);
  }
  writeFileSync(tmp, wav(file));
  const m4a = join(out, `${name}.m4a`);
  // Encodeur AAC d'Apple, ou à défaut FDK (VBR 4, aigus jusqu'à 20 kHz : 130 à 230 kbit/s selon le son), tous deux bien meilleurs
  // que celui de ffmpeg. Tous deux signalent le décalage de l'encodeur (iTunSMPB) : le décodeur le retire.
  if (APPLE) execFileSync('afconvert', ['-f', 'm4af', '-d', 'aac', '-b', '128000', '-s', '2', '-q', '127', tmp, m4a]);
  else execFileSync(FDKAAC, ['-S', '-m', '4', '-w', '20000', '-G', '0', '-o', m4a, tmp]);
  rmSync(tmp);
  const size = statSync(m4a).size;
  total += size;
  console.log(`${name.padEnd(10)} boucle ${(loop / RATE).toFixed(1).padStart(5)} s  ${lufs.toFixed(1).padStart(6)} LUFS → gain ${(20 * Math.log10(gain)).toFixed(1).padStart(5)} dB${capped ? ' (niveau plafonné)' : ''}  ${(size / 1e6).toFixed(2)} Mo`);
}
console.log(`Total : ${(total / 1e6).toFixed(1)} Mo`);
