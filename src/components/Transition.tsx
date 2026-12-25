import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { OVERLAP, type Move } from '../config/motion';
import { color, ease, easeInOut, mix, step, useLayout } from '../config/theme';
import { BrandBackground } from './BrandBackground';

type Props = {
  from: number;
  length: number;
  enter: Move;
  exit: Move;
  /** Centre of an iris, as a share of width and height. */
  origin?: [number, number];
  night: number;
  children: ReactNode;
};

/** One shot, moved by the transition it shares with its neighbours. */
export const Transition = ({ from, length, enter, exit, origin = [0.5, 0.5], night, children }: Props) => {
  const f = useCurrentFrame();
  const { W, H } = useLayout();
  const i = enter === 'cut' ? 1 : step(f, 0, OVERLAP, enter === 'whip' || enter === 'up' ? easeInOut : ease);
  const o = step(f, length, length + OVERLAP, exit === 'whip' || exit === 'up' ? easeInOut : ease);
  let x = 0, y = 0, scale = 1, opacity = 1, blurX = 0, blurY = 0;

  // A pan moves both shots together; blur follows its speed along the axis.
  const speed = (p: number) => Math.sin(Math.PI * p);
  if (enter === 'whip') { x += (1 - i) * W; blurX = speed(i) * 46; }
  if (enter === 'up') { y += (1 - i) * H; blurY = speed(i) * 34; }
  if (enter === 'push') { scale *= mix(0.82, 1, i); opacity *= step(f, 2, OVERLAP - 4); }
  if (enter === 'dissolve' || enter === 'morph') opacity *= step(f, 0, OVERLAP - 4, easeInOut);
  if (o > 0) {
    if (exit === 'whip') { x -= o * W; blurX = speed(o) * 46; }
    if (exit === 'up') { y -= o * H; blurY = speed(o) * 34; }
    if (exit === 'push') { scale *= mix(1, 1.9, o); opacity *= 1 - step(f, length, length + 9); }
    if (exit === 'dissolve') opacity *= 1 - step(f, length, length + OVERLAP - 6, easeInOut);
    // 'morph' and 'iris' leave this shot in place while the next one covers it.
  }

  const id = `pan-${from}`;
  const blurred = blurX > 0.5 || blurY > 0.5;
  const content = (
    <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${scale})`, opacity, filter: blurred ? `url(#${id})` : undefined }}>
      {children}
    </AbsoluteFill>
  );
  const irisOpen = enter === 'iris' && i < 1;
  const radius = step(f, 0, OVERLAP, easeInOut) * Math.hypot(W, H);
  const [cx, cy] = [origin[0] * W, origin[1] * H];
  return (
    <>
      {blurred ? (
        <svg width={0} height={0} style={{ position: 'absolute' }}>
          <filter id={id} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={`${blurX} ${blurY}`} /></filter>
        </svg>
      ) : null}
      {irisOpen ? (
        <>
          <AbsoluteFill style={{ clipPath: `circle(${radius}px at ${cx}px ${cy}px)` }}>
            <BrandBackground frame={from + f} night={night} />
            {content}
          </AbsoluteFill>
          <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
            <circle cx={cx} cy={cy} r={radius} fill="none" stroke={color.darkGold} strokeWidth={26} strokeOpacity={0.35 * (1 - i)} />
            <circle cx={cx} cy={cy} r={radius} fill="none" stroke={color.gold} strokeWidth={5} />
          </svg>
        </>
      ) : content}
    </>
  );
};
