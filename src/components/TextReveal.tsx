import { fitText } from '@remotion/layout-utils';
import { Fragment, type CSSProperties } from 'react';
import { interpolate, useCurrentFrame } from 'remotion';
import type { Shot } from '../config/film';
import { clamp, color, ease, fontFamily, TITLE_IN, TITLE_OUT, type Layout } from '../config/theme';

type Props = { shot: Shot; layout: Layout; dark?: boolean; style: CSSProperties; width: number };

/** Title, supporting line and optional note. Place it in a Sequence that starts with the shot. */
export const TextReveal = ({ shot, layout, dark = false, style, width }: Props) => {
  const frame = useCurrentFrame();
  const length = shot.to - shot.from + 1;
  const portrait = layout === 'portrait';
  const part = (delay: number): CSSProperties => {
    const p = interpolate(frame, [delay, delay + TITLE_IN], [0, 1], { ...clamp, easing: ease });
    const out = interpolate(frame, [length - TITLE_OUT, length - 1], [1, 0], clamp);
    return { opacity: p * out, transform: `translateY(${(1 - p) * (portrait ? 14 : 26)}px)` };
  };
  const base = portrait ? (shot.note ? 68 : 76) : 84;
  // Portrait titles stay on one line so they never reach the phone.
  const size = portrait
    ? Math.min(base, fitText({ text: shot.title, withinWidth: width, fontFamily: 'Roboto', fontWeight: 800 }).fontSize)
    : base;
  const soft = dark ? color.darkMuted : color.muted;
  return (
    <div style={{ fontFamily, color: dark ? color.darkInk : color.ink, width, textAlign: portrait ? 'center' : 'left', ...style }}>
      <div lang="tr" style={{ ...part(0), fontSize: size, lineHeight: 1.12, fontWeight: 800, whiteSpace: portrait ? 'nowrap' : 'normal', textWrap: 'balance' }}>
        {shot.title}
      </div>
      {shot.sub ? (
        <div lang="tr" style={{ ...part(4), fontSize: portrait ? 38 : 40, lineHeight: 1.35, marginTop: portrait ? 8 : 20, color: soft }}>
          {shot.sub.split(' · ').map((n, i) => (
            <Fragment key={n}>{i > 0 ? ' · ' : ''}<bdi>{n}</bdi></Fragment>
          ))}
        </div>
      ) : null}
      {shot.note ? (
        <div lang="tr" style={{ ...part(4), fontSize: portrait ? 28 : 30, lineHeight: 1.3, marginTop: portrait ? 6 : 36, color: soft }}>
          {shot.note}
        </div>
      ) : null}
    </div>
  );
};
