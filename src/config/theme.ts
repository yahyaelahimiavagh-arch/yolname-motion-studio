import { Easing, interpolate, useVideoConfig } from 'remotion';

/** Colours from the released app's own light and dark themes. */
export const color = {
  lightTop: '#FFFFFF', lightBottom: '#F3F1EC', ink: '#171A1C', muted: '#575F65',
  darkTop: '#080A0D', darkBottom: '#15191D', darkInk: '#FAF7EF', darkMuted: '#C9C7C0',
  gold: '#C7932D', softGold: '#FFE2A0', darkGold: '#F4CA78',
};
export const fontFamily = "Roboto, 'Noto Sans Arabic', sans-serif";

export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const easeInOut = Easing.bezier(0.65, 0, 0.2, 1);
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

/** 0 to 1 between two frames. */
export const step = (f: number, a: number, b: number, easing = ease) =>
  interpolate(f, [a, b], [0, 1], { ...clamp, easing });
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

export type Layout = 'landscape' | 'portrait';
export const useLayout = () => {
  const { width: W, height: H } = useVideoConfig();
  const portrait = H > W;
  /** Picks the landscape or the portrait value. */
  const pick = <T,>(l: T, p: T): T => (portrait ? p : l);
  return { W, H, portrait, pick };
};
