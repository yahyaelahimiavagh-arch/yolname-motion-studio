// Shared tools of every shot: easing, studio light, sun, lattice.
import * as THREE from 'three';
import { Easing } from 'remotion';
import { step } from '../config/theme';
import type { Shot3D } from './engine';
import { goldMaterial, latticeGeometry, studio } from './props';

export type Make = (r: THREE.WebGLRenderer, portrait: boolean) => Promise<Shot3D>;
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const inOut = Easing.bezier(0.65, 0, 0.2, 1), out = Easing.bezier(0.16, 1, 0.3, 1), soft = Easing.bezier(0.4, 0, 0.2, 1);
export const linear = (x: number) => x;
export const s = (f: number, a: number, b: number, e: (x: number) => number = inOut) => step(f, a, b, e as typeof inOut);
export const lerp3 = (a: THREE.Vector3, b: THREE.Vector3, p: number) => a.clone().lerp(b, p);

/** Studio for the dark scenes: gold strip, warm white strip, emerald fill. */
export const nightStudio = (r: THREE.WebGLRenderer) => studio(r, '#02110c', [
  { at: [-9, 5, 5], size: [2.4, 12], color: '#ffd691', power: 13 },
  { at: [10, 3, 3], size: [1.6, 13], color: '#fff6e4', power: 11 },
  { at: [0, 12, 1], size: [12, 3], color: '#ffe6b8', power: 5 },
  { at: [-8, 1, -5], size: [1.6, 12], color: '#ffcf80', power: 9 },
  { at: [8, 1, -6], size: [1.6, 12], color: '#dff5e6', power: 7 },
  { at: [2, -3, -11], size: [10, 5], color: '#1f8a68', power: 1.6 },
  { at: [0, -10, 4], size: [10, 5], color: '#0f5a42', power: 1.1 },
]);
export const dayStudio = (r: THREE.WebGLRenderer) => studio(r, '#cfc4b1', [
  { at: [-8, 9, 3], size: [9, 7], color: '#fff3dc', power: 4 },
  { at: [10, 4, 2], size: [3, 10], color: '#ffffff', power: 3 },
  { at: [0, -8, 5], size: [14, 6], color: '#8d7a5c', power: 0.6 },
]);
export const setLight = (scene: THREE.Scene, r: THREE.WebGLRenderer, day: boolean, power: number) => {
  scene.environment = day ? dayStudio(r) : nightStudio(r); scene.environmentIntensity = power;
};
export const sun = (color: string, power: number, at: THREE.Vector3, area = 5) => {
  const l = new THREE.DirectionalLight(color, power);
  l.position.copy(at); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.01;
  Object.assign(l.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: 0.1, far: 40 });
  return l;
};
/** Casts the lattice's shadow without being visible itself. */
export const gobo = (R: number, bar: number, n: number) => {
  const m = new THREE.Mesh(latticeGeometry(R, bar, 0.02, n, n, 0.002), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  m.castShadow = true;
  return m;
};
/** Emerald stone lattice with a gold line inlaid along every bar. */
export const wall = (nx: number, ny: number) => {
  const g = new THREE.Group();
  const stone = new THREE.Mesh(latticeGeometry(1, 0.2, 0.26, nx, ny, 0.016), new THREE.MeshPhysicalMaterial({ color: '#0a4a38', roughness: 0.5, metalness: 0.55, clearcoat: 0.12, clearcoatRoughness: 0.3, specularIntensity: 0.4 }));
  const line = new THREE.Mesh(latticeGeometry(1, 0.036, 0.02, nx, ny, 0.004), goldMaterial(0.3));
  line.position.z = 0.142;
  g.add(stone, line);
  return g;
};
