// Live progress of scripts/render-film.mjs. Only reads files, so it can be closed at any time.
// Run: node scripts/progress.mjs [--once]
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../renders/', import.meta.url)), TOTAL = 3600, PART = 300;
/** Frames already encoded in the part being rendered now. */
const current = () => {
  try {
    const dirs = readdirSync(tmpdir()).filter((x) => x.startsWith('react-motion-render')).map((x) => join(tmpdir(), x, 'pre-encode.mp4')).filter(existsSync);
    const file = dirs.sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0];
    if (!file || Date.now() - statSync(file).mtimeMs > 120000) return 0;
    const b = readFileSync(file); let i = 0, n = 0;
    while (i + 8 <= b.length) { const size = b.readUInt32BE(i); if (b.toString('latin1', i + 4, i + 8) === 'mdat') { i += size === 1 ? 16 : 8; break; } if (!size) return 0; i += size; }
    while (i + 6 < b.length) { const l = b.readUInt32BE(i), t = b[i + 4] & 31; if (!l) break; if ((t === 1 || t === 5) && b[i + 5] & 128) n++; i += 4 + l; }
    return Math.min(PART, n);
  } catch { return 0; }
};
const start = Date.now(); let first = null;
const show = () => {
  let busy = true, sum = 0; const lines = [];
  for (const layout of ['landscape', 'portrait']) {
    const dir = join(root, `parts-${layout}`), parts = existsSync(dir) ? readdirSync(dir).filter((f) => /^\d{4}\.mp4$/.test(f)).length : 0;
    let frames = parts * PART;
    if (frames < TOTAL && busy) { frames += current(); busy = false; }
    sum += frames; const p = frames / TOTAL;
    lines.push(`  ${layout.padEnd(10)} ${'█'.repeat(Math.round(p * 30)).padEnd(30, '░')} ${(p * 100).toFixed(1).padStart(5)}%   ${String(frames).padStart(4)} / ${TOTAL} frames   part ${Math.min(12, parts + 1)} of 12`);
  }
  first ??= sum;
  const min = (Date.now() - start) / 60000, rate = min > 1 && sum > first ? (sum - first) / min : 0;
  const left = sum >= TOTAL * 2 ? 'Finished' : rate ? `About ${Math.round((TOTAL * 2 - sum) / rate)} minutes left` : 'Measuring the speed...';
  if (!process.argv.includes('--once')) console.clear();
  console.log(`\n  YOLNAME  -  120-second film\n\n${lines.join('\n')}\n\n  ${left}      ${new Date().toLocaleTimeString('en-GB')}\n`);
  return sum >= TOTAL * 2;
};
if (!show() && !process.argv.includes('--once')) { const t = setInterval(() => show() && clearInterval(t), 5000); }
