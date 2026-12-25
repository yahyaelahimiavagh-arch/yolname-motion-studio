import type { ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { Clip, FloatingCard, PhoneMockup, Still } from '../components/PhoneMockup';
import { TextReveal } from '../components/TextReveal';
import { lengthOf, type Shot } from '../config/film';
import { easeInOut, mix, step, useLayout } from '../config/theme';

type P = { shot: Shot };
const linear = (t: number) => t;
const Stage = ({ children }: { children: ReactNode }) => (
  <AbsoluteFill style={{ perspective: 2400, transformStyle: 'preserve-3d' }}>{children}</AbsoluteFill>
);
const useShot = (shot: Shot) => {
  const f = useCurrentFrame();
  const L = useLayout();
  /** Whole-shot progress, including the overlap with the next shot. */
  const t = step(f, 0, lengthOf(shot) + 18, linear);
  return { f, t, ...L };
};

/** Standard phone positions: beside the caption in landscape, below it in portrait. */
const useSpot = (side: 'left' | 'right') => {
  const { W, H, pick } = useLayout();
  return { x: pick(side === 'right' ? 1385 : 535, W / 2), y: pick(H * 0.49, 1040), h: pick(910, 1330) };
};

export const Home = ({ shot }: P) => {
  const { f, t, pick } = useShot(shot);
  const s = useSpot('right');
  const up = step(f, 0, 40);
  const lift = step(f, 52, 88);
  return (
    <>
      <Stage>
        <PhoneMockup {...s} y={s.y + (1 - up) * 260} ry={mix(-30, -13, up) + t * 5} rx={mix(14, 4, up)} rz={mix(4, 1.5, up)} gloss={0.5} glossAt={mix(-40, 150, step(f, 14, 70, easeInOut))}>
          <Still name="home" />
        </PhoneMockup>
        <FloatingCard name="card-next" w={pick(600, 780)} ratio={211 / 543} radius={0.045} opacity={step(f, 52, 62)}
          x={pick(1180, 540)} y={mix(pick(500, 830), pick(560, 900), lift) + Math.sin(f / 22) * 5} z={mix(20, 170, lift)} ry={mix(-13, -7, lift)} rx={3} scale={mix(0.72, 1, lift)} />
      </Stage>
      <TextReveal shot={shot} start={16} width={760} />
    </>
  );
};

/** Five real tabs on a turning carousel. It ends on Kitaplar, which opens the Mushaf. */
export const Tabs = ({ shot }: P) => {
  const { f, W, pick } = useShot(shot);
  const order = ['zikirmatik', 'kitaplar', 'home', 'kible', 'namaz'];
  const at = [[24, 44], [50, 70], [78, 98]].reduce((n, [a, b]) => n - step(f, a!, b!, easeInOut), 4);
  const h = pick(860, 1230);
  return (
    <>
      <Stage>
        {order.map((name, i) => ({ name, d: i - at })).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).map(({ name, d }) => {
          const near = Math.min(1, Math.abs(d));
          return (
            <PhoneMockup key={name} h={h} x={W / 2 + Math.sign(d) * (near * pick(400, 500) + Math.max(0, Math.abs(d) - 1) * pick(270, 260))}
              y={pick(690, 1080)} z={-near * 330 - Math.max(0, Math.abs(d) - 1) * 170} ry={-Math.max(-1, Math.min(1, d)) * 38}>
              <Still name={name} />
              <AbsoluteFill style={{ background: '#1b1407', opacity: near * 0.16 }} />
            </PhoneMockup>
          );
        })}
      </Stage>
      <TextReveal shot={shot} phone="below" start={14} />
    </>
  );
};

