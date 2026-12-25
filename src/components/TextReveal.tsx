import { fitText } from '@remotion/layout-utils';
import { Fragment, type CSSProperties } from 'react';
import { useCurrentFrame } from 'remotion';
import { lengthOf, type Shot } from '../config/film';
import { isNight, nightAt, THEME_SWITCH } from '../config/motion';
import { color, ease, fontFamily, mix, step, useLayout } from '../config/theme';

type RiseProps = { text: string; start: number; gap?: number; style?: CSSProperties };

/** Words rise one after another out of a mask. */
export const RisingWords = ({ text, start, gap = 3, style }: RiseProps) => {
  const f = useCurrentFrame();
  return (
    <span style={style}>
      {text.split(' ').map((w, i) => {
        const p = step(f, start + i * gap, start + i * gap + 18, ease);
        return (
          <Fragment key={i}>
            {i > 0 ? ' ' : ''}
            {/* The padding keeps Turkish accents and descenders inside the mask. */}
            <span style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', padding: '0.12em 0.04em', margin: '-0.12em -0.04em' }}>
              <span style={{ display: 'inline-block', transform: `translateY(${(1 - p) * 118}%)`, opacity: Math.min(1, p * 2) }}>{w}</span>
            </span>
          </Fragment>
        );
      })}
    </span>
  );
};

type Props = {
  shot: Shot;
  /** Side of the phone in landscape. Portrait always places the caption on top. */
  phone?: 'left' | 'right' | 'below';
  start?: number;
  typed?: boolean;
  hideSub?: boolean;
  /** Vertical centre in landscape, as a share of the height. */
  y?: number;
  width?: number;
};

export const TextReveal = ({ shot, phone = 'right', start = 8, typed = false, hideSub = false, y = 0.47, width }: Props) => {
  const f = useCurrentFrame();
  const { W, H, portrait } = useLayout();
  const length = lengthOf(shot);
  // A caption keeps its own shot's tone, except where the theme changes mid-shot.
  const changes = shot.from < THEME_SWITCH && shot.to >= THEME_SWITCH;
  const night = changes ? nightAt(shot.from + f) > 0.5 : isNight(shot.from);
  const out = step(f, length - 10, length - 1);
  const top = portrait || phone === 'below';
  const w = portrait ? W - 144 : top ? W - 280 : (width ?? 800);
  const base = portrait ? (shot.note ? 70 : 82) : 96;
  const size = top ? Math.min(base, fitText({ text: shot.title, withinWidth: w, fontFamily: 'Roboto', fontWeight: 800 }).fontSize) : base;
  const place: CSSProperties = portrait
    ? { left: 72, bottom: H - (shot.note ? 346 : 326) }
    : top ? { left: 140, top: 92 } : { left: phone === 'right' ? 140 : 980, top: H * y, translate: '0 -50%' };
  const rule = step(f, start - 4, start + 18);
  const soft = step(f, start + 10, start + 26);
  const shown = Math.round(mix(0, shot.title.length, step(f, start, start + 38, (t) => t)));
  const subStyle: CSSProperties = { color: night ? color.darkMuted : color.muted, opacity: soft, transform: `translateY(${(1 - soft) * 16}px)` };
  return (
    <div lang="tr" style={{ position: 'absolute', width: w, fontFamily, color: night ? color.darkInk : color.ink, textAlign: top ? 'center' : 'left', opacity: 1 - out, transform: `translateY(${-out * 18}px)`, ...place }}>
      {top ? null : <div style={{ width: 84 * rule, height: 5, borderRadius: 3, background: night ? color.darkGold : color.gold, marginBottom: 30 }} />}
      <div style={{ fontSize: size, lineHeight: 1.12, fontWeight: 800, letterSpacing: '-0.02em', textWrap: 'balance', whiteSpace: top ? 'nowrap' : 'normal' }}>
        {typed ? (
          <>
            {shot.title.slice(0, shown)}
            <span style={{ opacity: Math.floor(f / 8) % 2 || shown < shot.title.length ? 1 : 0, color: color.gold, fontWeight: 400 }}>|</span>
            <span style={{ opacity: 0 }}>{shot.title.slice(shown)}</span>
          </>
        ) : <RisingWords text={shot.title} start={start} />}
      </div>
      {shot.sub && !hideSub ? <div style={{ fontSize: portrait ? 40 : 42, lineHeight: 1.35, marginTop: portrait ? 8 : 22, ...subStyle }}>{shot.sub}</div> : null}
      {shot.note ? <div style={{ fontSize: portrait ? 29 : 30, lineHeight: 1.3, marginTop: portrait ? 6 : 38, ...subStyle }}>{shot.note}</div> : null}
    </div>
  );
};
