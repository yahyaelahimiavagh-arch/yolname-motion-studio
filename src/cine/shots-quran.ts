// Film shots: the five sections, and everything around the Quran.
// Pages with sacred text always face the viewer, carry no reflections and are never covered.
import * as THREE from 'three';
import { beats } from '../config/launch';
import { mix } from '../config/theme';
import { gobo, lerp3, linear, out, s, setLight, soft, sun, V, wall, type Make } from './kit';
import { glow, goldMaterial, latticeGeometry, makeCard, makePhone, makeType, Reel, SCREEN_H, texture } from './props';

/** Dark emerald room: a glow on the back wall and a quiet lattice in front of it. */
export const nightRoom = (scene: THREE.Scene, r: THREE.WebGLRenderer, power = 0.9, light = 0.3) => {
  setLight(scene, r, false, power);
  const back = glow(18, '#1f8a6a', '#010705', light, 3); back.mesh.position.z = -5.6; scene.add(back.mesh);
  const relief = wall(13, 9); relief.position.z = -4.8; relief.rotation.z = Math.PI / 8; scene.add(relief);
  relief.children.forEach((c) => { const m = (c as THREE.Mesh).material as THREE.MeshPhysicalMaterial; m.envMap = scene.environment; m.envMapIntensity = 0.4; });
  return { back, relief };
};
/** Ivory wall with moving lattice shadows. */
export const dayWall = (scene: THREE.Scene, r: THREE.WebGLRenderer, z = -0.75) => {
  setLight(scene, r, true, 0.62);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: '#e4ddcf', roughness: 0.85 })); back.position.z = z; back.receiveShadow = true; scene.add(back);
  const key = sun('#fff0d8', 2.5, V(-5, 4.4, 6), 5); scene.add(key);
  const shade = gobo(0.62, 0.12, 11); scene.add(shade);
  const drift = (p: number, turn = 0.2) => { key.position.set(-5 + p * 0.7, 4.4, 6); shade.position.copy(key.position).multiplyScalar(0.3); shade.lookAt(0, 0, 0); shade.rotateZ(turn); };
  return { back, key, shade, drift };
};
/** Polished floor: a mirrored copy of the objects under dark glass. */
export const mirror = (scene: THREE.Scene, group: THREE.Object3D, y: number, color = '#03140f', opacity = 0.84) => {
  const twin = group.clone(); const holder = new THREE.Group(); holder.scale.y = -1; holder.position.y = 2 * y; holder.add(twin); scene.add(holder);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color, transparent: true, opacity, roughness: 0.5, metalness: 0.2 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = y; floor.renderOrder = -1; scene.add(floor);
  return twin;
};

// Five sections: a colonnade of phones that turns by one tab at a time.
const tabs: Make = async (r, P) => {
  const scene = new THREE.Scene(); nightRoom(scene, r, 0.95, 0.26);
  const R = P ? 2.7 : 3.5, gap = P ? 0.5 : 0.42, rig = new THREE.Group();
  for (const [i, name] of ['zikirmatik', 'kitaplar', 'home', 'kible', 'namaz'].entries()) {
    const p = makePhone(await texture(`${name}.png`), '#b49a62'), a = i * gap; p.glass.opacity = 0.32;
    p.group.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); p.group.rotation.y = a; rig.add(p.group);
  }
  const holder = new THREE.Group(); holder.position.z = -R; holder.add(rig); scene.add(holder);
  const twin = mirror(scene, holder, -SCREEN_H / 2 - 0.09);
  const key = sun('#ffe2ac', 1.4, V(-3, 5, 6), 5); scene.add(key);
  return {
    scene, key, keySize: 0.6,
    pose: (f) => {
      const q = beats.tabs.reduce((n, b) => n + s(f, b - 6, b + 5), 0), wide = s(f, 98, 134, soft);
      rig.rotation.y = -mix(q, 2, wide) * gap; twin.children[0]!.rotation.y = rig.rotation.y;
      const z = mix(P ? 6.9 : 6.1, P ? 9.4 : 7.5, wide);
      return { position: V(mix(-0.5, 0.25, s(f, 0, 140, soft)), 0.55, z), target: V(0, P ? 0.36 : 0.37, 0), fov: P ? 27 : 27, focus: z, aperture: 0.05, bloom: 0.12, vignette: 0.5 };
    },
  };
};

