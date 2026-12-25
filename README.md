# Yolnâme Motion Studio

<p align="center">
  <a href="https://youtu.be/B5PUO5SFn58"><img src="docs/media/yolname-film-preview.webp" width="300" alt="Short preview of the Yolnâme launch film"></a>
</p>

<p align="center">
  <b><a href="https://youtu.be/B5PUO5SFn58">▶ Watch the launch film on YouTube</a></b><br>
  <a href="https://elahimiavagh.com/yolname/">Download page</a> ·
  <a href="https://play.google.com/store/apps/details?id=com.elahimiavagh.yolname">Google Play</a>
</p>

A standalone production workspace for Yolnâme's cinematic product launch film and feature showcases.

## First production
- Duration: exactly 120 seconds (3,600 frames at 30 fps).
- Outputs: 1920×1080 horizontal master and separately composed 1080×1920 vertical master.
- Proposed implementation: Remotion, React, TypeScript, FFmpeg.
- Source of truth: verified features and real screen captures from the released Yolnâme application.

## Start here
1. Read [CLAUDE.md](CLAUDE.md).
2. Complete [asset checklist](assets/README.md) using the released app.
3. Verify the [storyboard](storyboard/launch-film.md) against the actual release before producing footage.
4. Implement and render the independent motion project following the production gates.

## Build and render
Needs Node 20 or newer, with FFmpeg and FFprobe on the PATH. The first render downloads Chrome Headless Shell (about 131 MB).

| Command | Result |
| --- | --- |
| `npm ci` | Install the exact locked versions |
| `npm run media` | Prepare the owner's original captures into `assets/local/` (needed before any render) |
| `npm run check` | Rebuild the storyboard and check types |
| `npm run stills` | Review sheets of every shot in `renders/` |
| `npm run draft:landscape`, `npm run draft:portrait` | Fast half-size drafts |
| `npm run render:landscape`, `npm run render:portrait` | Full-size renders of the first 2D draft |
| `npm run film:landscape`, `npm run film:portrait` | The 120-second film, full size with sound (needs a graphics card, about an hour each). It renders in parts; run it again to continue after an interruption, or add `-- --fresh` after changing the film |
| `npm run sound` | Mix the licensed track with our effects into `assets/local/`: `film.wav`, `music.wav`, `effects.wav` (needs Node 24, FFmpeg and the track named in [assets/audio/LICENSES.md](assets/audio/LICENSES.md)) |
| `npm run look -- landscape 30 160` | Review sheet of single frames of the film (`--each` for every shot, `--test` for the direction test) |
| `npm run test:landscape`, `npm run test:portrait` | The 20-second creative direction test (needs a graphics card) |

- Creative direction and asset coverage: [docs/P02-creative-direction.md](docs/P02-creative-direction.md). 3D scenes: `src/cine/`.
- Film order, timing and words: `src/config/launch.ts`. Captions come from `storyboard/scenes.json`, the approved plan.
- First 2D draft, kept for reference: `src/config/motion.ts`, `src/scenes/`.
- A version without sound: `ffmpeg -i renders/yolname-film-landscape.mp4 -an -c:v copy silent.mp4`.
- `npm run media` reads the photos, the recording and `app-icon.png` from the parent folder, or from a folder given after `--`. Its output is ignored by Git, because this repository is public.

## Licences
- **Remotion** is not open source. Its free licence covers individuals and teams of up to 3 people. Everyone who owns or operates this project counts, so a larger organisation taking over the code needs a paid licence. Receiving only finished videos does not count. See the [Remotion licence](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
- **three.js** uses the MIT licence.
- **Marcellus**, **Roboto** and **Noto Sans Arabic** use the SIL Open Font License 1.1.

## Status
The 120-second launch film is finished and [published on YouTube](https://youtu.be/B5PUO5SFn58). Yolnâme is [available on Google Play](https://play.google.com/store/apps/details?id=com.elahimiavagh.yolname). Original captures, full-size renders and audio are not in this repository; the preview above is a short silent excerpt.

The app source and its deployment must not be modified by this project. Keep personal data, device notifications, credentials, unlicensed media and unpublished assets out of the repository.
