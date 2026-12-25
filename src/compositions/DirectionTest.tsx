import type { CSSProperties } from 'react';
import { AbsoluteFill, Html5Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Stage } from '../cine/Stage';
import { testCuts, words } from '../config/direction-test';
import { useCineFonts } from '../config/fonts';
import { easeInOut, step, useLayout } from '../config/theme';
import { Letters, Line } from '../components/CineText';

const cream = '#FBF3DF', green = '#17382C';

const at = (s: CSSProperties): CSSProperties => ({ position: 'absolute', ...s });

const OpeningWords = () => {
  const { pick } = useLayout();
  const place = at({ left: 0, right: 0, top: pick(560, 1010), textAlign: 'center', textShadow: '0 4px 60px rgba(2,12,8,.95), 0 2px 16px rgba(2,12,8,.8)' });
  return <>
    <div style={place}><Letters text={words.opening[0]} at={10} out={42} size={pick(124, 122)} color={cream} /></div>
    <div style={place}><Letters text={words.opening[1]} at={47} out={86} size={pick(124, 112)} color={cream} spread={0.8} /></div>
  </>;
};
const PrayerWords = () => {
  const { pick } = useLayout();
  return (
    <div style={at(pick<CSSProperties>({ right: 120, bottom: 64, textAlign: 'right' }, { left: 72, right: 72, bottom: 190, textAlign: 'center' }))}>
      <Line text={words.prayer[1]} at={24} size={pick(40, 44)} weight={500} color={green} />
      <Line text={words.prayer[2]} at={6} size={pick(25, 30)} color="#4F5B53" style={{ marginTop: 8 }} />
    </div>
  );
};
const QiblaWords = () => {
  const { pick } = useLayout();
  return pick(
    <div style={at({ left: 120, top: 390 })}>
      <Letters text={words.qibla[0]} at={14} size={150} color={cream} />
      <Letters text={words.qibla[1]} at={20} size={150} color="#F4CA78" />
    </div>,
    <div style={at({ left: 0, right: 0, top: 190, textAlign: 'center' })}>
      <Letters text={`${words.qibla[0]} ${words.qibla[1]}`} at={14} size={118} color={cream} />
    </div>,
  );
};
const DhikrWords = () => {
  const { pick } = useLayout();
  return (
    <div style={at(pick<CSSProperties>({ right: 130, bottom: 130, textAlign: 'right' }, { left: 0, right: 0, bottom: 175, textAlign: 'center' }))}>
      <Letters text={words.dhikr[0]} at={18} size={pick(92, 104)} color={cream} />
      <Line text={words.dhikr[1]} at={30} size={pick(36, 42)} color="#D9CFB6" />
    </div>
  );
};
const QuranWords = () => {
  const { pick } = useLayout();
  return (
    <div style={at(pick<CSSProperties>({ left: 130, top: 440 }, { left: 0, right: 0, top: 170, textAlign: 'center' }))}>
      <Letters text={words.quran[0]} at={6} size={pick(112, 118)} color={green} spread={0.6} />
      <Line text={words.quran[1]} at={18} size={pick(38, 44)} color="#4F5B53" style={{ marginTop: 14 }} />
    </div>
  );
};
const EndingWords = () => {
  const { pick } = useLayout();
  const rule = step(useCurrentFrame(), 50, 70, easeInOut);
  return (
    <div style={at({ left: 0, right: 0, top: pick(680, 1090), textAlign: 'center' })}>
      <Letters text={words.ending[0]} at={24} size={pick(168, 190)} color={cream} spread={1.6} style={{ textShadow: '0 0 60px rgba(2,12,8,.9)' }} />
      <Line text={words.ending[1]} at={42} size={pick(42, 46)} color="#EADFC4" style={{ marginTop: 10 }} />
      <div style={{ width: 120, height: 2, margin: '26px auto 22px', background: 'linear-gradient(90deg,#C7932D,#F4CA78)', transform: `scaleX(${rule})` }} />
      <Line text={words.ending[2]} at={56} size={pick(34, 40)} weight={500} color="#F4CA78" />
    </div>
  );
};
const layers: Record<string, () => React.JSX.Element> = { opening: OpeningWords, prayer: PrayerWords, qibla: QiblaWords, dhikr: DhikrWords, quran: QuranWords, ending: EndingWords };

export type TestProps = { samples: number; sound: boolean };
export const DirectionTest = ({ samples, sound }: TestProps) => {
  const ready = useCineFonts();
  if (!ready) return null;
  return (
    <AbsoluteFill style={{ background: '#020806' }}>
      <Stage samples={samples} cuts={testCuts} />
      {testCuts.map(({ id, from, to }) => {
        const Layer = layers[id];
        return Layer ? <Sequence key={id} from={from} durationInFrames={to - from + 1}><Layer /></Sequence> : null;
      })}
      {sound ? <Html5Audio src={staticFile('local/direction-test.wav')} /> : null}
    </AbsoluteFill>
  );
};
