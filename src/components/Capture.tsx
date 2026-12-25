import { AbsoluteFill, Img, OffthreadVideo, staticFile, useVideoConfig } from 'remotion';
import { hasAsset, videoSeconds } from '../config/film';
import { fontFamily } from '../config/theme';

/** Plainly marked stand-in. It never imitates an app screen. */
const Missing = ({ asset }: { asset: string }) => (
  <AbsoluteFill style={{
    containerType: 'inline-size', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: '#171A1C', fontFamily,
    background: 'repeating-linear-gradient(45deg, #F7F8F9 0 40px, #F0E7D9 40px 80px)',
  }}>
    <div style={{ background: '#fff', padding: '5cqw', width: '84cqw', borderRadius: '3cqw' }}>
      <div style={{ fontSize: '7.4cqw', fontWeight: 800, lineHeight: 1.2 }}>Görüntü bekleniyor</div>
      <div style={{ fontSize: '4.8cqw', marginTop: '2cqw', overflowWrap: 'anywhere' }}>{asset.split('/')[1]}</div>
    </div>
  </AbsoluteFill>
);

type Props = { asset: string; length: number; startAt?: number; speed?: number };
const fill = { width: '100%', height: '100%', objectFit: 'contain' } as const;

export const Capture = ({ asset, length, startAt = 0, speed = 1 }: Props) => {
  const { fps } = useVideoConfig();
  if (!hasAsset(asset)) return <Missing asset={asset} />;
  if (!asset.endsWith('.mp4')) return <Img src={staticFile(asset)} style={fill} />;
  const needed = startAt + (length / fps) * speed;
  if (videoSeconds(asset) < needed) {
    throw new Error(`${asset} is ${videoSeconds(asset).toFixed(1)} s long, but this shot needs ${needed.toFixed(1)} s`);
  }
  return <OffthreadVideo muted src={staticFile(asset)} trimBefore={Math.round(startAt * fps)} playbackRate={speed} style={fill} />;
};