// The recording itself highlights verse after verse. Quiet rings spread behind the phone.
const recite: Make = async (r, P) => {
  const scene = new THREE.Scene(); nightRoom(scene, r, 0.8, 0.34);
  const phone = makePhone(null, '#c4a468'); phone.glass.visible = false; phone.group.position.set(P ? 0 : -1.0, P ? -0.42 : -0.12, 0); scene.add(phone.group);
  const rings = Array.from({ length: 5 }, () => {
    const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.004, 8, 200), new THREE.MeshBasicMaterial({ color: '#e0b25c', transparent: true }));
    m.position.set(phone.group.position.x, phone.group.position.y, -0.5); scene.add(m); return m;
  });
  const reel = new Reel('recite', 214);
  return {
    scene,
    prepare: async (f) => { phone.setScreen(await reel.at(f * 1.1)); },
    pose: (f) => {
      rings.forEach((m, i) => { const p = (f / 150 + i / 5) % 1; m.scale.setScalar(0.7 + p * 2.1); m.material.opacity = Math.sin(Math.PI * p) * 0.4; });
      const z = mix(P ? 7.0 : 4.8, P ? 6.75 : 4.6, s(f, 0, 200, linear));
      return { position: V(0, 0, z), target: V(0, 0, 0), fov: P ? 26 : 25, focus: z, aperture: 0.03, bloom: 0.08, vignette: 0.4 };
    },
  };
};

// Tajweed colours, as light through stained glass behind the page.
const tajweed: Make = async (r, P) => {
  const scene = new THREE.Scene(); setLight(scene, r, false, 0.55); scene.background = new THREE.Color('#020706');
  const glass = new THREE.Group(), tint = ['#1c9c62', '#2f58c4', '#c8741d', '#a83226', '#1c7f86'];
  const lead = new THREE.Mesh(latticeGeometry(1, 0.13, 0.12, 9, 9), goldMaterial(0.4)); glass.add(lead);
  const panes: THREE.MeshBasicMaterial[] = [];
  for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) for (const h of [0, 1]) {
    const m = new THREE.MeshBasicMaterial({ color: tint[Math.abs(i * 2 + j * 3 + h * 2 + 40) % 5] }), o = new THREE.Mesh(new THREE.CircleGeometry(h ? 0.72 : 0.92, 8), m);
    o.position.set(i * 2 + h, j * 2 + h, -0.1 - h * 0.02); o.userData.c = m.color.clone(); m.userData = { c: m.color.clone(), k: i * 0.7 + j * 1.1 + h }; glass.add(o); panes.push(m);
  }
  glass.scale.setScalar(0.62); glass.position.z = -2.4; scene.add(glass);
  const phone = makePhone(await texture('quran-dark.png'), '#c4a468'); phone.glass.visible = false; phone.group.position.set(P ? 0 : 0.95, P ? -0.42 : -0.06, 0); scene.add(phone.group);
  return {
    scene,
    pose: (f) => {
      for (const m of panes) m.color.copy(m.userData.c).multiplyScalar(0.2 + 0.13 * Math.sin(f / 26 + m.userData.k));
      glass.rotation.z = 0.12 + f * 0.0007;
      const z = mix(P ? 7.0 : 4.75, P ? 6.8 : 4.6, s(f, 0, 140, linear));
      return { position: V(0, 0, z), target: V(0, 0, 0), fov: P ? 26 : 25, focus: z, aperture: 0.05, bloom: 0.05, vignette: 0.72 };
    },
  };
};

// The Turkish meaning steps out of the page as its own card.
const meal: Make = async (r, P) => {
  const scene = new THREE.Scene(), day = dayWall(scene, r);
  const phone = makePhone(await texture('meal.png'), '#c9ae78'); phone.glass.visible = false; phone.group.position.set(P ? 0 : -1.05, P ? 0 : -0.02, 0); scene.add(phone.group);
  const card = makeCard(await texture('card-meal.png'), P ? 1.56 : 1.92, 186 / 986, 0.06, '#f4f2ee'); scene.add(card.group);
  return {
    scene, key: day.key, keySize: 0.24,
    pose: (f) => {
      const p = s(f, 26, 62, out); day.drift(f / 130, 0.35);
      const from = V(phone.group.position.x, phone.group.position.y - 0.82, 0.1), to = P ? V(0, -1.34, 0.4) : V(0.93, -0.28, 0.35);
      card.group.position.copy(lerp3(from, to, p)); card.group.position.y += Math.sin(f / 22) * 0.008 * p; card.group.scale.setScalar(mix(0.55, 1, p)); card.group.visible = p > 0.001;
      const z = mix(P ? 8.0 : 5.5, P ? 7.7 : 5.25, s(f, 0, 140, linear));
      return { position: V(0, P ? 0.1 : 0, z), target: V(0, P ? 0.1 : 0, 0), fov: P ? 27 : 26, focus: z, aperture: 0.02, bloom: 0, vignette: 0.16 };
    },
  };
};

