import type { Side } from './theme';

type Enter = 'rise' | 'hold' | 'dissolve';
type Exit = 'push' | 'hold' | 'cut' | 'arc' | 'line' | 'dissolve' | 'pullback';

/** Direction for each scene, following the "Out" notes in the storyboard. */
export const sceneMotion: Record<string, { side: Side; enter: Enter; exit: Exit; tilt: number }> = {
  '02': { side: 'right', enter: 'rise', exit: 'push', tilt: 6 },
  '03': { side: 'left', enter: 'dissolve', exit: 'hold', tilt: 0 },
  // The page holds from 03 to 04, so the phone stays on the same side.
  '04': { side: 'left', enter: 'hold', exit: 'cut', tilt: 0 },
  '05': { side: 'right', enter: 'hold', exit: 'arc', tilt: 0 },
  '06': { side: 'left', enter: 'rise', exit: 'line', tilt: 4 },
  '07': { side: 'right', enter: 'rise', exit: 'dissolve', tilt: 0 },
  '08': { side: 'left', enter: 'dissolve', exit: 'dissolve', tilt: 0 },
  '09': { side: 'right', enter: 'rise', exit: 'pullback', tilt: 4 },
  '10': { side: 'right', enter: 'hold', exit: 'cut', tilt: 0 },
  '11': { side: 'left', enter: 'hold', exit: 'dissolve', tilt: 0 },
};

type ShotMotion = {
  /** Default: the first capture that exists. sequence: one after another. row: side by side. */
  mode?: 'sequence' | 'row';
  /** Camera push on the phone: final scale, and height of the point of interest (0–1). */
  push?: { scale: number; y: number };
  /** Where to start in a recording, in seconds. Set when the real capture arrives. */
  startAt?: number;
  speed?: number;
};

/** Keyed by the shot's first frame. Unlisted shots only follow the scene's slow settle. */
export const shotMotion: Record<number, ShotMotion> = {
  240: { push: { scale: 1.08, y: 0.33 } },
  930: { push: { scale: 1.04, y: 0.5 } },
  2460: { mode: 'sequence' },
  2610: { push: { scale: 1.08, y: 0.27 } },
  2940: { push: { scale: 1.08, y: 0.3 } },
  3240: { mode: 'row' },
};
