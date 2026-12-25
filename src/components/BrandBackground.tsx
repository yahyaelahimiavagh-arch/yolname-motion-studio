import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { clamp, color, DARK_FROM, TRANSITION } from '../config/theme';

/** White app background with one warm light from the upper left. Turns dark once. */
export const BrandBackground = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const dark = interpolate(frame, [DARK_FROM, DARK_FROM + TRANSITION], [0, 1], clamp);
  // The light stops drifting before the closing frame has to hold still.
  const x = interpolate(frame, [0, durationInFrames - 180], [14, 20], clamp);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${color.lightTop}, ${color.lightBottom})` }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${x}% 0%, ${color.softGold}66, transparent 58%)` }} />
      <AbsoluteFill style={{ opacity: dark, background: `linear-gradient(${color.darkTop}, ${color.darkBottom})` }}>
        <AbsoluteFill style={{ background: `radial-gradient(circle at ${x}% 0%, ${color.gold}38, transparent 58%)` }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
