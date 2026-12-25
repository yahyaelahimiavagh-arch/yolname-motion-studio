import { Composition } from 'remotion';
import { LaunchFilm } from './compositions/LaunchFilm';
import { Film } from './compositions/Film';
import { FILM_FRAMES } from './config/launch';
import { DirectionTest } from './compositions/DirectionTest';
import { TEST_FRAMES } from './config/direction-test';
import { film } from './config/film';

export const Root = () => (
  <>
    <Composition id="launch-landscape" component={LaunchFilm} width={1920} height={1080}
      fps={film.fps} durationInFrames={film.totalFrames} />
    <Composition id="launch-portrait" component={LaunchFilm} width={1080} height={1920}
      fps={film.fps} durationInFrames={film.totalFrames} />
    <Composition id="film-landscape" component={Film} width={1920} height={1080}
      fps={film.fps} durationInFrames={FILM_FRAMES} defaultProps={{ samples: 64, sound: true }} />
    <Composition id="film-portrait" component={Film} width={1080} height={1920}
      fps={film.fps} durationInFrames={FILM_FRAMES} defaultProps={{ samples: 64, sound: true }} />
    <Composition id="direction-landscape" component={DirectionTest} width={1920} height={1080}
      fps={film.fps} durationInFrames={TEST_FRAMES} defaultProps={{ samples: 64, sound: true }} />
    <Composition id="direction-portrait" component={DirectionTest} width={1080} height={1920}
      fps={film.fps} durationInFrames={TEST_FRAMES} defaultProps={{ samples: 64, sound: true }} />
  </>
);
