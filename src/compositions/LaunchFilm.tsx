import { AbsoluteFill, Sequence } from 'remotion';
import { BrandBackground } from '../components/BrandBackground';
import { film, sceneEnd, sceneStart } from '../config/film';
import { useFonts } from '../config/fonts';
import type { Layout } from '../config/theme';
import { Closing, Opening } from '../scenes/BrandScenes';
import { FeatureScene } from '../scenes/FeatureScene';

export const LaunchFilm = ({ layout }: { layout: Layout }) => {
  if (!useFonts()) return null;
  return (
    <AbsoluteFill>
      <BrandBackground />
      {film.scenes.map((scene) => {
        const View = scene.id === '01' ? Opening : scene.id === '12' ? Closing : FeatureScene;
        return (
          <Sequence key={scene.id} name={`${scene.id} ${scene.title}`} from={sceneStart(scene)} durationInFrames={sceneEnd(scene) - sceneStart(scene)}>
            <View scene={scene} layout={layout} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
