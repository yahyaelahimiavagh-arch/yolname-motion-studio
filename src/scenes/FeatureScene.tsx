import type { CSSProperties } from 'react';
import { AbsoluteFill, interpolate, Sequence, useCurrentFrame } from 'remotion';
import { Capture } from '../components/Capture';
import { PhoneMockup, phoneWidth } from '../components/PhoneMockup';
import { TextReveal } from '../components/TextReveal';
import { Transition } from '../components/Transition';
import { hasAsset, sceneEnd, sceneStart, type Scene, type Shot } from '../config/film';
import { sceneMotion, shotMotion } from '../config/motion';
import { clamp, DARK_FROM, ease, TRANSITION, type Layout, type Side } from '../config/theme';

/** Frames for the cross-fade between two screens inside the phone. */
const SWAP = 8;
const ROW_GAP = 32;
const isRow = (s: Shot) => shotMotion[s.from]?.mode === 'row';
const lengthOf = (s: Shot) => s.to - s.from + 1;

/** What the phone shows during one shot. */
const Screen = ({ shot, length }: { shot: Shot; length: number }) => {
  const frame = useCurrentFrame();
  const m = shotMotion[shot.from] ?? {};
  if (m.mode === 'sequence') {
    const each = Math.floor(lengthOf(shot) / shot.assets.length);
    return shot.assets.map((a, i) => (
      <AbsoluteFill key={a} style={{ opacity: i === 0 ? 1 : interpolate(frame, [each * i, each * i + SWAP], [0, 1], clamp) }}>
        <Capture asset={a} length={length} />
      </AbsoluteFill>
    ));
  }
  const asset = shot.assets.find(hasAsset) ?? shot.assets[0]!;
  return <Capture asset={asset} length={length} startAt={m.startAt} speed={m.speed} />;
};

const phoneBox = (layout: Layout, side: Side) => {
  if (layout === 'portrait') return { height: 1340, left: (1080 - phoneWidth(1340)) / 2, top: 360 };
  const height = 920;
  return { height, left: side === 'left' ? 260 : 1920 - 260 - phoneWidth(height), top: 80 };
};

const textBox = (layout: Layout, side: Side, row: boolean, note: boolean): { width: number; style: CSSProperties } => {
  if (layout === 'portrait') return { width: 936, style: { position: 'absolute', left: 72, bottom: 1920 - (row ? 600 : note ? 336 : 312) } };
  const left = row || side === 'right' ? 140 : 860;
  return { width: row ? 540 : 860, style: { position: 'absolute', left, top: '50%', translate: '0 -50%' } };
};

export const FeatureScene = ({ scene, layout }: { scene: Scene; layout: Layout }) => {
  const frame = useCurrentFrame();
  const start = sceneStart(scene);
  const length = sceneEnd(scene) - start;
  const m = sceneMotion[scene.id]!;
  const phone = phoneBox(layout, m.side);
  const tail = (to: [number, number]) => interpolate(frame, [length - TRANSITION, length - 1], to, clamp);

  const enter = m.enter === 'hold' ? 1 : interpolate(frame, [0, 20], [0, 1], { ...clamp, easing: ease });
  const fades = !['hold', 'cut', 'pullback'].includes(m.exit);
  const exit = fades ? tail([0, 1]) : 0;

  const lastShot = scene.shots[scene.shots.length - 1]!;
  const active = scene.shots.find((s) => frame <= s.to - start) ?? lastShot;
  const local = frame - (active.from - start);

  // Camera push toward a point of interest. It returns to normal unless the scene fades out.
  const push = shotMotion[active.from]?.push;
  const span = lengthOf(active);
  const amount = push
    ? interpolate(local, [14, span * 0.6, span - 20, span - 1], [0, 1, 1, active === lastShot && fades ? 1 : 0], { ...clamp, easing: ease })
    : 0;
  let scale = 1 + ((push?.scale ?? 1) - 1) * amount;
  if (m.enter !== 'hold') scale *= interpolate(frame, [0, 90], [0.96, 1], { ...clamp, easing: ease });
  if (m.exit === 'push') scale *= 1 + exit * 0.1;
  if (m.exit === 'pullback') scale *= tail([1, 0.96]);
  if (scene.id === '10') scale *= interpolate(frame, [0, length], [0.96, 1], clamp);

  const rise = m.enter === 'rise' ? (1 - enter) * 90 : 0;
  const tilt = (1 - enter) * m.tilt * (m.side === 'right' ? -1 : 1);
  // In portrait the caption sits above the phone, so the phone only grows downward.
  const originY = layout === 'portrait' ? 0 : (push?.y ?? 0.5) * 100;
  const phoneShots = scene.shots.filter((s) => !isRow(s));
  const appear = phoneShots[0] === scene.shots[0] ? 1 : interpolate(local, [0, SWAP], [0, 1], clamp);

  return (
    <AbsoluteFill>
      {m.exit === 'arc' || m.exit === 'line' ? <Transition kind={m.exit} length={length} /> : null}
      <AbsoluteFill style={{ perspective: 2400, opacity: enter * (1 - exit) }}>
        {isRow(active) ? <Row shot={active} layout={layout} /> : (
          <PhoneMockup height={phone.height} style={{
            left: phone.left, top: phone.top, opacity: appear, transformOrigin: `50% ${originY}%`,
            transform: `translateY(${rise}px) rotateY(${tilt}deg) scale(${scale})`,
          }}>
            {phoneShots.map((s, i) => {
              const from = s.from - start;
              // Each screen stays underneath until the next one has faded in.
              const total = lengthOf(s) + (i < phoneShots.length - 1 ? SWAP : 0);
              return (
                <Sequence key={s.from} name={s.title} from={from} durationInFrames={total}
                  style={{ opacity: i === 0 ? 1 : interpolate(frame, [from, from + SWAP], [0, 1], clamp) }}>
                  <Screen shot={s} length={total} />
                </Sequence>
              );
            })}
          </PhoneMockup>
        )}
      </AbsoluteFill>
      {scene.shots.map((s) => {
        const t = textBox(layout, m.side, isRow(s), Boolean(s.note));
        return (
          <Sequence key={s.from} name={`Text: ${s.title}`} layout="none" from={s.from - start} durationInFrames={lengthOf(s)}>
            <TextReveal shot={s} layout={layout} dark={s.from >= DARK_FROM} width={t.width} style={t.style} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

/** Several phones side by side, for the languages shot. */
const Row = ({ shot, layout }: { shot: Shot; layout: Layout }) => {
  const frame = useCurrentFrame();
  const portrait = layout === 'portrait';
  const height = portrait ? 640 : 720;
  const w = phoneWidth(height);
  const total = w * shot.assets.length + ROW_GAP * (shot.assets.length - 1);
  const left = portrait ? (1080 - total) / 2 : 1920 - 96 - total;
  return shot.assets.map((a, i) => {
    const p = interpolate(frame, [i * 4, i * 4 + 18], [0, 1], { ...clamp, easing: ease });
    return (
      <PhoneMockup key={a} height={height} style={{ left: left + i * (w + ROW_GAP), top: portrait ? 700 : 180, opacity: p, transform: `translateY(${(1 - p) * 60}px)` }}>
        <Capture asset={a} length={lengthOf(shot)} />
      </PhoneMockup>
    );
  });
};
