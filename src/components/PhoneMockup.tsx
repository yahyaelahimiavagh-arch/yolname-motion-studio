import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, Img, OffthreadVideo, staticFile } from 'remotion';

/** Prepared captures are all 1080:2216, so the screen never crops the app. */
const ASPECT = 2216 / 1080;
const RIM = 0.0125;
export const phoneWidth = (h: number) => (h * (1 - RIM * 2)) / ASPECT + h * RIM * 2;

const cover = { position: 'absolute', inset: 0, width: '100%', height: '100%' } as const;
export const Still = ({ name }: { name: string }) => <Img src={staticFile(`local/${name}.png`)} style={cover} />;
/** Recorded interaction, starting `at` seconds into the prepared clip. */
export const Clip = ({ name, at, rate = 1 }: { name: string; at: number; rate?: number }) => (
  <OffthreadVideo muted src={staticFile(`local/${name}.mp4`)} trimBefore={Math.round(at * 30)} playbackRate={rate} style={cover} />
);

type Props = {
  /** Centre position and height in film pixels. */
  x: number; y: number; h: number;
  rx?: number; ry?: number; rz?: number; z?: number; scale?: number; opacity?: number;
  /** Height on the phone that stays fixed while scaling (0–1). */
  focus?: number;
  /** Strength of the light passing over the glass. Keep 0 over sacred text. */
  gloss?: number;
  glossAt?: number;
  children: ReactNode;
};

/** A phone with real depth. Its parent must set `perspective`. */
export const PhoneMockup = ({ x, y, h, rx = 0, ry = 0, rz = 0, z = 0, scale = 1, opacity = 1, focus = 0.5, gloss = 0, glossAt = 0, children }: Props) => {
  const w = phoneWidth(h);
  const rim = h * RIM;
  const depth = h * 0.017;
  const body: CSSProperties = { position: 'absolute', inset: 0, borderRadius: h * 0.056 };
  return (
    <div style={{
      position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, opacity, transformStyle: opacity < 1 ? 'flat' : 'preserve-3d',
      transformOrigin: `50% ${focus * 100}%`, transform: `translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg) scale(${scale})`,
    }}>
      <div style={{ ...body, transform: `translateZ(${-depth}px)`, boxShadow: `0 ${h * 0.05}px ${h * 0.1}px rgba(24,17,6,.34), 0 ${h * 0.012}px ${h * 0.03}px rgba(24,17,6,.22)` }} />
      {[1, 0.8, 0.6, 0.4, 0.2].map((k) => (
        <div key={k} style={{ ...body, background: k === 1 || k === 0.2 ? '#6d675c' : '#2a2a2c', transform: `translateZ(${-depth * k}px)` }} />
      ))}
      <div style={{ ...body, background: 'linear-gradient(135deg, #77716a, #1b1c1f 18%, #0b0c0e 72%, #4d4a45)' }}>
        <div style={{ position: 'absolute', inset: rim, borderRadius: h * 0.045, overflow: 'hidden', background: '#fff' }}>
          {children}
          <div style={{ position: 'absolute', left: '50%', top: h * 0.017, width: h * 0.017, height: h * 0.017, marginLeft: -h * 0.0085, borderRadius: '50%', background: '#0b0c0e' }} />
          {gloss > 0 ? <AbsoluteFill style={{ opacity: gloss, background: `linear-gradient(115deg, transparent ${glossAt - 22}%, #ffffffcc ${glossAt}%, transparent ${glossAt + 16}%)` }} /> : null}
        </div>
      </div>
    </div>
  );
};

type CardProps = { name: string; w: number; ratio: number; x: number; y: number; radius: number; rx?: number; ry?: number; z?: number; scale?: number; opacity?: number };

/** A genuine card cut from a capture, floating in the scene. */
export const FloatingCard = ({ name, w, ratio, x, y, radius, rx = 0, ry = 0, z = 0, scale = 1, opacity = 1 }: CardProps) => (
  <div style={{
    position: 'absolute', left: x - w / 2, top: y - (w * ratio) / 2, width: w, height: w * ratio, overflow: 'hidden', borderRadius: w * radius, opacity,
    transform: `translateZ(${z}px) rotateX(${rx}deg) rotateY(${ry}deg) scale(${scale})`,
    boxShadow: '0 40px 90px rgba(24,17,6,.30), 0 10px 26px rgba(24,17,6,.16)',
  }}>
    <Img src={staticFile(`local/${name}.png`)} style={{ ...cover, transform: 'scale(1.016)' }} />
  </div>
);
