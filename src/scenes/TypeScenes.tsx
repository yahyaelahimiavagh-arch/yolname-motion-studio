import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill, useCurrentFrame } from 'remotion';
import { FloatingCard } from '../components/PhoneMockup';
import { RisingWords, TextReveal } from '../components/TextReveal';
import { lengthOf, type Shot } from '../config/film';
import { color, easeInOut, fontFamily, mix, step, useLayout } from '../config/theme';

// Typographic shots for features without a full capture. They use words and
// abstract marks only, never an invented app screen.
type P = { shot: Shot };
const big: CSSProperties = { position: 'absolute', fontFamily, fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.12, whiteSpace: 'nowrap' };
const prayers = ['Sabah', 'Öğle', 'İkindi', 'Akşam', 'Yatsı'];

/** A word opens into lines of commentary. */
export const Tafsir = ({ shot }: P) => {
  const f = useCurrentFrame();
  const { W, H, pick } = useLayout();
  const out = step(f, lengthOf(shot) - 10, lengthOf(shot) - 1);
  const open = step(f, 26, 60, easeInOut);
  const cx = W / 2;
  const y = mix(H * 0.47, H * pick(0.33, 0.36), open);
  const widths = pick([880, 1040, 760, 980, 620], [780, 860, 640, 820, 520]);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <div lang="tr" style={{ ...big, left: 0, right: 0, top: y, translate: '0 -50%', textAlign: 'center', fontSize: pick(260, 250), color: color.ink }}>
        <RisingWords text={shot.title} start={6} />
      </div>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0 }}>
        {widths.map((w, i) => {
          const p = step(f, 32 + i * 6, 62 + i * 6);
          const ly = H * pick(0.52, 0.47) + i * pick(62, 70);
          return <line key={i} x1={cx - (w / 2) * p} x2={cx + (w / 2) * p} y1={ly} y2={ly} stroke={i === 1 ? color.gold : color.ink} strokeOpacity={p * (i === 1 ? 1 : 0.13)} strokeWidth={i === 1 ? 10 : 14} strokeLinecap="round" />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Each prayer lights up in turn, beside the app's real reminder card. */
export const Reminders = ({ shot }: P) => {
  const f = useCurrentFrame();
  const { H, pick } = useLayout();
  const out = step(f, lengthOf(shot) - 10, lengthOf(shot) - 1);
  const card = step(f, 14, 46);
  return (
    <>
      <AbsoluteFill style={{ perspective: 2000 }}>
        <FloatingCard name="card-reminders" w={pick(800, 900)} ratio={324 / 986} radius={0.075} x={pick(540, 540)} y={pick(740, 560) + (1 - card) * 160 + Math.sin(f / 24) * 5} rx={mix(24, 4, card)} ry={mix(16, 6, card)} opacity={card * (1 - out)} />
      </AbsoluteFill>
      {prayers.map((name, i) => {
        const at = 18 + i * 14;
        const on = step(f, at, at + 14);
        const ring = step(f, at, at + 34);
        const y = pick(200, 880) + i * pick(168, 168);
        const x = pick(1210, 250);
        return (
          <div key={name} style={{ opacity: 1 - out }}>
            <svg width={120} height={120} style={{ position: 'absolute', left: x - 60, top: y - 60, overflow: 'visible' }}>
              <circle cx={60} cy={60} r={mix(16, 74, ring)} fill="none" stroke={color.gold} strokeWidth={4} strokeOpacity={f < at ? 0 : 1 - ring} />
              <circle cx={60} cy={60} r={16} fill={color.gold} fillOpacity={mix(0.2, 1, on)} />
            </svg>
            <div lang="tr" style={{ ...big, left: x + 74, top: y, translate: '0 -50%', fontSize: pick(112, 116), color: color.ink, opacity: mix(0.13, 1, on), transform: `translateX(${mix(0, 14, on)}px)` }}>{name}</div>
          </div>
        );
      })}
      <TextReveal shot={shot} y={H > 1500 ? 0.47 : 0.36} width={860} />
    </>
  );
};

/** Five circles are ticked along one line. */
export const Tracking = ({ shot }: P) => {
  const f = useCurrentFrame();
  const { W, H, portrait, pick } = useLayout();
  const out = step(f, lengthOf(shot) - 10, lengthOf(shot) - 1);
  const pos = (i: number): [number, number] => (portrait ? [300, 590 + i * 250] : [W / 2 + (i - 2) * 330, 590]);
  const r = 84;
  const reach = step(f, 18, 112, easeInOut);
  const [a, b] = [pos(0), pos(4)];
  return (
    <>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: 1 - out }}>
        <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={color.ink} strokeOpacity={0.1} strokeWidth={6} />
        <line x1={a[0]} y1={a[1]} x2={mix(a[0], b[0], reach)} y2={mix(a[1], b[1], reach)} stroke={color.gold} strokeWidth={6} strokeLinecap="round" />
        {prayers.map((name, i) => {
          const [x, y] = pos(i);
          const show = step(f, 4 + i * 4, 26 + i * 4);
          const on = step(f, 22 + i * 20, 40 + i * 20);
          const tick = step(f, 28 + i * 20, 46 + i * 20);
          return (
            <g key={name} transform={`translate(${x} ${y}) scale(${show * (1 + Math.sin(Math.PI * on) * 0.12)})`}>
              <circle r={r} fill="#fff" stroke={color.ink} strokeOpacity={0.12} strokeWidth={6} />
              <circle r={r * on} fill={color.gold} />
              <path d="M -34 2 L -10 27 L 37 -25" fill="none" stroke="#fff" strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - tick} strokeOpacity={tick > 0 ? 1 : 0} />
            </g>
          );
        })}
      </svg>
      {prayers.map((name, i) => {
        const [x, y] = pos(i);
        const on = step(f, 22 + i * 20, 40 + i * 20);
        return <div key={name} lang="tr" style={{ ...big, ...(portrait ? { left: x + 150, top: y, translate: '0 -50%' } : { left: x - 160, width: 320, textAlign: 'center', top: y + 118 }), fontSize: pick(56, 100), color: color.ink, opacity: mix(0.28, 1, on) * (1 - out) }}>{name}</div>;
      })}
      <TextReveal shot={shot} phone="below" />
    </>
  );
};

