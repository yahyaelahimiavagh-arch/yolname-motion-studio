// The two text movements of the film.
import type { CSSProperties } from 'react';
import { useCurrentFrame } from 'remotion';
import { ease, easeInOut, step } from '../config/theme';

type LettersProps = { text: string; at: number; out?: number; size: number; color: string; spread?: number; style?: CSSProperties };
/** Letters arrive one by one out of a soft blur. */
export const Letters = ({ text, at, out = 9999, size, color, spread = 1.1, style }: LettersProps) => {
  const f = useCurrentFrame(), gone = step(f, out, out + 9, easeInOut);
  return (
    <div style={{ fontFamily: 'Marcellus', fontSize: size, lineHeight: 1.12, color, whiteSpace: 'nowrap', opacity: 1 - gone, filter: gone > 0 ? `blur(${gone * 14}px)` : undefined, letterSpacing: `${0.05 - step(f, at, at + 60, ease) * 0.04}em`, ...style }}>
      {[...text].map((c, i) => {
        const p = step(f, at + i * spread, at + i * spread + 16);
        return <span key={i} style={{ display: 'inline-block', whiteSpace: 'pre', opacity: p, transform: `translateY(${(1 - p) * 0.42}em)`, filter: p < 1 ? `blur(${(1 - p) * 12}px)` : undefined }}>{c}</span>;
      })}
    </div>
  );
};
type LineProps = { text: string; at: number; out?: number; size: number; color: string; weight?: number; style?: CSSProperties };
/** A quiet supporting line. */
export const Line = ({ text, at, out = 9999, size, color, weight = 400, style }: LineProps) => {
  const f = useCurrentFrame(), p = step(f, at, at + 18), gone = step(f, out, out + 9, easeInOut);
  return <div style={{ fontFamily: 'Roboto', fontWeight: weight, fontSize: size, lineHeight: 1.35, color, opacity: p * (1 - gone), transform: `translateY(${(1 - p) * 18}px)`, ...style }}>{text}</div>;
};