// One word in raking light, brief: the app has no capture of this view.
const tefsir: Make = async (r, P) => {
  const scene = new THREE.Scene(); setLight(scene, r, true, 0.42); scene.background = new THREE.Color('#e4dccb'); scene.fog = new THREE.Fog('#e4dccb', 5, 13);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: '#dedacf', roughness: 0.6 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const word = makeType('Tefsir', P ? 0.72 : 1.05, '#14382b', { lit: true }); word.mesh.rotation.x = -Math.PI / 2; word.mesh.position.set(0, 0.012, 0); scene.add(word.mesh);
  const inlay = new THREE.Mesh(latticeGeometry(0.9, 0.014, 0.008, 13, 13, 0.002), goldMaterial(0.3)); inlay.rotation.x = -Math.PI / 2; inlay.position.y = 0.002; scene.add(inlay);
  const key = sun('#ffe6c0', 3.4, V(-5, 3, 2), 5), shade = gobo(0.8, 0.22, 9); scene.add(key, key.target, shade);
  return {
    scene, key, keySize: 0.2,
    pose: (f) => {
      const a = mix(-1.25, -0.35, s(f, 0, 80, linear)); key.position.set(Math.sin(a) * 6, 2.4 + Math.cos(a) * 3, 2.5);
      shade.position.copy(key.position).multiplyScalar(0.45); shade.lookAt(0, 0, 0); shade.rotateZ(0.3);
      const p = s(f, 0, 80, soft);
      return { position: lerp3(P ? V(-0.9, 2.6, 4.6) : V(-1.6, 1.4, 3.6), P ? V(0.2, 4.4, 4.0) : V(0.3, 2.9, 3.1), p), target: V(0, 0, 0), fov: P ? 32 : 32, focus: P ? 5.6 : 4.2, aperture: 0.05, bloom: 0.05, vignette: 0.2 };
    },
  };
};

// A real lens: it magnifies the app's own screen and stops on "Âyet içinde ara".
const search: Make = async (r, P) => {
  const scene = new THREE.Scene(); nightRoom(scene, r, 0.95, 0.32);
  const index = await texture('quran-index.png'), phone = makePhone(index, '#b49a62'); phone.group.position.set(P ? 0 : -0.95, P ? -0.36 : 0, 0); scene.add(phone.group);
  const key = sun('#ffe2ac', 1.6, V(-3, 5, 6), 4); scene.add(key);
  const R = P ? 0.33 : 0.34, MAG = 1.72, look = index.clone(); look.needsUpdate = true;
  const lens = new THREE.Group(), pane = new THREE.Mesh(new THREE.CircleGeometry(R, 96), new THREE.MeshBasicMaterial({ map: look, color: new THREE.Color(1.06, 1.06, 1.06) }));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.026, 32, 120), goldMaterial(0.16)); rim.castShadow = true;
  const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.42, 12, 32), new THREE.MeshPhysicalMaterial({ color: '#0a3c2d', roughness: 0.18, clearcoat: 1 })); grip.castShadow = true;
  grip.position.set(Math.SQRT1_2 * (R + 0.27), -Math.SQRT1_2 * (R + 0.27), 0); grip.rotation.z = Math.PI / 4;
  const shine = new THREE.Mesh(new THREE.CircleGeometry(R, 96), phone.glass.clone()); shine.position.z = 0.008;
  lens.add(pane, rim, grip, shine); phone.group.add(lens);
  return {
    scene, key, keySize: 0.5,
    pose: (f) => {
      const a = s(f, 2, 34, soft), b = s(f, 44, 74, soft);
      const p = lerp3(lerp3(V(1.3, 1.1, 0.75), V(-0.22, 0.314, 0.34), a), V(0.036, 0.03, 0.34), b); lens.position.copy(p);
      const d = (2 * R) / MAG; look.repeat.set(d, d / SCREEN_H); look.offset.set(0.5 + p.x - d / 2, 0.5 + p.y / SCREEN_H - d / SCREEN_H / 2);
      phone.group.rotation.set(0.03, mix(0.4, 0.12, s(f, 0, 90, out)), 0);
      const z = mix(P ? 7.9 : 5.5, P ? 6.5 : 4.5, s(f, 20, 100, soft));
      return { position: V(mix(0.6, 0, s(f, 0, 90, soft)), 0.1, z), target: V(P ? 0 : mix(0, -0.16, s(f, 20, 100, soft)), P ? 0.05 : 0.02, 0), fov: 27, focus: z - 0.25, aperture: 0.05, bloom: 0.12, vignette: 0.48 };
    },
  };
};

export const quranShots = { tabs, recite, tajweed, meal, tefsir, search };
