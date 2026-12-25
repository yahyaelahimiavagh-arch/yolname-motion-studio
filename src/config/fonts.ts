import '@fontsource/marcellus/400.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/800.css';
import '@fontsource/noto-sans-arabic/400.css';
import { useEffect, useState } from 'react';
import { cancelRender, continueRender, delayRender } from 'remotion';

const load = async () => {
  const sets = await Promise.all([
    document.fonts.load('400 40px Roboto', 'Aâğış Рус'),
    document.fonts.load('800 40px Roboto', 'Aâğış'),
    document.fonts.load("400 40px 'Noto Sans Arabic'", 'العربية فارسی'),
  ]);
  if (sets.some((s) => s.length === 0)) throw new Error('A film font did not load');
};

const loadCine = async () => {
  const sets = await Promise.all([
    document.fonts.load('40px Marcellus', 'Yolâğışİı'), document.fonts.load('400 40px Roboto', 'Aâğış'), document.fonts.load('500 40px Roboto', 'Aâğış'),
    document.fonts.load('400 40px Roboto', 'Рус'), document.fonts.load("400 40px 'Noto Sans Arabic'", 'العربية فارسی'),
  ]);
  if (sets.some((s) => s.length === 0)) throw new Error('A film font did not load');
};

/**
 * True once the local font files are ready. Nothing is drawn before that,
 * because text is measured to fit and must not be measured in a fallback font.
 */
const useLoaded = (loadAll: () => Promise<void>) => {
  const [ready, setReady] = useState(false);
  const [handle] = useState(() => delayRender('Loading fonts'));
  useEffect(() => {
    loadAll().then(() => setReady(true)).catch((e) => cancelRender(e));
  }, []);
  useEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  return ready;
};
export const useFonts = () => useLoaded(load);
export const useCineFonts = () => useLoaded(loadCine);
