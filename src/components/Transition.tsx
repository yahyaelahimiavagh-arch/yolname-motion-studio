import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, color, ease, TRANSITION } from '../config/theme';

/** Gold carry-over drawn during a scene's last 12 frames. Fully gone on the last one. */
export const Transition = ({ kind, length }: { kind: 'sweep' | 'arc' | 'line'; length: number }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const t = interpolate(frame, [length - TRANSITION, length - 1], [0, 1], clamp);
  if (t === 0 || t === 1) return null;
  const p = ease(t);
  const opacity = interpolate(t, [0.6, 1], [1, 0], clamp);
  if (kind === 'sweep') {
    const x = t * 140 - 20;
    return <AbsoluteFill style={{ opacity, background: `linear-gradient(105deg, transparent ${x - 30}%, ${color.softGold} ${x}%, transparent ${x + 20}%)` }} />;
  }
  // Kept clear of the caption: below it in landscape, under the phone in portrait.
  const y = height * (width > height ? 0.74 : 0.5);
  const d = kind === 'line'
    ? `M 0 ${y} H ${width}`
    : `M ${width * 0.05} ${y + height * 0.16} Q ${width / 2} ${y - height * 0.16} ${width * 0.95} ${y + height * 0.16}`;
  return (
    <svg width={width} height={height} style={{ position: 'absolute', inset: 0, opacity }}>
      <path d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} fill="none" stroke={color.gold} strokeWidth={6} />
    </svg>
  );
};
