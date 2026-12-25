// Sound of the 120-second film: a licensed track chosen by the owner, with our own
// synthesised effects tuned to it (see assets/audio/LICENSES.md).
// The track never stops: it is lowered and softened under the Quran, Esma and dua
// pages, where there are no effects at all.
// Needs assets/local/music/the_mountain-ramadan-490601.mp3 (not in the repository).
// Run: npm run sound   Output in assets/local/: film.wav, and the parts music.wav and effects.wav
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { beats, cutOf, FILM_FRAMES, filmCuts, laps } from '../src/config/launch.ts';
import { synth } from './synth.mjs';

const local = (f) => fileURLToPath(new URL(`../assets/local/${f}`, import.meta.url));
const SR = 48000, N = (FILM_FRAMES / 30) * SR;
const at = (id, f = 0) => (cutOf(id).from + f) / 30;
const smooth = (x) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };
const sacred = [[at('quran'), at('tefsir')], [at('esma'), at('hatim')]];
const still = (t) => sacred.some(([a, b]) => t > a - 0.4 && t < b);

// ---------- Track: 84 beats a minute, first beat at 0.39 s, home note B ----------
const BEAT = 60 / 84, GRID = 0.39;
const JOIN = GRID + 26 * 4 * BEAT, SKIP = 8 * 4 * BEAT; // leaves out eight bars (22.9 s) where the track repeats itself
const LEVEL = 0.58, SACRED = 0.62; // about 4 dB lower on the sacred pages
const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', local('music/the_mountain-ramadan-490601.mp3'), '-ac', '2', '-ar', String(SR), '-f', 'f32le', '-'], { maxBuffer: 2 ** 28 });
const src = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
const calm = (t) => Math.max(...sacred.map(([a, b]) => smooth((t - a + 1.2) / 1.4) * smooth((b + 0.9 - t) / 1.4)));
const music = new Float32Array(N * 2), low = new Float64Array(4), skip = Math.round(SKIP * SR);
const soften = 1 - Math.exp((-2 * Math.PI * 2600) / SR);
for (let i = 0; i < N; i++) {
  const t = i / SR, q = calm(t), over = smooth((t - JOIN + 0.45) / 0.5);
  const even = 1 / Math.sqrt((1 - over) ** 2 + over ** 2 + 2 * 0.67 * over * (1 - over)); // keeps the join at one level
  const gain = LEVEL * (1 + 2.5 * smooth((2.7 - t) / 1.6)) * // the track opens very softly
       (1 - (1 - SACRED) * q) * smooth((N / SR - t) / 1.2) * even;
  for (let c = 0; c < 2; c++) {
    const v = (over < 1 ? src[i * 2 + c] * (1 - over) : 0) + (over > 0 ? (src[(i + skip) * 2 + c] ?? 0) * over : 0);
    low[c] += soften * (v - low[c]); low[c + 2] += soften * (low[c] - low[c + 2]);
    music[i * 2 + c] = (v + (low[c + 2] - v) * 0.45 * q) * gain;
  }
}

// ---------- Effects: every pitch belongs to the track's mode ----------
const S = synth(FILM_FRAMES), { bell, rush, bead, tick } = S;
const B1 = 61.74, boom = (t, level) => S.boom(t, level, B1 * 1.45, B1);
const mode = [71, 75, 78, 83, 87, 90, 95]; // B D# F#, bright enough to stand above the track
const ding = (t, step, level, len = 2.2, pan = 0) => bell(t, mode[step], level, len, pan);

