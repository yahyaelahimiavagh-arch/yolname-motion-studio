// Review sheet of the film (add --test for the 20-second direction test).
// Run: node scripts/look.mjs landscape 30 90 150 [--samples=16] [--scale=0.5] [--cols=3]
import { bundle } from '@remotion/bundler';
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const path = (p) => fileURLToPath(new URL(`../${p}`, import.meta.url));
const args = process.argv.slice(2), opt = (n, d) => Number(args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1] ?? d);
const layouts = args.filter((a) => a === 'landscape' || a === 'portrait'), frames = args.filter((a) => /^\d+$/.test(a)).map(Number);
const inputProps = { samples: opt('samples', 16), sound: false };
if (args.includes('--each')) { // One or more moments of every shot, e.g. --each --ids=tabs,recite --p=0.5,0.9
  const { filmCuts } = await import('../src/config/launch.ts');
  const list = (n, d) => args.find((a) => a.startsWith(`--${n}=`))?.split('=')[1].split(',') ?? d;
  const ids = list('ids', filmCuts.map((c) => c.id));
  for (const c of filmCuts) if (ids.includes(c.id)) for (const q of list('p', ['0.7'])) frames.push(c.from + Math.round(c.length * Number(q)));
}
const serveUrl = await bundle({ entryPoint: path('src/index.ts'), publicDir: path('assets') });
const browser = await openBrowser('chrome', { chromiumOptions: { gl: 'angle' } });
try {
  for (const layout of layouts) {
    const composition = await selectComposition({ serveUrl, id: `${args.includes('--test') ? 'direction' : 'film'}-${layout}`, inputProps, puppeteerInstance: browser });
    const dir = path(`renders/look-${layout}`);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    for (const [i, frame] of frames.entries()) {
      const t = Date.now();
      await renderStill({
        serveUrl, composition, frame, inputProps, output: `${dir}/${String(i).padStart(3, '0')}.png`, puppeteerInstance: browser, scale: opt('scale', 0.5),
        onBrowserLog: (l) => /error|warn/i.test(l.type) && console.log(l.type, l.text.slice(0, 600)),
      });
      console.log(layout, frame, `${Date.now() - t} ms`);
    }
    const cols = opt('cols', layout === 'landscape' ? 3 : 6);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', `${dir}/%03d.png`, '-vf',
      `tile=${cols}x${Math.ceil(frames.length / cols)}:padding=6:color=gray`, '-frames:v', '1', path(`renders/look-${layout}.png`)]);
  }
} finally {
  await browser.close({ silent: true });
}
