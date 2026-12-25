import { Easing } from 'remotion';

/** Colours from the released app's own light and dark themes. */
export const color = {
  lightTop: '#FFFFFF', lightBottom: '#F7F8F9', ink: '#171A1C', muted: '#575F65',
  darkTop: '#080A0D', darkBottom: '#15191D', darkInk: '#FAF7EF', darkMuted: '#C9C7C0',
  gold: '#C7932D', softGold: '#FFE2A0', darkGold: '#F4CA78',
};
export const fontFamily = "Roboto, 'Noto Sans Arabic', sans-serif";

/** The single motion curve used by the whole film. */
export const ease = Easing.bezier(0.16, 1, 0.3, 1);
export const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const TITLE_IN = 12;
export const TITLE_OUT = 8;
export const TRANSITION = 12;
export const DARK_FROM = 3345;

export type Layout = 'landscape' | 'portrait';
export type Side = 'left' | 'right';
