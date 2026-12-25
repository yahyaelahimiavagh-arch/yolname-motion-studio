import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { Transition } from '../components/Transition';
import { hasAsset, sceneEnd, sceneStart, type Scene } from '../config/film';
import { clamp, color, ease, fontFamily, TRANSITION, type Layout } from '../config/theme';

type FileProps = { asset: string; width: number; height: number; dark?: boolean };

/** Brand file, or a dashed box naming the missing file. The logo is never redrawn. */
const BrandFile = ({ asset, width, height, dark = false }: FileProps) =>
  hasAsset(asset) ? (
    <Img src={staticFile(asset)} style={{ width, height, objectFit: 'contain' }} />
  ) : (
    <div style={{ width, height, boxSizing: 'border-box', border: `3px dashed ${dark ? color.darkGold : color.gold}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily, fontSize: 24, lineHeight: 1.3, color: dark ? color.darkInk : color.ink }}>
      Dosya bekleniyor<br />{asset.split('/')[1]}
    </div>
  );

const useStep = () => {
  const frame = useCurrentFrame();
  return (from: number, to: number) => interpolate(frame, [from, to], [0, 1], { ...clamp, easing: ease });
};

export const Opening = ({ scene, layout }: { scene: Scene; layout: Layout }) => {
  const frame = useCurrentFrame();
  const step = useStep();
  const second = scene.shots[1]!;
  const length = sceneEnd(scene) - sceneStart(scene);
  const s = second.from;
  const icon = step(24, 70);
  const move = step(s, s + 24);
  const name = step(s + 6, s + 26);
  const line = step(s + 18, s + 36);
  const portrait = layout === 'portrait';
  const light = interpolate(frame, [0, 110], [-40, 140], clamp);
  const out = interpolate(frame, [length - TRANSITION, length - 1], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <AbsoluteFill style={{ background: `linear-gradient(105deg, transparent ${light - 34}%, ${color.softGold}99 ${light}%, transparent ${light + 34}%)` }} />
      <AbsoluteFill style={{ opacity: out }}>
        <div style={{ position: 'absolute', left: '50%', top: '50%', opacity: icon, transform: `translate(-50%, -50%) translate(${portrait ? 0 : move * -430}px, ${portrait ? move * -230 : 0}px) scale(${0.94 + icon * 0.06})` }}>
          <BrandFile asset={scene.shots[0]!.assets[0]!} width={300} height={300} />
        </div>
        <div style={{ position: 'absolute', ...(portrait ? { left: 72, right: 72, top: 940, textAlign: 'center' } : { left: 750, right: 96, top: '50%', transform: 'translateY(-50%)' }) }}>
          <div lang="tr" style={{ color: color.ink, fontSize: portrait ? 150 : 170, fontWeight: 800, lineHeight: 1.1, opacity: name, transform: `translateY(${(1 - name) * 26}px)` }}>{second.title}</div>
          <div lang="tr" style={{ color: color.muted, fontSize: 46, lineHeight: 1.35, marginTop: 14, opacity: line, transform: `translateY(${(1 - line) * 20}px)` }}>{second.sub}</div>
        </div>
      </AbsoluteFill>
      <Transition kind="sweep" length={length} />
    </AbsoluteFill>
  );
};

/** All movement ends within 60 frames, then the frame holds for four seconds. */
export const Closing = ({ scene }: { scene: Scene; layout: Layout }) => {
  const step = useStep();
  const shot = scene.shots[0]!;
  const reveal = (p: number) => ({ opacity: p, transform: `translateY(${(1 - p) * 26}px)` });
  return (
    <AbsoluteFill style={{ fontFamily, color: color.darkInk, alignItems: 'center', justifyContent: 'center', textAlign: 'center' }}>
      <div style={reveal(step(0, 28))}><BrandFile dark asset={shot.assets[0]!} width={240} height={240} /></div>
      <div lang="tr" style={{ ...reveal(step(8, 36)), fontSize: 150, fontWeight: 800, lineHeight: 1.1, marginTop: 34 }}>{shot.title}</div>
      <div lang="tr" style={{ ...reveal(step(18, 46)), fontSize: 50, lineHeight: 1.35, marginTop: 14, color: color.darkMuted }}>{shot.sub}</div>
      <div style={{ ...reveal(step(28, 58)), marginTop: 46 }}><BrandFile dark asset={shot.assets[1]!} width={420} height={125} /></div>
    </AbsoluteFill>
  );
};