/** One real card, held quietly. */
const CardHero = ({ shot, name, ratio, cy = 520, children }: P & { name: string; ratio: number; cy?: number; children?: ReactNode }) => {
  const f = useCurrentFrame();
  const { pick } = useLayout();
  const show = step(f, 4, 48);
  const t = step(f, 0, lengthOf(shot) + 18, (v) => v);
  return (
    <>
      {children}
      <AbsoluteFill style={{ perspective: 2000 }}>
        <FloatingCard name={name} w={pick(880, 940)} ratio={ratio} radius={0.075} x={pick(1360, 540)} y={pick(cy, 900) + (1 - show) * 140 + Math.sin(f / 26) * 5} rx={mix(26, 5, show)} ry={mix(-24, -8, show) + t * 5} opacity={step(f, 4, 20)} scale={mix(0.96, 1.03, t)} />
      </AbsoluteFill>
      <TextReveal shot={shot} width={720} />
    </>
  );
};

/** Waiting marks settle into place one by one. */
export const Kaza = ({ shot }: P) => {
  const f = useCurrentFrame();
  const { W, H, pick } = useLayout();
  const [cols, gap, x0, y0] = pick([12, 74, 953, 690], [10, 88, 144, 1240]);
  return (
    <CardHero shot={shot} name="card-tracking" ratio={401 / 986} cy={410}>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: 1 - step(f, lengthOf(shot) - 10, lengthOf(shot) - 1) }}>
        {Array.from({ length: cols * pick(3, 5) }, (_, i) => {
          const [c, r] = [i % cols, Math.floor(i / cols)];
          const p = step(f, 20 + (c + r) * 5, 40 + (c + r) * 5);
          return <circle key={i} cx={x0 + c * gap} cy={y0 + r * gap} r={mix(5, 11, p)} fill={p > 0.5 ? color.gold : 'none'} fillOpacity={0.75} stroke={color.gold} strokeOpacity={0.5} strokeWidth={2} />;
        })}
      </svg>
    </CardHero>
  );
};

export const History = ({ shot }: P) => {
  const f = useCurrentFrame();
  const { W, H, pick } = useLayout();
  const heights = [0.35, 0.6, 0.45, 0.8, 0.55, 0.95, 0.7];
  const [x0, gap, base, tall] = pick([1000, 120, 900, 760], [180, 120, 1640, 900]);
  return (
    <CardHero shot={shot} name="card-history" ratio={336 / 984}>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: 1 - step(f, lengthOf(shot) - 10, lengthOf(shot) - 1) }}>
        {heights.map((v, i) => (
          <line key={i} x1={x0 + i * gap} x2={x0 + i * gap} y1={base} y2={base - v * tall * step(f, 6 + i * 4, 40 + i * 4)} stroke={color.gold} strokeOpacity={0.3} strokeWidth={34} strokeLinecap="round" />
        ))}
      </svg>
    </CardHero>
  );
};