for (let k = 0; k < 8; k += 2) ding(GRID + k * BEAT, [3, 5, 4, 6][k / 2], 0.035, 3, k % 4 === 0 ? -0.3 : 0.3); // dawn, on the beat
for (const c of filmCuts) if (!still(at(c.id)) && c.from && !['hero', 'ending'].includes(c.id)) {
  if (c.entry === 'star') { rush(at(c.id, 8), 0.45, 0.5, 0.2); ding(at(c.id, 9), 5, 0.02, 1.6, 0.2); }
  if (c.entry === 'wipe') rush(at(c.id, 7), 0.4, 0.45, 0.17, 400, 2200, -1);
  if (c.entry === 'cut') rush(at(c.id), 0.6, 0.6, 0.26);
}
rush(at('hero'), 1.4, 0.9, 0.55); boom(at('hero'), 0.3); ding(at('hero', 2), 3, 0.06, 3.4); tick(at('hero', 64), 0.05, 2200);
beats.tabs.forEach((f, i) => { rush(at('tabs', f - 1), 0.16, 0.16, 0.08, 500, 2400, i % 2 ? 1 : -1); tick(at('tabs', f + 4), 0.035, 2300); });
tick(at('search', 34), 0.03, 2500); ding(at('search', 74), 4, 0.05);
beats.prayer.forEach((f, i) => { rush(at('prayer', f - 3), 0.28, 0.16, 0.07, 500, 2600, i % 2 ? 1 : -1); ding(at('prayer', f), i + 1, 0.045, 2, i * 0.15 - 0.3); });
beats.lanterns.forEach((f, i) => ding(at('reminders', f), i + 2, 0.075, 2.8, i * 0.2 - 0.4));
for (let i = 0; i < 40; i++) tick(at('qibla', 6 + (beats.qibla - 8) * ((i + 0.5) / 40) ** 1.25), 0.018 + 0.012 * (i % 4 === 0), 2600);
ding(at('qibla', beats.qibla), 3, 0.12, 3.4); ding(at('qibla', beats.qibla + 3), 5, 0.07, 3, 0.3); boom(at('qibla', beats.qibla), 0.18);
beats.tracks.forEach((f, i) => { bead(at('tracking', f), 2, 0.13); ding(at('tracking', f), i + 1, 0.04, 1.8, i * 0.15 - 0.3); });
beats.dhikr.forEach((f, i) => bead(at('dhikr', f), i, 0.15 + 0.05 * (i / 33))); ding(at('dhikr', beats.dhikr[32]), 3, 0.11, 2.6); ding(at('dhikr', beats.dhikr[32]) + 0.06, 5, 0.05, 2.4, -0.3);
for (let i = 0; i < 4; i++) rush(at('library', 18 + i * 5), 0.14, 0.14, 0.06, 600, 2400, i % 2 ? 1 : -1);
for (let i = 0; i < 20; i++) bead(at('history', 8 + i * 2.85), i, 0.05);
for (let i = 0; i < 30; i++) rush(at('hatim', 34 + i * 2.9), 0.1, 0.12, 0.05, 900, 3800, -1);
[30, 50, 64, 80].forEach((f, i) => ding(at('journey', f), i + 2, 0.06, 2.6, i * 0.2 - 0.3));
beats.checks.forEach((f, i) => { bead(at('checklist', f), i, 0.13); if (i % 2) ding(at('checklist', f), (i + 3) >> 1, 0.03, 1.4); });
laps.forEach((f, i) => ding(at('tawaf', f), i, 0.055 + 0.006 * i, 2.4, i % 2 ? 0.3 : -0.3));
beats.tours.forEach((f, i) => rush(at('tours', f), 0.35, 0.3, 0.12, 300, 1900, i % 2 ? 1 : -1));
[12, 19, 26].forEach((f, i) => bead(at('widgets', f), i * 3, 0.1));
[7, 15, 23, 31, 39].forEach((f, i) => ding(at('languages', f), i + 1, 0.04, 2, i * 0.2 - 0.4));
tick(at('theme', beats.theme - 2), 0.06, 2100); boom(at('theme', beats.theme), 0.24); ding(at('theme', beats.theme + 4), 4, 0.05, 3);
rush(at('ending'), 0.9, 1.1, 0.42); boom(at('ending', 1), 0.3); ding(at('ending', 40), 3, 0.09, 4, -0.2); ding(at('ending', 50), 5, 0.05, 4, 0.2);
S.write('effects.wav', [], 1.7);

// ---------- Mix: the track makes a little room for each effect ----------
const header = readFileSync(local('effects.wav')), fx = new Int16Array(header.buffer.slice(header.byteOffset + 44, header.byteOffset + 44 + N * 4));
const save = (file, value) => {
  const out = Buffer.from(header);
  for (let i = 0; i < N * 2; i++) { const v = value(i), a = Math.abs(v); out.writeInt16LE(Math.round(Math.sign(v) * (a < 0.6 ? a : 0.6 + 0.27 * Math.tanh((a - 0.6) / 0.27)) * 32767), 44 + i * 2); }
  writeFileSync(local(file), out); console.log(`Wrote assets/local/${file}`);
};
const room = new Float32Array(N); let env = 0;
for (let i = 0; i < N; i++) { const v = Math.max(Math.abs(fx[i * 2]), Math.abs(fx[i * 2 + 1])) / 32768; env += (v - env) * (v > env ? 0.002 : 0.00008); room[i] = 1 - 0.28 * Math.min(1, env * 6); }
save('music.wav', (i) => music[i]);
save('film.wav', (i) => music[i] * room[i >> 1] + fx[i] / 32768);