/** Close view of the page. The phone faces the viewer and no line of text is cropped. */
const usePage = () => {
  const { W, pick } = useLayout();
  return { x: pick(560, W / 2), y: pick(424, 1130), h: pick(1360, 1400), focus: 0.585 };
};
export const Mushaf = ({ shot }: P) => {
  const { t } = useShot(shot);
  return (
    <>
      <Stage><PhoneMockup {...usePage()} scale={mix(1, 1.04, t)}><Still name="quran-page" /></PhoneMockup></Stage>
      <TextReveal shot={shot} phone="left" />
    </>
  );
};
export const Recitation = ({ shot }: P) => {
  const { t } = useShot(shot);
  return (
    <>
      <Stage><PhoneMockup {...usePage()} scale={mix(1.04, 1.06, t)}><Clip name="recite" at={0.6} rate={1.8} /></PhoneMockup></Stage>
      <TextReveal shot={shot} phone="left" />
    </>
  );
};
export const Tajweed = ({ shot }: P) => {
  const { t, W, pick } = useShot(shot);
  return (
    <>
      <Stage>
        <PhoneMockup x={pick(1330, W / 2)} y={pick(438, 1060)} h={pick(1200, 1380)} focus={0.585} scale={mix(1, 1.04, t)}><Still name="quran-dark" /></PhoneMockup>
      </Stage>
      <TextReveal shot={shot} width={720} start={14} />
    </>
  );
};
export const Meal = ({ shot }: P) => {
  const { t } = useShot(shot);
  return (
    <>
      <Stage><PhoneMockup {...useSpot('left')} scale={mix(0.98, 1.03, t)}><Still name="meal" /></PhoneMockup></Stage>
      <TextReveal shot={shot} phone="left" />
    </>
  );
};

export const Search = ({ shot }: P) => {
  const { f, pick } = useShot(shot);
  const s = useSpot('left');
  const zoom = step(f, 34, 78, easeInOut);
  return (
    <>
      <Stage>
        <PhoneMockup {...s} ry={mix(16, 5, step(f, 0, 60))} rx={mix(5, 1, zoom)} focus={pick(0.42, 0)} scale={mix(1, pick(1.13, 1.1), zoom)}>
          <Still name="quran-index" />
        </PhoneMockup>
      </Stage>
      <TextReveal shot={shot} phone="left" typed start={14} />
    </>
  );
};

export const PrayerTimes = ({ shot }: P) => {
  const { f, t, W, H, pick } = useShot(shot);
  const s = useSpot('right');
  // The day's arc: the sun crosses behind the phone while the times scroll.
  const a = Math.PI * mix(0.93, 0.2, step(f, 0, 168, easeInOut));
  const r = pick(425, 500);
  const [cx, cy] = [s.x, pick(H * 0.72, 1060)];
  const [sx, sy] = [cx + Math.cos(a) * r, cy - Math.sin(a) * r * pick(1, 1.12)];
  return (
    <>
      <AbsoluteFill style={{ background: `radial-gradient(circle at ${sx}px ${sy}px, #FFD98Acc, #FFE2A033 16%, transparent 34%)` }} />
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        <ellipse cx={cx} cy={cy} rx={r} ry={r * pick(1, 1.12)} fill="none" stroke="#C7932D" strokeOpacity={0.4} strokeWidth={2} strokeDasharray="2 12" strokeLinecap="round" />
        <circle cx={sx} cy={sy} r={44} fill="#F2C35E" />
      </svg>
      <Stage>
        <PhoneMockup {...s} ry={mix(-16, -7, t)} rx={3} gloss={0.35} glossAt={mix(-30, 140, step(f, 20, 100, easeInOut))}><Clip name="vakitler" at={2.4} /></PhoneMockup>
      </Stage>
      <TextReveal shot={shot} width={860} />
    </>
  );
};

export const Qibla = ({ shot }: P) => {
  const { f, W, H, pick } = useShot(shot);
  const s = useSpot('right');
  const [cx, cy] = [s.x, s.y + s.h * 0.13];
  // The app reports "Kıble bulundu" at about frame 80 of this shot.
  const found = step(f, 80, 100);
  return (
    <>
      <AbsoluteFill style={{ opacity: found, background: `radial-gradient(circle at ${cx}px ${cy}px, #FFD98A, transparent ${pick(40, 46)}%)` }} />
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {[0, 1, 2].map((i) => {
          const p = step(f, 80 + i * 12, 138 + i * 12);
          return <circle key={i} cx={cx} cy={cy} r={mix(200, pick(760, 900), p)} fill="none" stroke="#C7932D" strokeWidth={4} strokeOpacity={p > 0 ? (1 - p) * 0.8 : 0} />;
        })}
      </svg>
      <Stage>
        <PhoneMockup {...s} ry={mix(-22, 0, step(f, 10, 84, easeInOut))} rx={mix(8, 0, step(f, 10, 84, easeInOut))} scale={mix(1, 1.05, found)}><Clip name="kible" at={0.7} rate={0.85} /></PhoneMockup>
      </Stage>
      <TextReveal shot={shot} start={14} />
    </>
  );
};

