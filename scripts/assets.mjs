// Lists which planned captures exist and writes src/config/available-assets.json.
// With --final it fails while any planned capture is missing, so a master
// render can never contain a placeholder.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const plan = JSON.parse(readFileSync(new URL('storyboard/scenes.json', root), 'utf8'));
const final = process.argv.includes('--final');
const problems = [];
const available = {};
const missing = [];

const probe = (file) => {
  const out = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0',
    '-show_entries', 'stream=width,height:format=duration', '-of', 'json', file], { encoding: 'utf8' });
  const { streams: [s], format } = JSON.parse(out);
  return { width: s.width, height: s.height, seconds: Number(format.duration) };
};

const planned = new Set(plan.scenes.flatMap((s) => s.shots.flatMap((x) => x.assets)));
for (const asset of [...planned].sort()) {
  const file = new URL(`assets/${asset}`, root);
  if (!existsSync(file)) { missing.push(asset); continue; }
  available[asset] = {};
  if (/^(screenshots|recordings)\//.test(asset)) {
    const info = probe(fileURLToPath(file));
    if (info.width !== 1080 || info.height !== 2340) {
      problems.push(`${asset} is ${info.width}x${info.height}, expected 1080x2340`);
    }
    if (asset.endsWith('.mp4')) available[asset] = { seconds: info.seconds };
  }
}

writeFileSync(new URL('src/config/available-assets.json', root), JSON.stringify(available, null, 2) + '\n');
console.log(`Assets: ${Object.keys(available).length} of ${planned.size} present`);
problems.forEach((p) => console.log(`WARNING ${p}`));
if (final && (missing.length || problems.length)) {
  console.error(`Final render blocked. Missing:\n  ${missing.join('\n  ') || 'none'}`);
  process.exit(1);
}
