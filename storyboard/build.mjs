// Validates scenes.json, then writes launch-film.md and preview.html.
// Run: node storyboard/build.mjs   (no dependencies)
import { readFileSync, writeFileSync } from 'node:fs';

const at = (p) => new URL(p, import.meta.url);
const plan = JSON.parse(readFileSync(at('scenes.json'), 'utf8'));
const manifest = readFileSync(at('../docs/P01-capture-manifest.md'), 'utf8');
const fail = (m) => { throw new Error(m); };

let next = 0;
const covered = new Set();
const shots = plan.scenes.flatMap((s) => s.shots.map((x) => ({ ...x, scene: s })));
for (const x of shots) {
  if (x.from !== next) fail(`Gap or overlap at frame ${x.from}, expected ${next}`);
  if (x.to < x.from) fail(`Empty shot at ${x.from}`);
  if (!['retake', 'pending', 'brand'].includes(x.status)) fail(`Bad status at ${x.from}`);
  next = x.to + 1;
  x.features.forEach((f) => covered.add(f));
  for (const a of x.assets) {
    if (!/^(screenshots|recordings)\//.test(a)) continue;
    const name = a.split('/')[1];
    if (!manifest.includes(`| ${name} | A |`)) fail(`${name} is not a priority A capture`);
  }
}
if (next !== plan.totalFrames) fail(`Total is ${next}, expected ${plan.totalFrames}`);
for (let i = 1; i <= 24; i++) {
  const id = `F${String(i).padStart(2, '0')}`;
  if (!covered.has(id)) fail(`${id} has no shot`);
}

const label = { retake: 'Verified, retake needed', pending: '**PENDING capture**', brand: 'Brand file needed' };
const sec = (f) => (f / plan.fps).toFixed(1);
const pending = shots.filter((x) => x.status === 'pending');
const md = `# Launch film – storyboard (P02)

<!-- Generated from scenes.json by build.mjs. Edit scenes.json, not this file. -->

**Status:** approved and locked by the owner on 25 December 2026. Changes need the owner's agreement. No implementation has started.
**Timing:** ${plan.totalFrames} frames at ${plan.fps} fps, exactly ${plan.totalFrames / plan.fps} seconds. Frame ranges are inclusive.
**Language:** Turkish, confirmed by the owner. The captions below are approved.
**Features:** all of F01–F24, from the [locked inventory](../docs/P01-feature-inventory.md).
**Preview:** open [preview.html](preview.html) in any browser.

> **Draft 1 note:** timing and captions below are used unchanged. At the owner's request, the first full draft uses the existing captures and typographic shots instead of waiting for retakes, and adds night scenes and richer camera moves. Where the action notes below differ, the code in \`src/scenes/\` is current.

## Capture status

- **Verified, retake needed:** the feature was seen in the 25 December captures; a clean capture is still required.
- **PENDING capture:** never seen in a capture. The shot stays empty until a real capture proves it. If the feature does not work as described, the shot is removed and its frames go to its neighbour.

Pending: ${pending.map((x) => `${x.features.join(', ')} (${x.from}–${x.to})`).join('; ')}.

## Art direction

- **Light:** white to \`#F7F8F9\` background, soft shadow under the phone, one warm gold light from the upper left. The film turns dark once, for the theme shot, and closes on that dark background.
- **Colour:** titles \`#171A1C\` on light, \`#FAF7EF\` on dark. Gold \`#C7932D\` is for lines and accents, not small text.
- **Type:** Roboto, matching the app. Title bold, supporting line regular; at most two lines on screen, plus the prayer-time note.
- **Phone:** one neutral dark frame throughout. Tilt never exceeds 6°, and is 0° whenever Quran, dua or Esmâ text is shown.
- **Motion:** one ease-out curve. Titles enter over 12 frames and leave over 8. No glitter, particles or invented religious imagery.
- **Transitions:** happen inside the last 12 frames of a scene, so scenes never overlap and the total stays exact.

## Layouts

| | Landscape 1920×1080 | Portrait 1080×1920 |
| --- | --- | --- |
| Phone | 920 px high, right of centre, alternating sides by scene | 1340 px high, centred, lower part of the frame |
| Text | Opposite the phone, title 84 px, line 40 px | Above the phone, title 76 px, line 38 px |
| Safe margin | 96 px on every side | 72 px at the sides, 160 px top, 220 px bottom |

Each layout is composed separately; portrait is not a crop of landscape.

## Scenes
${plan.scenes.map((s) => {
  const a = s.shots[0].from, b = s.shots.at(-1).to;
  return `
### ${s.id} – ${s.title} (${sec(a)}–${sec(b + 1)} s, ${b - a + 1} frames)

| Frames | Length | Title / line | Action | Assets | Features | Status |
| --- | ---: | --- | --- | --- | --- | --- |
${s.shots.map((x) => `| ${x.from}–${x.to} | ${x.to - x.from + 1} | ${[x.title && `**${x.title}**`, x.sub, x.note && `Note: ${x.note}`].filter(Boolean).join('<br>') || '–'} | ${x.action} | ${x.assets.map((y) => `\`${y}\``).join('<br>')} | ${x.features.join(', ') || '–'} | ${label[x.status]} |`).join('\n')}

**Out:** ${s.transition}.
`; }).join('')}
## Sound

Planned as a complete film without sound. Optional music must be original or licensed. Recitation audio from the app is not used.

## Needed before P03

1. Approval for Remotion to use a local Chromium process when rendering.
2. The priority A captures and brand files in the [capture manifest](../docs/P01-capture-manifest.md), plus the official Google Play badge.
`;
writeFileSync(at('launch-film.md'), md);

const data = JSON.stringify(plan).replace(/</g, '\\u003c');
const html = readFileSync(at('preview.template.html'), 'utf8').replace('__PLAN__', () => data);
writeFileSync(at('preview.html'), html);
console.log(`OK: ${plan.scenes.length} scenes, ${shots.length} shots, ${next} frames, ${covered.size} features, ${pending.length} pending`);