export const Zikirmatik = ({ shot }: P) => {
  const { f, t, W, H, pick } = useShot(shot);
  const s = useSpot('right');
  const [cx, cy] = [s.x, s.y + s.h * 0.03];
  return (
    <>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {[0, 1, 2, 3].map((i) => {
          const p = ((f + i * 22) % 88) / 88;
          return <circle key={i} cx={cx} cy={cy} r={mix(190, pick(700, 820), p)} fill="none" stroke="#C7932D" strokeWidth={3} strokeOpacity={(1 - p) * 0.42 * step(f, 4, 30)} />;
        })}
      </svg>
      <Stage><PhoneMockup {...s} scale={mix(1, 1.04, t)}><Clip name="zikir" at={5.2} rate={1.2} /></PhoneMockup></Stage>
      <TextReveal shot={shot} />
    </>
  );
};
export const Library = ({ shot }: P) => (
  <>
    <Stage><PhoneMockup {...useSpot('right')} scale={1.04}><Clip name="library" at={1.6} rate={0.55} /></PhoneMockup></Stage>
    <TextReveal shot={shot} />
  </>
);

/** Ninety-nine marks close into a circle around a single, still name. */
export const Esma = ({ shot }: P) => {
  const { f, t, W, H, pick } = useShot(shot);
  const spot = useSpot('left');
  const s = { ...spot, x: pick(500, spot.x) };
  const h = pick(800, 1180);
  const y = pick(s.y, 1070);
  const [r1, r2] = pick([436, 462], [604, 632]);
  return (
    <>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: 99 }, (_, i) => {
          const a = (i / 99) * Math.PI * 2 - Math.PI / 2;
          const p = step(f, 6 + i * 0.7, 18 + i * 0.7);
          return <line key={i} x1={s.x + Math.cos(a) * r1} y1={y + Math.sin(a) * r1} x2={s.x + Math.cos(a) * mix(r1, r2, p)} y2={y + Math.sin(a) * mix(r1, r2, p)} stroke="#C7932D" strokeOpacity={p} strokeWidth={5} strokeLinecap="round" />;
        })}
      </svg>
      <Stage><PhoneMockup x={s.x} y={y} h={h} scale={mix(1, 1.02, t)}><Still name="esma" /></PhoneMockup></Stage>
      <TextReveal shot={shot} phone="left" />
    </>
  );
};

export const Duas = ({ shot }: P) => {
  const { f, pick } = useShot(shot);
  const open = step(f, 40, 78, easeInOut);
  return (
    <>
      <Stage>
        <PhoneMockup x={mix(pick(1385, 540), pick(1165, 330), open)} y={pick(525, 1040)} h={pick(860, 1240)} z={mix(0, -420, open)}><Still name="dua-list" /></PhoneMockup>
        <PhoneMockup x={mix(pick(1800, 1350), pick(1530, 660), open)} y={pick(530, 1050)} h={pick(910, 1260)} z={mix(-100, 40, open)} opacity={step(f, 40, 54)}><Still name="dua-reader" /></PhoneMockup>
      </Stage>
      <TextReveal shot={shot} width={760} />
    </>
  );
};

/** The plan dialog turns over and becomes the finished plan. */
export const Hatim = ({ shot }: P) => {
  const { f, t } = useShot(shot);
  const turn = step(f, 52, 92, easeInOut);
  const back = turn > 0.5;
  return (
    <>
      <Stage>
        <PhoneMockup {...useSpot('left')} ry={mix(12, 6, t) + (back ? (turn - 1) * 180 : turn * 180)} rx={3} focus={0.3} scale={mix(1, 1.08, step(f, 92, 150, easeInOut)) - Math.sin(Math.PI * turn) * 0.08} gloss={0.4} glossAt={mix(-30, 150, turn)}>
          <Still name={back ? 'hatim' : 'hatim-new'} />
        </PhoneMockup>
      </Stage>
      <TextReveal shot={shot} phone="left" />
    </>
  );
};

