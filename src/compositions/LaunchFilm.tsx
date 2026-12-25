import type { FC } from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame } from 'remotion';
import { BrandBackground } from '../components/BrandBackground';
import { Transition } from '../components/Transition';
import { lengthOf, shots, type Shot } from '../config/film';
import { useFonts } from '../config/fonts';
import { isNight, moves, nightAt, OVERLAP } from '../config/motion';
import { useLayout } from '../config/theme';
import { Closing, Opening } from '../scenes/BrandScenes';
import * as F from '../scenes/FeatureScene';
import * as T from '../scenes/TypeScenes';

/** Which scene directs each shot, keyed by the shot's first frame. */
const scenes: Record<number, FC<{ shot: Shot }>> = {
  0: Opening, 240: F.Home, 390: F.Tabs,
  540: F.Mushaf, 720: F.Recitation, 930: F.Tajweed, 1080: F.Meal, 1180: T.Tafsir, 1280: F.Search,
  1380: F.PrayerTimes, 1530: T.Reminders, 1650: F.Qibla, 1800: T.Tracking, 1950: T.Kaza,
  2100: F.Zikirmatik, 2220: F.Library, 2290: T.History, 2360: F.Esma, 2460: F.Duas, 2610: F.Hatim,
  2760: T.Journey, 2860: F.Checklist, 2940: F.Tawaf, 3030: F.Tours,
  3120: T.Widgets, 3240: T.Languages, 3345: F.Theme, 3420: Closing,
};

export const LaunchFilm = () => {
  const ready = useFonts();
  const frame = useCurrentFrame();
  const { pick } = useLayout();
  /** An iris opens from something meaningful in the shot before it. */
  const origins: Record<number, [number, number]> = {
    240: pick([0.276, 0.463], [0.5, 0.36]),
    930: pick([0.29, 0.55], [0.5, 0.6]),
    1650: pick([0.72, 0.6], [0.5, 0.63]),
    2760: pick([0.28, 0.42], [0.5, 0.45]),
    3120: pick([0.68, 0.4], [0.5, 0.5]),
  };
  if (!ready) return null;
  return (
    <AbsoluteFill>
      <BrandBackground frame={frame} night={nightAt(frame)} />
      {shots.map((shot, i) => {
        const Scene = scenes[shot.from];
        if (!Scene) throw new Error(`No scene for the shot at frame ${shot.from}`);
        const next = shots[i + 1];
        const length = lengthOf(shot);
        return (
          <Sequence key={shot.from} name={shot.title} from={shot.from} durationInFrames={length + (next ? OVERLAP : 0)}>
            <Transition from={shot.from} length={length} enter={moves[shot.from]!} exit={next ? moves[next.from]! : 'cut'} origin={origins[shot.from]} night={isNight(shot.from) ? 1 : 0}>
              <Scene shot={shot} />
            </Transition>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
