import { easeInOut, step } from './theme';

/**
 * How each shot arrives, keyed by its first frame.
 * Shots that show Quran, dua or Esmâ text only use calm moves: morph, dissolve, iris.
 */
export type Move = 'cut' | 'iris' | 'whip' | 'up' | 'push' | 'morph' | 'dissolve';
export const moves: Record<number, Move> = {
  0: 'cut', 240: 'iris', 390: 'whip',
  540: 'push', 720: 'morph', 930: 'iris',
  1080: 'dissolve', 1180: 'dissolve', 1280: 'push',
  1380: 'whip', 1530: 'up', 1650: 'iris',
  1800: 'push', 1950: 'up',
  2100: 'whip', 2220: 'morph', 2290: 'up', 2360: 'dissolve',
  2460: 'dissolve', 2610: 'dissolve',
  2760: 'iris', 2860: 'whip', 2940: 'up', 3030: 'push',
  3120: 'iris', 3240: 'up', 3345: 'dissolve', 3420: 'dissolve',
};

/** Frames in which two shots overlap. */
export const OVERLAP = 18;

/** Frame where the app itself turns dark in the theme recording. */
export const THEME_SWITCH = 3388;

/** Night acts: opening, coloured tajweed, the Umrah journey, theme and close. */
const night: [number, number][] = [[0, 240], [930, 1080], [2760, 3120], [THEME_SWITCH, 3600]];
export const isNight = (frame: number) => night.some(([a, b]) => frame >= a && frame < b);

/** 0 = day, 1 = night. Changes across a transition; an iris covers the change itself. */
export const nightAt = (frame: number) => {
  for (const [a, b] of night) {
    for (const [edge, rising] of [[a, true], [b, false]] as const) {
      if (edge === 0 || edge === 3600 || frame < edge || frame >= edge + OVERLAP) continue;
      if (moves[edge] === 'iris') return rising ? 0 : 1;
      const p = step(frame, edge, edge + (edge === THEME_SWITCH ? 7 : OVERLAP), easeInOut);
      return rising ? p : 1 - p;
    }
  }
  return isNight(frame) ? 1 : 0;
};
