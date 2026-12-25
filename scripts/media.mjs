// Prepares the owner's original captures for the film.
// Input:  the folder with photo_*.jpg, video_*.mp4 and app-icon.png (default: the parent folder)
// Output: assets/local/ (ignored by Git: captures never enter the public repository)
//
// App content is never altered. Only Android's own status and navigation bars
// are cut away; the space above the app is filled with the app's own edge colour.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = process.argv[2] ?? join(root, '..');
const out = join(root, 'assets', 'local');
mkdirSync(out, { recursive: true });
const names = readdirSync(source);
const still = (n) => join(source, names.find((f) => f.startsWith(`photo_${n}_`)) ?? `photo_${n} is missing`);
const video = join(source, names.find((f) => /^video_.*\.mp4$/.test(f)) ?? 'video is missing');
const ff = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...args], { stdio: ['ignore', 'inherit', 'inherit'] });

// Every screen ends up in the same 1080:2216 shape.
const screen = (cw, cy, ch, w, bar, h) =>
  `split[a][b];[a]crop=6:2:4:${cy + 2},scale=1:1:flags=area,scale=${w}:${bar}[top];` +
  `[b]crop=${cw}:${ch}:0:${cy},scale=${w}:${h}:flags=lanczos[app];[top][app]vstack`;
const stillFilter = screen(1080, 100, 2100, 1080, 116, 2100);
const videoFilter = `fps=30,${screen(590, 55, 1147, 884, 96, 1718)},setsar=1`;

const stills = {
  'quran-page': 16, 'quran-dark': 1, 'quran-index': 17, meal: 15, esma: 24, 'dua-list': 14, 'dua-reader': 13,
  'hatim-new': 10, hatim: 9, zikirmatik: 26, kitaplar: 28, namaz: 20, kible: 21, foryou: 29,
};
for (const [name, n] of Object.entries(stills)) ff('-i', still(n), '-vf', stillFilter, '-frames:v', '1', join(out, `${name}.png`));

// Frames of the recording, where the stills show a home district.
for (const [name, t] of Object.entries({ home: 3, 'zikir-dark': 349, 'namaz-dark': 352.6, 'kible-dark': 358 })) {
  ff('-ss', String(t), '-i', video, '-vf', videoFilter, '-frames:v', '1', join(out, `${name}.png`));
}

// Real interactions: [start, seconds].
const clips = {
  kible: [4.2, 6], vakitler: [10.2, 8], zikir: [21, 15], library: [38.6, 4.5],
  recite: [179, 16], tawaf: [271, 6], theme: [335, 7],
};
for (const [name, [start, length]] of Object.entries(clips)) {
  ff('-ss', String(start), '-t', String(length), '-i', video, '-an', '-vf', videoFilter,
    '-c:v', 'libx264', '-crf', '12', '-preset', 'medium', '-g', '15', '-pix_fmt', 'yuv420p', join(out, `${name}.mp4`));
}

// Genuine cards cut out of the screens: [source, width, height, x, y].
const cards = {
  'card-reminders': [still(19), 986, 324, 45, 1136],
  'card-tracking': [still(18), 986, 401, 45, 1099],
  'card-history': [still(25), 984, 336, 48, 1527],
  'card-umre': [still(29), 988, 416, 48, 184],
  'card-hac': [still(29), 481, 333, 48, 626],
  'card-kultur': [still(29), 481, 333, 555, 626],
  'card-checklist': [still(29), 988, 252, 48, 1421],
  'card-journey': [still(30), 823, 129, 48, 342],
};
for (const [name, [file, w, h, x, y]] of Object.entries(cards)) {
  ff('-i', file, '-vf', `crop=${w}:${h}:${x}:${y}`, '-frames:v', '1', join(out, `${name}.png`));
}
ff('-ss', '3', '-i', video, '-vf', 'crop=543:211:22:372,scale=1086:-2:flags=lanczos', '-frames:v', '1', join(out, 'card-next.png'));

