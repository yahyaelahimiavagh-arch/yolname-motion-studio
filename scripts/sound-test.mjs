// Composes the sound of the direction test from pure synthesis: no samples, no
// recordings, no borrowed melody. Every value below is original and editable.
// Under the Quran page everything falls back to a barely audible breath of air.
// Run: npm run sound:test   Output: assets/local/direction-test.wav (48 kHz stereo)
import { dhikrTaps, QIBLA_FOUND, rowLands, testCuts, TEST_FRAMES } from '../src/config/direction-test.ts';
import { synth } from './synth.mjs';

const cut = Object.fromEntries(testCuts.map((c) => [c.id, c]));
const at = (id, f = 0) => (cut[id].from + f) / 30;
const { pad, bell, rush, boom, bead, tick, air, put, write, TAU } = synth(TEST_FRAMES);

// 1 Dawn: a low open fifth, light growing on top of it.
pad(0, 4.1, [38, 45, 50], 0.17); pad(1.1, 3.0, [57, 64], 0.085, 1.2);
bell(at('opening', 10), 69, 0.045, 4); bell(at('opening', 47), 74, 0.05, 4, 0.3);
rush(at('hero'), 1.15, 0.9, 0.62);
// 2 The phone arrives.
boom(at('hero'), 0.5); pad(at('hero') - 0.2, 3.3, [34, 46, 53, 60, 62], 0.2);
put(at('hero', 12), 0.5, (x) => Math.sin(TAU * (500 + 900 * x) * x) * Math.sin(Math.PI * Math.min(1, x / 0.5)) ** 2, 0.03, 0.1, 0.7);
tick(at('hero', 40), 0.05, 2200); rush(at('prayer'), 0.5, 0.6, 0.3, 300, 2000, -1);
// 3 Day: warm and open, one light touch for each prayer time.
pad(at('prayer') - 0.3, 3.7, [41, 53, 57, 60, 67], 0.18, 1.1);
rowLands.forEach((f, i) => { rush(at('prayer', f - 3), 0.28, 0.16, 0.085, 500, 2600, i % 2 ? 1 : -1); bell(at('prayer', f), [65, 69, 72, 74, 77][i], 0.05, 2.2, i * 0.15 - 0.3); });
rush(at('qibla'), 0.5, 0.7, 0.32);
// 4 The ring turns, slows and finds its direction.
pad(at('qibla') - 0.3, 3.2, [43, 50, 58, 62, 69], 0.17);
for (let i = 0; i < 26; i++) tick(at('qibla', 4 + 40 * ((i + 0.5) / 26) ** 1.25), 0.02 + 0.012 * (i % 4 === 0), 2600);
bell(at('qibla', QIBLA_FOUND), 74, 0.13, 3.4); bell(at('qibla', QIBLA_FOUND + 2), 81, 0.07, 3, 0.3); boom(at('qibla', QIBLA_FOUND), 0.2, 60, 49);
rush(at('dhikr'), 0.45, 0.4, 0.2);
// 5 One bead for every real tap of the counter.
pad(at('dhikr') - 0.2, 2.9, [38, 50, 57, 64], 0.13);
dhikrTaps.forEach((f, i) => bead(at('dhikr', f), i, 0.15 + 0.05 * (i / 33)));
bell(at('dhikr', dhikrTaps[32]), 69, 0.11, 2.6); bell(at('dhikr', dhikrTaps[32]) + 0.06, 76, 0.05, 2.4, -0.3);
// 6 Quran: no music, only a trace of air.
air(at('quran') - 0.2, 2.7, 0.09);
// 7 Return to the light: the opening fifth, now resolved.
rush(at('ending'), 0.35, 1.1, 0.42); boom(at('ending', 1), 0.5); pad(at('ending') - 0.05, 3.55, [38, 45, 50, 57, 62, 66], 0.24, 1.1);
bell(at('ending', 24), 74, 0.12, 3, -0.2); bell(at('ending', 30), 78, 0.07, 3, 0.2); bell(at('ending', 42), 81, 0.07, 2.8, 0);

write('direction-test.wav', [[at('quran'), at('ending')]]);
