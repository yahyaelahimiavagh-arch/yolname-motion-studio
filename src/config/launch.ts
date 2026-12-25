// The 120-second launch film: order, length, transitions and words.
// Captions come from the approved storyboard. Only the opening line is new
// (approved by the owner on 25 December 2026 with the direction test).
import { dhikrTaps, QIBLA_FOUND, rowLands } from './direction-test.ts';

/** How a shot takes over from the one before it. */
export type Entry = 'cut' | 'dissolve' | 'star' | 'wipe';
type Def = {
  id: string; length: number; entry: Entry; features: string[];
  /** Speed of the 3D direction: below 1 the shot breathes longer. */
  pace?: number;
  /** Words: title lines, supporting line, note. `ink` is dark type on ivory. */
  title: string[]; sub?: string; note?: string; ink?: boolean; at?: number;
  /** The title stands inside the 3D scene; only the smaller lines are drawn here. */
  titleIn3D?: boolean;
};
const defs: Def[] = [
  { id: 'opening', length: 180, entry: 'cut', pace: 0.585, features: [], title: ['Her yolculuk', 'bir niyetle başlar.'] },
  { id: 'hero', length: 140, entry: 'cut', pace: 0.62, features: ['F01'], title: ['Gününüz', 'tek ekranda'], titleIn3D: true, sub: 'Sıradaki namaz ve kalan süre', at: 78 },
  { id: 'tabs', length: 140, entry: 'star', features: ['F01'], title: ['Beş bölüm, tek dokunuş'], at: 14 },
  { id: 'quran', length: 160, entry: 'dissolve', pace: 0.47, features: ['F02'], title: ["Kur'an-ı Kerim"], sub: 'Medine Mushafı · 604 sayfa', ink: true, at: 20 },
  { id: 'recite', length: 190, entry: 'dissolve', features: ['F03'], title: ['Tilaveti âyet', 'âyet izleyin'], at: 20 },
  { id: 'tajweed', length: 130, entry: 'dissolve', features: ['F02'], title: ['Renkli', 'tecvid'], at: 18 },
  { id: 'meal', length: 130, entry: 'dissolve', features: ['F04'], title: ['Türkçe meâl'], ink: true, at: 18 },
  { id: 'tefsir', length: 70, entry: 'dissolve', features: ['F05'], title: ['Tefsir'], titleIn3D: true },
  { id: 'search', length: 110, entry: 'star', features: ['F06'], title: ['Âyetlerin', 'içinde arayın'], at: 12 },
  { id: 'prayer', length: 170, entry: 'wipe', pace: 0.55, features: ['F07'], title: ['Namaz vakitleri'], titleIn3D: true, sub: 'Kalan süreyle birlikte', note: 'Vakitler yaklaşık hesaplanır; resmî takvimle karşılaştırın.', ink: true, at: 24 },
  { id: 'reminders', length: 120, entry: 'star', features: ['F08'], title: ['Her namaz için', 'ayrı hatırlatma'], at: 16 },
  { id: 'qibla', length: 150, entry: 'cut', pace: 0.55, features: ['F11'], title: ['Kıble', 'pusulası'], at: 34 },
  { id: 'tracking', length: 130, entry: 'wipe', features: ['F09'], title: ['Beş vaktinizi işaretleyin'], ink: true, at: 10 },
  { id: 'kaza', length: 120, entry: 'star', features: ['F10'], title: ['Kaza namazlarınızı', 'takip edin'], at: 14 },
  { id: 'dhikr', length: 160, entry: 'dissolve', pace: 0.52, features: ['F12'], title: ['Zikirmatik'], sub: '33, 99 veya serbest hedef', at: 34 },
  { id: 'library', length: 80, entry: 'wipe', features: ['F13'], title: ['Zikir ve', 'salavatlar'], ink: true, at: 10 },
  { id: 'history', length: 80, entry: 'star', features: ['F14'], title: ['Geçmişiniz', 'gün gün'], at: 8 },
  { id: 'esma', length: 130, entry: 'dissolve', features: ['F15'], title: ["Esmâü'l-Hüsnâ"], sub: '99 güzel isim', at: 14 },
  { id: 'dua', length: 130, entry: 'dissolve', features: ['F16'], title: ['56 Nebevî duâ'], sub: 'Arapça · Türkçe okunuş · anlam', ink: true, at: 14 },
  { id: 'hatim', length: 140, entry: 'dissolve', features: ['F17'], title: ['Hatim', 'planınızı kurun'], sub: 'Günlük hedef ve ilerleme', at: 18 },
  { id: 'journey', length: 120, entry: 'star', features: ['F18'], title: ['Umre yolculuğunuz', 'bir arada'], at: 12 },
  { id: 'checklist', length: 100, entry: 'wipe', features: ['F19'], title: ['Hazırlık', 'listesi'], ink: true, at: 10 },
  { id: 'tawaf', length: 120, entry: 'star', features: ['F20'], title: ['Tavaf ve', "sa'y sayaçları"], at: 12 },
  { id: 'tours', length: 120, entry: 'cut', features: ['F21'], title: ['Umre, hac ve', 'kültür turları'], sub: 'Server Turizm', at: 30 },
  { id: 'widgets', length: 80, entry: 'star', features: ['F22'], title: ['Ana ekranınızda'], at: 6 },
  { id: 'languages', length: 90, entry: 'cut', features: ['F23'], title: ['Beş dilde'], at: 6 },
  { id: 'theme', length: 110, entry: 'wipe', features: ['F24'], title: ['Açık ve', 'koyu tema'], ink: true, at: 10 },
  { id: 'ending', length: 200, entry: 'cut', pace: 0.6, features: [], title: ['Yolnâme'], sub: 'Manevi yolculuğunuza eşlik eder.', note: "Google Play'den indirin", at: 42 },
];

export type FilmCut = Def & { from: number; to: number };
let cursor = 0;
export const filmCuts: FilmCut[] = defs.map((d) => { const from = cursor; cursor += d.length; return { ...d, from, to: cursor - 1 }; });
export const FILM_FRAMES = 3600;
if (cursor !== FILM_FRAMES) throw new Error(`The film is ${cursor} frames long, not ${FILM_FRAMES}`);
export const cutOf = (id: string) => filmCuts.find((c) => c.id === id)!;

// Beats shared by picture and sound (frames local to their shot).
const pace = (id: string) => cutOf(id).pace ?? 1;
export const beats = {
  tabs: [22, 43, 64, 85],
  lanterns: [14, 28, 42, 56, 70],
  tracks: [18, 32, 46, 60, 74],
  checks: Array.from({ length: 8 }, (_, i) => 46 + i * 5),
  /** The recording reaches these laps at these frames of the prepared sequence. */
  lapsInClip: [23, 41, 50, 60, 69, 77, 87],
  names: [0, 26, 48, 70, 92, 112],
  prayer: rowLands.map((f) => f / pace('prayer')),
  qibla: QIBLA_FOUND / pace('qibla'),
  dhikr: dhikrTaps.map((f) => f / pace('dhikr')),
  route: [14, 34, 54, 74],
  tours: [8, 30, 48],
  theme: 50,
};
/** Clip frame of the tawaf recording at a film frame, and back. */
export const tawafClip = (f: number) => Math.min(99, 12 + f * 0.86);
export const laps = beats.lapsInClip.map((c) => (c - 12) / 0.86);
