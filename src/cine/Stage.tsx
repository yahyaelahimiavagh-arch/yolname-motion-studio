import { useLayoutEffect, useRef } from 'react';
import { cancelRender, continueRender, delayRender, useCurrentFrame, useVideoConfig } from 'remotion';
import * as THREE from 'three';
import { mix, step } from '../config/theme';
import type { Entry } from '../config/launch';
import { Engine, type Shot3D } from './engine';
import { inOut, type Make } from './kit';
import { testShots } from './shots';
import { dayShots } from './shots-day';
import { quranShots } from './shots-quran';

const makers: Record<string, Make> = { ...testShots, ...quranShots, ...dayShots };
export type StageCut = { id: string; from: number; to: number; entry?: Entry; pace?: number; ink?: boolean };
/** Length of each transition in frames. */
const entryFrames: Record<Entry, number> = { cut: 0, dissolve: 18, star: 16, wipe: 14 };

/** Runs a shot slower or faster than it was directed. */
const paced = (shot: Shot3D, pace: number): Shot3D =>
  pace === 1 ? shot : { ...shot, prepare: shot.prepare && ((f) => shot.prepare!(f * pace)), pose: (f) => shot.pose(f * pace) };
const free = (shot: Shot3D) => shot.scene.traverse((o) => {
  const m = o as THREE.Mesh; if (!m.isMesh) return;
  m.geometry.dispose();
  for (const k of Array.isArray(m.material) ? m.material : [m.material]) { (k as THREE.MeshBasicMaterial).map?.dispose(); k.dispose(); }
});
const starPath = (g: CanvasRenderingContext2D, x: number, y: number, R: number, turn: number) => {
  g.beginPath();
  for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8 + turn, r = i % 2 ? (R * Math.SQRT1_2) / Math.cos(Math.PI / 8) : R; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); }
  g.closePath();
};

/** Draws the 3D film into one canvas and holds each frame until it is ready. */
export const Stage = ({ samples, cuts }: { samples: number; cuts: readonly StageCut[] }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const state = useRef<{ engine?: Engine; gl?: HTMLCanvasElement; layer?: HTMLCanvasElement; shots: Record<string, Promise<Shot3D>> }>({ shots: {} });
  const frame = useCurrentFrame();
  const { width: W, height: H } = useVideoConfig();
  useLayoutEffect(() => {
    const handle = delayRender(`3D frame ${frame}`, { timeoutInMilliseconds: 180000 });
    let live = true;
    const draw = async () => {
      const st = state.current;
      if (!st.engine) {
        st.gl = document.createElement('canvas'); st.gl.width = W; st.gl.height = H; st.engine = new Engine(st.gl, W, H);
        st.layer = document.createElement('canvas'); st.layer.width = W; st.layer.height = H;
      }
      const at = cuts.findIndex((c) => frame >= c.from && frame <= c.to), cut = cuts[at]!, before = cuts[at - 1], f = frame - cut.from;
      const get = async (c: StageCut) => paced(await (st.shots[c.id] ??= makers[c.id]!(st.engine!.renderer, H > W)), c.pace ?? 1);
      const length = entryFrames[cut.entry ?? 'cut'], p = length && before ? step(f, -1, length, inOut) : 1;
      const now = await get(cut), old = p < 1 ? await get(before!) : null;
      await now.prepare?.(f); await old?.prepare?.(frame - before!.from);
      if (!live) return;
      const g = ref.current!.getContext('2d')!, l = st.layer!.getContext('2d')!;
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      if (old) {
        st.engine.render(old, frame - before!.from, samples); g.drawImage(st.gl!, 0, 0);
        st.engine.render(now, f, samples);
        l.globalCompositeOperation = 'source-over'; l.clearRect(0, 0, W, H);
        if (cut.entry === 'dissolve') {
          // A breath through plain colour: two screens never lie over each other, so nothing covers a sacred page.
          if (p > 0.5) g.drawImage(st.gl!, 0, 0);
          g.globalAlpha = Math.min(1, (1 - Math.abs(p * 2 - 1)) * 1.02); g.fillStyle = cut.ink ? '#d8cfbe' : '#031a13'; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
        }
        if (cut.entry === 'star') {
          // The khatam star of the opening opens onto the next scene, with a gold edge.
          const R = p * Math.hypot(W, H) * 0.78, turn = mix(-0.5, 0, p);
          starPath(l, W / 2, H / 2, R, turn); l.fill(); l.globalCompositeOperation = 'source-in'; l.drawImage(st.gl!, 0, 0); g.drawImage(st.layer!, 0, 0);
          starPath(g, W / 2, H / 2, R, turn); g.lineWidth = Math.min(W, H) * 0.012; g.strokeStyle = '#e2b050'; g.lineJoin = 'miter'; g.stroke(); g.lineWidth *= 0.25; g.strokeStyle = '#fff0c4'; g.stroke();
        }
        if (cut.entry === 'wipe') {
          // A slanted edge of daylight passes over the picture.
          const slant = H * 0.36, soft = W * 0.22, x = mix(-slant - soft, W + slant, p), n = Math.hypot(1, 0.36);
          const shade = l.createLinearGradient(x, 0, x + soft / n, (soft / n) * 0.36); shade.addColorStop(0, 'rgba(0,0,0,1)'); shade.addColorStop(1, 'rgba(0,0,0,0)');
          l.fillStyle = shade; l.fillRect(0, 0, W, H); l.globalCompositeOperation = 'source-in'; l.drawImage(st.gl!, 0, 0); g.drawImage(st.layer!, 0, 0);
          const light = g.createLinearGradient(x - soft * 0.4, -soft * 0.144, x + soft, soft * 0.36); light.addColorStop(0, 'rgba(255,226,160,0)'); light.addColorStop(0.5, `rgba(255,222,150,${0.55 * Math.sin(Math.PI * p)})`); light.addColorStop(1, 'rgba(255,226,160,0)');
          g.globalCompositeOperation = 'lighter'; g.fillStyle = light; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
        }
      } else { st.engine.render(now, f, samples); g.drawImage(st.gl!, 0, 0); }
      // Only the neighbours of the current shot stay in memory.
      const keep = [cuts[at - 1]?.id, cut.id, cuts[at + 1]?.id];
      for (const id of Object.keys(st.shots)) if (!keep.includes(id)) { free(await st.shots[id]!); delete st.shots[id]; }
    };
    draw().then(() => continueRender(handle)).catch((e) => cancelRender(e));
    return () => { live = false; continueRender(handle); };
  }, [frame, W, H, samples, cuts]);
  return <canvas ref={ref} width={W} height={H} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }} />;
};
