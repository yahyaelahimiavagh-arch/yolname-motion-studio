import { Composition } from 'remotion';
import { LaunchFilm } from './compositions/LaunchFilm';
import { film } from './config/film';

export const Root = () => (
  <>
    <Composition id="launch-landscape" component={LaunchFilm} width={1920} height={1080}
      fps={film.fps} durationInFrames={film.totalFrames} defaultProps={{ layout: 'landscape' as const }} />
    <Composition id="launch-portrait" component={LaunchFilm} width={1080} height={1920}
      fps={film.fps} durationInFrames={film.totalFrames} defaultProps={{ layout: 'portrait' as const }} />
  </>
);
