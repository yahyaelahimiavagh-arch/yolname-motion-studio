import { AbsoluteFill, staticFile } from 'remotion';
import { film } from '../config/film';
import { color, useLayout } from '../config/theme';

/** Height of the travelling line at a point in its long world. */
const wave = (x: number) => Math.sin(x / 430) * 0.6 + Math.sin(x / 190 + 1.3) * 0.25;

/**
 * Soft studio light plus the film's thread: a gold road ("yol") that advances
 * from the first frame to the last. `night` is 0 for day and 1 for night.
 */
export const BrandBackground = ({ frame, night, road = true }: { frame: number; night: number; road?: boolean }) => {
  const { W, H, pick } = useLayout();
  const still = Math.min(frame, film.totalFrames - 120);
  const t = still / film.totalFrames;
  const drift = Math.sin(still / 170);
  const y = (x: number) => H * pick(0.89, 0.955) + wave(x + still * 2.1) * H * pick(0.05, 0.022);
  const head = W * (0.06 + 0.88 * t);
  const line = (a: number, b: number) => {
    let d = `M ${a} ${y(a)}`;
    for (let x = a + 16; x < b; x += 16) d += ` L ${x} ${y(x)}`;
    return `${d} L ${b} ${y(b)}`;
  };
  const gold = night > 0.5 ? color.darkGold : color.gold;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(${color.lightTop}, ${color.lightBottom})` }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${18 + drift * 6}% -5%, ${color.softGold}99, transparent 55%), radial-gradient(circle at ${88 - drift * 5}% 108%, #F1D9B0aa, transparent 48%)` }} />
      {night > 0 ? (
        <AbsoluteFill style={{ opacity: night, background: `linear-gradient(${color.darkTop}, ${color.darkBottom})` }}>
          <AbsoluteFill style={{ background: `radial-gradient(circle at ${22 + drift * 7}% -8%, #C7932D66, transparent 52%), radial-gradient(circle at ${84 - drift * 5}% 112%, #8A5A1F66, transparent 50%)` }} />
        </AbsoluteFill>
      ) : null}
      {road ? (
        <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
          <path d={line(head, W + 20)} fill="none" stroke={gold} strokeOpacity={0.28} strokeWidth={2} strokeDasharray="3 13" strokeLinecap="round" />
          <path d={line(-20, head)} fill="none" stroke={gold} strokeOpacity={0.16} strokeWidth={14} strokeLinecap="round" />
          <path d={line(-20, head)} fill="none" stroke={gold} strokeOpacity={0.9} strokeWidth={3} strokeLinecap="round" />
          <circle cx={head} cy={y(head)} r={20} fill={gold} fillOpacity={0.2} />
          <circle cx={head} cy={y(head)} r={7} fill={gold} />
        </svg>
      ) : null}
      <AbsoluteFill style={{ backgroundImage: `url(${staticFile('local/grain.png')})`, mixBlendMode: 'overlay', opacity: 0.07 }} />
    </AbsoluteFill>
  );
};
