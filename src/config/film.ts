import raw from '../../storyboard/scenes.json';
import found from './available-assets.json';

export type Shot = {
  from: number;
  to: number;
  title: string;
  sub: string;
  note?: string;
  assets: string[];
  features: string[];
  status: 'retake' | 'pending' | 'brand';
};
export type Scene = { id: string; title: string; transition: string; shots: Shot[] };
export type Film = { fps: number; totalFrames: number; language: string; scenes: Scene[] };

/** The approved storyboard is the only source of timing, captions and assets. */
export const film = raw as Film;

const available: Record<string, { seconds?: number }> = found;
export const hasAsset = (path: string) => path in available;
export const videoSeconds = (path: string) => available[path]?.seconds ?? 0;

export const sceneStart = (s: Scene) => s.shots[0]!.from;
export const sceneEnd = (s: Scene) => s.shots[s.shots.length - 1]!.to + 1;
