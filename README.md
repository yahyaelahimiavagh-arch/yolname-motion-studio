# Yolnâme Motion Studio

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
| `npm run check` | Rebuild the storyboard, list captures, check types |
| `npm run stills` | Review sheets of every shot in `renders/` |
| `npm run draft:landscape`, `npm run draft:portrait` | Half-size drafts; missing captures show as striped placeholders |
| `npm run render:landscape`, `npm run render:portrait` | Full-size masters; these stop if any planned capture is missing or the wrong size |

- Timing, captions and asset names: `storyboard/scenes.json`, the approved plan.
- Camera moves and recording start points: `src/config/motion.ts`.
- Captures: put them in `assets/` with the names in the [capture manifest](docs/P01-capture-manifest.md).

## Licences
- **Remotion** is not open source. Its free licence covers individuals and teams of up to 3 people. Everyone who owns or operates this project counts, so a larger organisation taking over the code needs a paid licence. Receiving only finished videos does not count. See the [Remotion licence](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
- **Roboto** and **Noto Sans Arabic** use the SIL Open Font License 1.1.

## Status
P01 and P02 are approved. The P03 project renders both layouts with placeholders. No app captures, brand files, audio or final video are included yet.

The app source and its deployment must not be modified by this project. Keep personal data, device notifications, credentials, unlicensed media and unpublished assets out of the repository.