export const Checklist = ({ shot }: P) => {
  const { f, t, pick } = useShot(shot);
  const s = useSpot('left');
  const lift = step(f, 22, 54);
  return (
    <>
      <Stage>
        <PhoneMockup {...s} ry={mix(20, 9, t)} rx={4}><Still name="foryou" /></PhoneMockup>
        <FloatingCard name="card-checklist" w={pick(660, 860)} ratio={252 / 988} radius={0.075} opacity={step(f, 22, 30)}
          x={mix(s.x, pick(670, 540), lift)} y={mix(pick(660, 1260), pick(700, 1330), lift)} z={mix(20, 190, lift)} ry={mix(12, 5, lift)} scale={mix(0.7, 1, lift)} />
      </Stage>
      <TextReveal shot={shot} phone="left" y={0.42} />
    </>
  );
};

/** Frames where the recorded counter reaches laps 1 to 7. */
const laps = [17, 38, 45, 52, 59, 65, 79];

/** Seven arcs fill around the phone while the recorded counter goes from 0 to 7. */
export const Tawaf = ({ shot }: P) => {
  const { f, W, H, pick } = useShot(shot);
  const s = useSpot('right');
  const r = pick(500, 640);
  const h = pick(850, 1160);
  const y = pick(s.y, 1070);
  return (
    <>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {Array.from({ length: 7 }, (_, i) => {
          const at = laps[i]!;
          const d = (deg: number) => { const a = ((deg - 90) * Math.PI) / 180; return `${s.x + Math.cos(a) * r} ${y + Math.sin(a) * r}`; };
          const path = `M ${d(i * 51.43 + 3)} A ${r} ${r} 0 0 1 ${d((i + 1) * 51.43 - 3)}`;
          return (
            <g key={i} fill="none" strokeLinecap="round" strokeWidth={12}>
              <path d={path} stroke="#F4CA78" strokeOpacity={0.16} />
              <path d={path} stroke="#F4CA78" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - step(f, at, at + 12)} strokeOpacity={f < at ? 0 : 1} />
            </g>
          );
        })}
      </svg>
      <Stage><PhoneMockup x={s.x} y={y} h={h} ry={mix(-8, -2, step(f, 0, 90))}><Clip name="tawaf" at={0.85} rate={1.1} /></PhoneMockup></Stage>
      <TextReveal shot={shot} width={680} />
    </>
  );
};

export const Tours = ({ shot }: P) => {
  const { f, t, pick } = useShot(shot);
  const a = [0, 7, 14].map((d) => step(f, 4 + d, 44 + d));
  const float = (k: number) => Math.sin(f / 26 + k) * 6;
  return (
    <>
      <Stage>
        <FloatingCard name="card-umre" w={pick(1000, 930)} ratio={416 / 988} radius={0.085} x={pick(1300, 540) + (1 - a[0]!) * 500} y={pick(330, 640) + float(0)} ry={mix(-24, -9, t)} rx={4} z={0} opacity={a[0]} />
        <FloatingCard name="card-hac" w={pick(510, 640)} ratio={333 / 481} radius={0.165} x={pick(1040, 390) + (1 - a[1]!) * 500} y={pick(745, 1130) + float(2)} ry={mix(-20, -7, t)} rx={4} z={110} opacity={a[1]} />
        <FloatingCard name="card-kultur" w={pick(510, 640)} ratio={333 / 481} radius={0.165} x={pick(1565, 690) + (1 - a[2]!) * 500} y={pick(775, 1560) + float(4)} ry={mix(-26, -11, t)} rx={4} z={50} opacity={a[2]} />
      </Stage>
      <TextReveal shot={shot} width={600} />
    </>
  );
};

/** The app's real theme switch. The whole film changes light with it. */
export const Theme = ({ shot }: P) => {
  const { f, t, pick, H } = useShot(shot);
  const x = pick(1370, 540);
  const y = pick(H * 0.49, 1050);
  const out = step(f, 44, 70);
  const side = (dir: number, name: string) => (
    <PhoneMockup x={x + dir * mix(0, pick(345, 330), out)} y={y} h={pick(800, 1130)} z={-260} ry={dir * -24} opacity={step(f, 43, 50)}><Still name={name} /></PhoneMockup>
  );
  return (
    <>
      <Stage>
        {f >= 43 ? <>{side(-1, 'namaz-dark')}{side(1, 'kible-dark')}</> : null}
        <PhoneMockup x={x} y={y} h={pick(890, 1260)} z={40} ry={mix(-12, 0, step(f, 0, 44))} scale={mix(1, 1.03, t)}><Clip name="theme" at={3.17} /></PhoneMockup>
      </Stage>
      <TextReveal shot={shot} width={560} start={6} />
    </>
  );
};
