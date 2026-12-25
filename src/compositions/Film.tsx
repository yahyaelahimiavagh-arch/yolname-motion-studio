// The 120-second film: the 3D stage, the words over it and the sound under it.
import type { CSSProperties } from 'react';
import { AbsoluteFill, Html5Audio, interpolateColors, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { Stage } from '../cine/Stage';
import { beats, filmCuts, type FilmCut } from '../config/launch';
import { useCineFonts } from '../config/fonts';
import { easeInOut, step, useLayout } from '../config/theme';
import { Letters, Line } from '../components/CineText';

const cream = '#FBF3DF', green = '#17382C', gold = '#F4CA78', quiet = '#4F5B53', sand = '#D9CFB6';
type Place = CSSProperties & { size?: number };
const left = (top: number, size = 100): Place => ({ left: 120, top, textAlign: 'left', size });
const right = (top: number, size = 100): Place => ({ right: 120, top, textAlign: 'right', size });
const mid = (top: number, size = 100): Place => ({ left: 0, right: 0, top, textAlign: 'center', size });
/** Where the words of each shot stand: landscape, portrait. */
const places: Record<string, [Place, Place]> = {
  hero: [{ left: 1262, top: 580 }, mid(1760)],
  tabs: [mid(64, 84), mid(190, 82)],
  quran: [left(430, 112), mid(170, 118)],
  recite: [right(400, 104), mid(150, 98)],
  tajweed: [left(400, 132), mid(170, 118)],
  meal: [right(330, 112), mid(150, 118)],
  search: [right(410, 108), mid(170, 104)],
  prayer: [{ right: 120, bottom: 64, textAlign: 'right' }, { left: 72, right: 72, bottom: 190, textAlign: 'center' }],
  reminders: [left(410, 100), mid(1430, 100)],
  qibla: [left(390, 150), mid(190, 118)],
  tracking: [mid(80, 92), mid(170, 84)],
  kaza: [left(410, 80), mid(1610, 92)],
  dhikr: [{ right: 130, bottom: 130, textAlign: 'right', size: 92 }, { left: 0, right: 0, bottom: 175, textAlign: 'center', size: 104 }],
  library: [left(410, 124), mid(150, 104)],
  history: [left(410, 116), mid(1480, 108)],
  esma: [left(420, 92), mid(122, 104)],
  dua: [right(410, 104), mid(150, 110)],
  hatim: [left(390, 104), mid(104, 92)],
  journey: [left(96, 88), mid(190, 100)],
  checklist: [left(400, 128), mid(150, 108)],
  tawaf: [left(410, 104), mid(150, 100)],
  tours: [left(380, 104), mid(1240, 104)],
  widgets: [mid(140, 112), mid(330, 104)],
  languages: [mid(110, 96), mid(170, 100)],
  theme: [left(410, 128), mid(150, 104)],
};

const Words = ({ cut }: { cut: FilmCut }) => {
  const { pick } = useLayout(), f = useCurrentFrame();
  const { size = 40, ...place } = pick(...places[cut.id]!),
    // In landscape the dua page slides in past the words, so they wait until it stands still.
    at = cut.id === 'dua' ? pick(48, cut.at!) : cut.at ?? 12, out = cut.length - 9, ink = cut.ink;
  // The theme shot turns to night, so its words turn with it.
  const night = cut.id === 'theme' ? step(f, beats.theme, beats.theme + 12, easeInOut) : 0;
  const main = ink ? interpolateColors(night, [0, 1], [green, cream]) : cream, small = ink ? quiet : sand;
  const lines = cut.titleIn3D ? [] : pick(cut.title, cut.id === 'qibla' ? [cut.title.join(' ')] : cut.title);
  const shadow = ink ? undefined : '0 2px 40px rgba(1,10,7,.85), 0 1px 10px rgba(1,10,7,.5)';
  return (
    <div style={{ position: 'absolute', textShadow: shadow, ...place }}>
      {lines.map((t, i) => <Letters key={t} text={t} at={at + i * 6} out={out} size={size} color={i === 1 && !ink ? gold : main} spread={0.7} />)}
      {cut.sub ? <Line text={cut.sub} at={at + 14} out={out} size={pick(40, 44)} weight={cut.titleIn3D ? 500 : 400} color={cut.titleIn3D && ink ? green : small} style={{ marginTop: lines.length ? 16 : 0 }} /> : null}
      {cut.note ? <Line text={cut.note} at={6} out={out} size={pick(26, 30)} color={small} style={{ marginTop: 8 }} /> : null}
    </div>
  );
};
const Opening = ({ cut }: { cut: FilmCut }) => {
  const { pick } = useLayout();
  const place: CSSProperties = { position: 'absolute', left: 0, right: 0, top: pick(560, 1010), textAlign: 'center', textShadow: '0 4px 60px rgba(2,12,8,.95), 0 2px 16px rgba(2,12,8,.8)' };
  return <>
    <div style={place}><Letters text={cut.title[0]!} at={18} out={74} size={pick(124, 122)} color={cream} /></div>
    <div style={place}><Letters text={cut.title[1]!} at={84} out={150} size={pick(124, 112)} color={cream} spread={0.9} /></div>
  </>;
};
const Ending = ({ cut }: { cut: FilmCut }) => {
  const { pick } = useLayout(), at = cut.at!, rule = step(useCurrentFrame(), at + 40, at + 64, easeInOut);
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: pick(680, 1090), textAlign: 'center' }}>
      <Letters text={cut.title[0]!} at={at} size={pick(168, 190)} color={cream} spread={2} style={{ textShadow: '0 0 60px rgba(2,12,8,.9)' }} />
      <Line text={cut.sub!} at={at + 28} size={pick(42, 46)} color="#EADFC4" style={{ marginTop: 10 }} />
      <div style={{ width: 120, height: 2, margin: '26px auto 22px', background: 'linear-gradient(90deg,#C7932D,#F4CA78)', transform: `scaleX(${rule})` }} />
      <Line text={cut.note!} at={at + 50} size={pick(34, 40)} weight={500} color={gold} />
    </div>
  );
};

export type FilmProps = { samples: number; sound: boolean };
export const Film = ({ samples, sound }: FilmProps) => {
  if (!useCineFonts()) return null;
  return (
    <AbsoluteFill style={{ background: '#020806' }}>
      <Stage samples={samples} cuts={filmCuts} />
      {filmCuts.map((cut) => {
        const Layer = cut.id === 'opening' ? Opening : cut.id === 'ending' ? Ending : places[cut.id] ? Words : null;
        return Layer ? <Sequence key={cut.id} from={cut.from} durationInFrames={cut.length}><Layer cut={cut} /></Sequence> : null;
      })}
      {sound ? <Html5Audio src={staticFile('local/film.wav')} /> : null}
    </AbsoluteFill>
  );
};