/** Flight, hotel, guide and meeting point join on one road. */
export const Journey = ({ shot }: P) => {
  const f = useCurrentFrame();
  const { W, H, pick } = useLayout();
  const out = step(f, lengthOf(shot) - 10, lengthOf(shot) - 1);
  const stops: [string, number, number][] = pick(
    [['Uçuş', 1010, 700], ['Otel', 1235, 480], ['Rehber', 1460, 610], ['Buluşma', 1690, 380]],
    [['Uçuş', 250, 1560], ['Otel', 730, 1330], ['Rehber', 330, 1080], ['Buluşma', 700, 830]],
  );
  const d = stops.slice(1).reduce((s, [, x, y], i) => {
    const [, px, py] = stops[i]!;
    return `${s} C ${pick((px + x) / 2, px)} ${pick(py, (py + y) / 2)} ${pick((px + x) / 2, x)} ${pick(y, (py + y) / 2)} ${x} ${y}`;
  }, `M ${stops[0]![1]} ${stops[0]![2]}`);
  const reach = step(f, 10, 66, easeInOut);
  const card = step(f, 20, 52);
  return (
    <>
      <svg width={W} height={H} style={{ position: 'absolute', inset: 0, opacity: 1 - out }}>
        <path d={d} fill="none" stroke={color.darkGold} strokeOpacity={0.25} strokeWidth={4} strokeDasharray="2 14" strokeLinecap="round" />
        <path d={d} fill="none" stroke={color.darkGold} strokeWidth={7} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - reach} />
        {stops.map(([name, x, y], i) => {
          const p = step(f, 10 + i * 15, 28 + i * 15);
          return <g key={name}><circle cx={x} cy={y} r={40 * p} fill={color.darkGold} fillOpacity={0.2} /><circle cx={x} cy={y} r={15 * p} fill={color.darkGold} /></g>;
        })}
      </svg>
      {stops.map(([name, x, y], i) => {
        const p = step(f, 12 + i * 15, 32 + i * 15);
        return <div key={name} lang="tr" style={{ ...big, left: x - 200, width: 400, textAlign: 'center', top: y + 48, fontSize: pick(56, 68), color: color.darkInk, opacity: p * (1 - out), transform: `translateY(${(1 - p) * 20}px)` }}>{name}</div>;
      })}
      <AbsoluteFill style={{ perspective: 2000 }}>
        <FloatingCard name="card-journey" w={pick(620, 760)} ratio={129 / 823} radius={0.05} x={pick(450, 540)} y={pick(730, 500) + (1 - card) * 60} ry={mix(20, 6, card)} opacity={card * (1 - out)} />
      </AbsoluteFill>
      <TextReveal shot={shot} y={0.4} width={760} start={7} />
    </>
  );
};

/** The widget names cross the frame at the scale of the home screen itself. */
export const Widgets = ({ shot }: P) => {
  const f = useCurrentFrame();
  const { W, pick } = useLayout();
  const out = step(f, lengthOf(shot) - 10, lengthOf(shot) - 1);
  const t = step(f, 0, lengthOf(shot) + 18, (v) => v);
  return (
    <>
      <AbsoluteFill style={{ perspective: 1800, opacity: 1 - out }}>
        <AbsoluteFill style={{ transform: `rotateX(${mix(14, 6, t)}deg) rotateY(${mix(pick(-12, -8), pick(6, 4), t)}deg)` }}>
          {shot.sub.split(' · ').map((name, i) => {
            const p = step(f, 9 + i * 11, 41 + i * 11);
            return (
              <div key={name} lang="tr" style={{ ...big, left: 0, width: W, textAlign: 'center', top: pick(350, 640) + i * pick(190, 300), fontSize: pick(158, 118), color: i === 1 ? color.gold : color.ink, opacity: p, transform: `translateX(${(1 - p) * (i % 2 ? -1 : 1) * W * 0.4 + (t - 0.5) * (i % 2 ? -50 : 50)}px)` }}>
                {name}
              </div>
            );
          })}
        </AbsoluteFill>
      </AbsoluteFill>
      <TextReveal shot={shot} phone="below" hideSub start={7} />
    </>
  );
};

/** Every language in its own script. */
export const Languages = ({ shot }: P) => {
  const f = useCurrentFrame();
  const { W, pick } = useLayout();
  const out = step(f, lengthOf(shot) - 10, lengthOf(shot) - 1);
  const spots = pick<[number, number][]>(
    [[480, 420], [1300, 390], [960, 590], [500, 760], [1420, 750]],
    [[400, 560], [690, 800], [400, 1040], [660, 1290], [430, 1540]],
  );
  return (
    <>
      {shot.sub.split(' · ').map((name, i) => {
        const p = step(f, 10 + i * 9, 38 + i * 9);
        const arabic = /[؀-ۿ]/.test(name);
        const [x, y] = spots[i]!;
        return (
          <bdi key={name} style={{ ...big, letterSpacing: 0, fontWeight: arabic ? 400 : 800, left: x - W / 2, width: W, textAlign: 'center', top: y, translate: '0 -50%', fontSize: pick(150, 150), color: i % 2 ? color.gold : color.ink, opacity: p * (1 - out), transform: `scale(${mix(0.6, 1, p) + f * 0.0004}) translateY(${(1 - p) * 60}px)`, filter: p < 1 ? `blur(${(1 - p) * 12}px)` : undefined }}>
            {name}
          </bdi>
        );
      })}
      <TextReveal shot={shot} phone="below" hideSub />
    </>
  );
};
