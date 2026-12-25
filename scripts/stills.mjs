// Renders one frame per shot plus transition frames in both layouts, and joins
// them into contact sheets in renders/. For review only.
// Run: npm run stills   (or: node scripts/stills.mjs 240 1525  for given frames)
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const plan = JSON.parse(readFileSync(path('storyboard/scenes.json'), 'utf8'));
const middle = plan.scenes.flatMap((s) => s.shots.map((x) => Math.round(x.from + (x.to - x.from) * 0.6)));
// First and last frames, mid-transitions and the theme change.
const edges = [0, 40, 230, 236, 245, 534, 1078, 1082, 1379, 1382, 1793, 2093, 3115, 3122, 3239, 3242, 3348, 3415, 3479, 3599];
const given = process.argv.slice(2).map(Number);
const sets = given.length ? { custom: given } : { shots: middle, edges };

const serveUrl = await bundle({ entryPoint: path('src/index.ts'), publicDir: path('assets') });
const browser = await openBrowser('chrome');
try {
  for (const layout of ['landscape', 'portrait']) {
    const composition = await selectComposition({ serveUrl, id: `launch-${layout}`, puppeteerInstance: browser });
    for (const [set, frames] of Object.entries(sets)) {
      const dir = path(`renders/stills-${layout}-${set}`);
      rmSync(dir, { recursive: true, force: true });
      mkdirSync(dir, { recursive: true });
      for (const [i, frame] of frames.entries()) {
        await renderStill({ serveUrl, composition, frame, output: `${dir}/${String(i).padStart(3, '0')}.png`, puppeteerInstance: browser, scale: 0.5 });
      }
      const [cols, w] = layout === 'landscape' ? [5, 480] : [10, 240];
      const sheet = path(`renders/sheet-${layout}-${set}.png`);
      execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${dir}/%03d.png`, '-vf',
        `scale=${w}:-2,tile=${cols}x${Math.ceil(frames.length / cols)}:padding=6:color=gray`, '-frames:v', '1', sheet]);
      console.log(`${layout} ${set}: frames ${frames.join(', ')}`);
    }
  }
} finally {
  await browser.close({ silent: true });
}
