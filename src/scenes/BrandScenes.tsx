import { AbsoluteFill, Img, staticFile, useCurrentFrame } from 'remotion';
import { RisingWords } from '../components/TextReveal';
import type { Shot } from '../config/film';
import { color, ease, easeInOut, fontFamily, mix, step, useLayout } from '../config/theme';

/** The app's own icon. A single light passes over it; nothing is redrawn. */
const AppIcon = ({ size, shine }: { size: number; shine: number }) => (
  <div style={{ position: 'relative', width: size, height: size, borderRadius: size * 0.225, overflow: 'hidden', boxShadow: `0 ${size * 0.16}px ${size * 0.36}px #0009, 0 0 ${size * 0.55}px #F4CA7838` }}>
    <Img src={staticFile('local/app-icon.png')} style={{ width: size, height: size }} />
    <AbsoluteFill style={{ background: `linear-gradient(115deg, transparent ${shine - 26}%, #fff9 ${shine}%, transparent ${shine + 20}%)` }} />
  </div>
);

const Halo = ({ x, y, p }: { x: number; y: number; p: number }) => {
  const { W, H } = useLayout();
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
      {[0, 1, 2].map((i) => {
        const q = Math.max(0, Math.min(1, p * 1.5 - i * 0.2));
        return <circle key={i} cx={x} cy={y} r={mix(120, 330 + i * 150, ease(q))} fill="none" stroke={color.darkGold} strokeOpacity={(1 - q) * 0.75} strokeWidth={2.5} />;
      })}
    </svg>
  );
};

export const Opening = ({ shot }: { shot: Shot }) => {
  const f = useCurrentFrame();
  const { W, H, portrait, pick } = useLayout();
  const show = step(f, 26, 78);
  const move = step(f, 112, 146, easeInOut);
  const size = pick(280, 320);
  const x = pick(mix(W / 2, W * 0.276, move), W / 2);
  const y = pick(H * 0.463, mix(H * 0.46, H * 0.36, move));
  const line = step(f, 150, 176);
  const camera = 1 + step(f, 0, 240, (t) => t) * 0.05;
  return (
    <AbsoluteFill style={{ fontFamily, transform: `scale(${camera})` }}>
      <AbsoluteFill style={{ opacity: step(f, 0, 50), background: `radial-gradient(circle at ${x}px ${y}px, #F4CA7840, transparent ${pick(30, 34)}%)` }} />
      <Halo x={x} y={y} p={step(f, 30, 116, (t) => t)} />
      <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2, opacity: step(f, 26, 50), transform: `scale(${mix(0.7, 1, show)})`, filter: `blur(${(1 - show) * 14}px)` }}>
        <AppIcon size={size} shine={mix(-40, 150, step(f, 54, 112, easeInOut))} />
      </div>
      <div lang="tr" style={{ position: 'absolute', ...(portrait ? { left: 60, right: 60, top: H * 0.485, textAlign: 'center' } : { left: W * 0.385, top: y, translate: '0 -50%' }) }}>
        <div style={{ fontSize: pick(200, 190), fontWeight: 800, lineHeight: 1.12, letterSpacing: '-0.03em', color: color.darkInk }}>
          <RisingWords text={shot.title} start={128} />
        </div>
        <div style={{ fontSize: pick(48, 50), lineHeight: 1.35, marginTop: 10, color: color.darkMuted, opacity: line, transform: `translateY(${(1 - line) * 18}px)` }}>{shot.sub}</div>
      </div>
    </AbsoluteFill>
  );
};

/** All movement ends within 60 frames; the last four seconds hold still. */
export const Closing = ({ shot }: { shot: Shot }) => {
  const f = useCurrentFrame();
  const { W, H, pick } = useLayout();
  const size = pick(270, 330);
  const y = H * pick(0.33, 0.37);
  const show = step(f, 6, 40);
  const line = step(f, 34, 58);
  return (
    <AbsoluteFill style={{ fontFamily, textAlign: 'center' }}>
      <AbsoluteFill style={{ opacity: show, background: `radial-gradient(circle at 50% ${y}px, #F4CA7845, transparent ${pick(32, 36)}%)` }} />
      <Halo x={W / 2} y={y} p={step(f, 6, 58, (t) => t)} />
      <div style={{ position: 'absolute', left: W / 2 - size / 2, top: y - size / 2, opacity: step(f, 6, 22), transform: `scale(${mix(0.8, 1, show)})` }}>
        <AppIcon size={size} shine={mix(-40, 150, step(f, 14, 58, easeInOut))} />
      </div>
      <div lang="tr" style={{ position: 'absolute', left: 0, right: 0, top: y + size / 2 + pick(34, 60) }}>
        <div style={{ fontSize: pick(170, 190), fontWeight: 800, lineHeight: 1.12, letterSpacing: '-0.03em', color: color.darkInk }}>
          <RisingWords text={shot.title} start={18} />
        </div>
        <div style={{ fontSize: pick(54, 58), fontWeight: 400, lineHeight: 1.35, marginTop: 14, color: color.darkGold, opacity: line, transform: `translateY(${(1 - line) * 18}px)` }}>{shot.sub}</div>
      </div>
    </AbsoluteFill>
  );
};
