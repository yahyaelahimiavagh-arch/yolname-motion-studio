// Original instruments, built from sine waves and filtered noise only:
// no samples, no recordings, no borrowed melody.
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const synth = (frames) => {
  const SR = 48000, N = Math.round((frames / 30) * SR), TAU = Math.PI * 2;
  const dry = [new Float64Array(N), new Float64Array(N)], wet = [new Float64Array(N), new Float64Array(N)];
  let seed = 11;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 1073741823.5 - 1; };
  const midi = (m) => 440 * 2 ** ((m - 69) / 12);
  const smooth = (x) => { const c = Math.min(1, Math.max(0, x)); return c * c * (3 - 2 * c); };
  /** Adds a mono sound: time, length, sample function, level, pan, reverb send. */
  const put = (t, len, fn, level, pan = 0, send = 0.3) => {
    const a = Math.max(0, Math.round(t * SR)), n = Math.min(N - a, Math.round(len * SR));
    const l = Math.cos(((pan + 1) * Math.PI) / 4) * level, r = Math.sin(((pan + 1) * Math.PI) / 4) * level;
    for (let i = 0; i < n; i++) { const v = fn(i / SR, i); dry[0][a + i] += v * l; dry[1][a + i] += v * r; wet[0][a + i] += v * l * send; wet[1][a + i] += v * r * send; }
  };

  /** Soft string-like pad: a few detuned partials that open and close slowly. */
  const pad = (t, len, notes, level, bright = 1) => notes.forEach((m, k) => {
    for (const d of [-0.07, 0.06]) {
      const f = midi(m + d), p = Math.abs(rnd()) * TAU;
      put(t, len, (x) => {
        const env = smooth(x / 0.9) * smooth((len - x) / 1.1), open = 0.55 + 0.45 * Math.sin(x * 0.9 + p);
        let v = 0;
        for (let h = 1; h <= 6; h++) v += Math.sin(TAU * f * h * x + p * h) * Math.exp(-(h - 1) * (1.05 / bright) * (1.25 - open * 0.5)) / h;
        return v * env;
      }, (level * 0.36) / Math.sqrt(notes.length), (d > 0 ? 1 : -1) * (0.25 + k * 0.1), 0.55);
    }
  });
  /** Warm glass bell. */
  const bell = (t, m, level, len = 3.5, pan = 0) => put(t, len, (x) => {
    const f = midi(m);
    return [[1, 1, 1.5], [2.001, 0.4, 2.2], [2.99, 0.2, 3.4], [4.21, 0.09, 5.5]].reduce((v, [h, a, d]) => v + Math.sin(TAU * f * h * x) * a * Math.exp(-x * d), 0) * smooth(x / 0.006);
  }, level, pan, 0.8);
  /** Air that rises and passes at time `t`. */
  const rush = (t, rise, fall, level, low = 300, high = 2600, dir = 1) => {
    let a = 0, b = 0;
    put(t - rise, rise + fall, (x) => {
      const p = x < rise ? (x / rise) ** 2.6 : Math.exp(-(x - rise) * (3.2 / fall)) * smooth((rise + fall - x) / 0.12);
      const f = low + (high - low) * p, k = Math.min(0.9, (TAU * f) / SR);
      a += k * (rnd() - a); b += k * (a - b);
      return (b - 0.35 * a * 0.4) * p;
    }, level, 0.25 * dir, 0.4);
  };
  const boom = (t, level, from = 74, to = 41) => put(t, 2.2, (x) => Math.sin(TAU * (to * x + ((from - to) / 9) * (1 - Math.exp(-9 * x)))) * Math.exp(-x * 2) * smooth(x / 0.008), level, 0, 0.12);
  /** Two beads touching: short wooden and glassy resonances. */
  const bead = (t, k, level) => put(t, 0.16, (x) => (
    Math.sin(TAU * (1450 + k * 9) * x) * Math.exp(-x * 58) + Math.sin(TAU * (2630 + k * 14) * x) * 0.5 * Math.exp(-x * 85) + Math.sin(TAU * 610 * x) * 0.5 * Math.exp(-x * 48) + rnd() * 0.4 * Math.exp(-x * 420)
  ) * smooth(x / 0.0008), level, 0.15 * (k % 2 ? 1 : -1), 0.22);
  const tick = (t, level, f = 3100) => put(t, 0.06, (x) => (Math.sin(TAU * f * x) + 0.5 * Math.sin(TAU * f * 1.51 * x)) * Math.exp(-x * 130), level, 0.2, 0.2);

  /** Soft plucked tone, between a harp and a small drum. */
  const pluck = (t, m, level, pan = 0) => put(t, 1.5, (x) => {
    const f = midi(m);
    return (Math.sin(TAU * f * x) * Math.exp(-x * 3.4) + 0.42 * Math.sin(TAU * f * 2 * x) * Math.exp(-x * 6) + 0.12 * Math.sin(TAU * f * 3.01 * x) * Math.exp(-x * 11)) * smooth(x / 0.004);
  }, level, pan, 0.5);
  /** A trace of air. */
  const air = (t, len, level) => { let q = 0; put(t, len, (x) => { q += 0.02 * (rnd() - q); return q * smooth(x / 0.6) * smooth((len - x) / 0.6); }, level, 0, 0.3); };
  /** Adds the hall and writes the file. `quiet` lists passages (seconds) that must stay still. */
  const write = (file, quiet, gain = 1.9) => {
    // Hall: eight cross-fed delay lines with soft damping.
    const lines = [1687, 1931, 2251, 2503, 2837, 3203, 3571, 3947].map((n) => new Float64Array(n * 2)), damp = new Float64Array(8);
    const out = [new Float64Array(N), new Float64Array(N)], o = new Float64Array(8);
    for (let i = 0; i < N; i++) {
      let sum = 0;
      for (let k = 0; k < 8; k++) { const l = lines[k]; damp[k] += 0.42 * (l[i % l.length] - damp[k]); o[k] = damp[k]; sum += o[k]; }
      for (let k = 0; k < 8; k++) { const l = lines[k]; l[i % l.length] = (o[k] - sum / 4) * 0.86 + wet[k % 2][i]; }
      out[0][i] = dry[0][i] + (o[0] + o[2] - o[5] + o[6]) * 0.34; out[1][i] = dry[1][i] + (o[1] + o[3] - o[4] + o[7]) * 0.34;
    }
    const pcm = Buffer.alloc(44 + N * 4);
    pcm.write('RIFF', 0); pcm.writeUInt32LE(36 + N * 4, 4); pcm.write('WAVEfmt ', 8); pcm.writeUInt32LE(16, 16); pcm.writeUInt16LE(1, 20); pcm.writeUInt16LE(2, 22);
    pcm.writeUInt32LE(SR, 24); pcm.writeUInt32LE(SR * 4, 28); pcm.writeUInt16LE(4, 32); pcm.writeUInt16LE(16, 34); pcm.write('data', 36); pcm.writeUInt32LE(N * 4, 40);
    for (let i = 0; i < N; i++) {
      // The hall must not ring on over the quiet pages.
      let hush = 1;
      for (const [from, to] of quiet) { const q0 = from * SR, q1 = to * SR; if (i > q0 && i < q1) hush = 1 - 0.8 * smooth((i - q0) / (SR * 0.7)) * smooth((q1 - i) / (SR * 0.4)); }
      const edge = smooth(i / (SR * 0.05)) * smooth((N - i) / (SR * 0.45));
      for (let c = 0; c < 2; c++) pcm.writeInt16LE(Math.round(Math.tanh(out[c][i] * hush * edge * gain) * 0.89 * 32767), 44 + i * 4 + c * 2);
    }
    writeFileSync(fileURLToPath(new URL(`../assets/local/${file}`, import.meta.url)), pcm);
    console.log(`Wrote assets/local/${file}`);
  };
  return { pad, bell, rush, boom, bead, tick, pluck, air, put, write, TAU };
};
