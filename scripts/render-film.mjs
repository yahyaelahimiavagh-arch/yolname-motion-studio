// Renders the 120-second film in parts of 10 seconds, then joins them with the sound.
// Finished parts are kept: after an interruption, run the same command again and it continues.
// After changing the film, start clean with --fresh.
// Run: node scripts/render-film.mjs landscape portrait [--fresh]
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const args = process.argv.slice(2), PART = 300;
const layouts = ['landscape', 'portrait'].filter((l) => args.includes(l));
if (!layouts.length) throw new Error('Name a layout: landscape, portrait');
const inputProps = { samples: 64, sound: false }, chromiumOptions = { gl: 'angle' };
const serveUrl = await bundle({ entryPoint: path('src/index.ts'), publicDir: path('assets') });

for (const layout of layouts) {
  const dir = path(`renders/parts-${layout}`);
  if (args.includes('--fresh')) rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const composition = await selectComposition({ serveUrl, id: `film-${layout}`, inputProps, chromiumOptions });
  const total = composition.durationInFrames, parts = [];
  for (let from = 0; from < total; from += PART) {
    const to = Math.min(total, from + PART) - 1, name = `${String(from).padStart(4, '0')}.mp4`, done = `${dir}/${name}`;
    parts.push(name);
    if (existsSync(done)) continue;
    const t = Date.now(), output = `${dir}/unfinished.mp4`;
    for (let attempt = 1; ; attempt++) {
      try {
        await renderMedia({
          serveUrl, composition, inputProps, chromiumOptions, frameRange: [from, to], outputLocation: output, codec: 'h264', crf: 16, imageFormat: 'png',
          pixelFormat: 'yuv420p', colorSpace: 'bt709', muted: true, concurrency: 4, overwrite: true, logLevel: 'error', timeoutInMilliseconds: 180000,
        });
        break;
      } catch (e) {
        if (attempt === 3) throw e;
        console.log(`${layout} ${from}-${to}: attempt ${attempt} failed, trying again (${String(e.message).slice(0, 120)})`);
      }
    }
    renameSync(output, done);
    console.log(`${layout} ${from}-${to} done in ${((Date.now() - t) / 60000).toFixed(1)} min`);
  }
  writeFileSync(`${dir}/list.txt`, parts.map((p) => `file '${p}'`).join('\n'));
  const film = path(`renders/yolname-film-${layout}.mp4`);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', `${dir}/list.txt`, '-i', path('assets/local/film.wav'),
    '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', film]);
  console.log(`Wrote ${film}`);
}
