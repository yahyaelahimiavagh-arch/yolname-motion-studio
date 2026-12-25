// Timing and words of the 20-second creative direction test.
export type Cut = { id: string; from: number; to: number };
export const testCuts = [
  { id: 'opening', from: 0, to: 104 },
  { id: 'hero', from: 105, to: 179 },
  { id: 'prayer', from: 180, to: 269 },
  { id: 'qibla', from: 270, to: 344 },
  { id: 'dhikr', from: 345, to: 419 },
  { id: 'quran', from: 420, to: 494 },
  { id: 'ending', from: 495, to: 599 },
] as const satisfies readonly Cut[];
export const TEST_FRAMES = 600;

/** Approved captions, except `opening`, which is new and awaits the owner's approval. */
export const words = {
  opening: ['Her yolculuk', 'bir niyetle başlar.'],
  hero: ['Gününüz', 'tek ekranda'],
  prayer: ['Namaz vakitleri', 'Kalan süreyle birlikte', 'Vakitler yaklaşık hesaplanır; resmî takvimle karşılaştırın.'],
  qibla: ['Kıble', 'pusulası'],
  dhikr: ['Zikirmatik', '33, 99 veya serbest hedef'],
  quran: ["Kur'an-ı Kerim", 'Medine Mushafı · 604 sayfa'],
  ending: ['Yolnâme', 'Manevi yolculuğunuza eşlik eder.', "Google Play'den indirin"],
} as const;

/** Frames (local to the shot) at which the counter reaches 1 to 33. */
export const dhikrTaps = Array.from({ length: 33 }, (_, i) => 7 + 47 * ((i + 1) / 33) ** 0.72);
export const dhikrCount = (f: number) => dhikrTaps.filter((t) => t <= f).length;
/** Local frame at which the recording says "Kıble bulundu". */
export const QIBLA_FOUND = 44;
/** Local frames at which each prayer row lands. */
export const rowLands = [20, 28, 36, 44, 52];