// Fine static grain. It prevents visible colour bands in the soft gradients.
ff('-f', 'lavfi', '-i', 'color=gray:s=512x512', '-vf', 'noise=alls=60:allf=u:all_seed=7,format=gray', '-frames:v', '1', join(out, 'grain.png'));

// --- Pieces for the 3D scenes ---------------------------------------------
// Prayer rows, cut out of the real screens: [photo, y].
const rows = { imsak: [20, 1242], ogle: [19, 102], ikindi: [19, 345], aksam: [19, 588], yatsi: [19, 831] };
for (const [name, [n, y]] of Object.entries(rows)) {
  ff('-i', still(n), '-vf', `crop=960:236:62:${y}`, '-frames:v', '1', join(out, `row-${name}.png`));
}
// The full-length dark Home capture: page and fixed tab bar, so it can really scroll.
ff('-i', still(6), '-vf', 'crop=770:2300:0:84,scale=1080:-2:flags=lanczos', '-frames:v', '1', join(out, 'home-dark-page.png'));
ff('-i', still(6), '-vf', 'crop=770:172:0:2378,scale=1080:-2:flags=lanczos', '-frames:v', '1', join(out, 'home-dark-tabs.png'));
// The dark Mushaf page of al-Fatiha.
ff('-i', still(2), '-vf', stillFilter, '-frames:v', '1', join(out, 'fatiha-dark.png'));
// Frame sequences: the 3D phone shows an exact frame of the recording at any speed.
mkdirSync(join(out, 'seq'), { recursive: true });
const frameOf = (clip, f, name) =>
  ff('-i', join(out, `${clip}.mp4`), '-vf', `select='eq(n,${f})'`, '-frames:v', '1', '-q:v', '2', join(out, 'seq', name));
// One frame after each of the 33 taps in the counter recording.
const taps = [59, 69, 80, 88, 97, 105, 113, 121, 129, 137, 144, 152, 159, 167, 174, 181, 189, 196, 202, 210, 217, 224, 231,
  238, 245, 252, 259, 266, 273, 280, 287, 294, 301];
[53, ...taps].forEach((f, i) => frameOf('zikir', i ? f + 5 : f, `zikir-${String(i).padStart(3, '0')}.jpg`));
ff('-i', join(out, 'kible.mp4'), '-frames:v', '130', '-q:v', '2', '-start_number', '0', join(out, 'seq', 'kible-%03d.jpg'));

// Longer sequences for the full film: [clip, first frame, step, count].
for (const [name, first, every, count] of [['recite', 40, 2, 215], ['tawaf', 24, 1, 100], ['theme', 88, 1, 118]]) {
  ff('-i', join(out, `${name}.mp4`), '-vf', `select='gte(n,${first})*not(mod(n-${first},${every}))'`, '-fps_mode', 'vfr', '-frames:v', String(count),
    '-q:v', '2', '-start_number', '0', join(out, 'seq', `${name}-%03d.jpg`));
}
frameOf('library', 78, 'library.jpg');
// Five of the 99 names, and the recording's own completion message.
for (const [i, t] of [66.5, 73.5, 80.5, 87.5, 93, 94.6].entries()) {
  ff('-ss', String(t), '-i', video, '-vf', videoFilter, '-frames:v', '1', '-q:v', '2', join(out, 'seq', `esma-${i}.jpg`));
}
// The Turkish translation of one verse, as a card.
ff('-i', still(15), '-vf', 'crop=986:186:47:1818', '-frames:v', '1', join(out, 'card-meal.png'));

const icon = join(source, 'app-icon.png');
if (!existsSync(icon)) throw new Error(`Put the app icon at ${icon}`);
copyFileSync(icon, join(out, 'app-icon.png'));
console.log(`Prepared ${readdirSync(out).length} files in assets/local`);
