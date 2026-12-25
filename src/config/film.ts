import raw from '../../storyboard/scenes.json';

export type Shot = { from: number; to: number; title: string; sub: string; note?: string; features: string[] };
export type Scene = { id: string; title: string; shots: Shot[] };
export type Film = { fps: number; totalFrames: number; language: string; scenes: Scene[] };

/** The approved storyboard is the only source of timing and captions. */
export const film = raw as Film;

/** Scene 01 plays as one continuous shot; every other shot stands alone. */
export const shots: Shot[] = film.scenes.flatMap((s) =>
  s.id === '01' ? [{ ...s.shots[1]!, from: 0 }] : s.shots,
);
export const lengthOf = (s: Shot) => s.to - s.from + 1;
