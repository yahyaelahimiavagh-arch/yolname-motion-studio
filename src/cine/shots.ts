// Direction of the shots introduced in the 20-second test. Landscape and portrait
// have their own camera, staging and type (`P` is true for portrait).
import * as THREE from 'three';
import { Easing } from 'remotion';
import { dhikrCount, dhikrTaps, QIBLA_FOUND, rowLands, words } from '../config/direction-test';
import { mix } from '../config/theme';
import { gobo, lerp3, linear, out, s, setLight, soft, sun, V, wall, type Make } from './kit';
import { canvas, cutout, glow, goldMaterial, image, latticeGeometry, makeCard, makePhone, makeType, Reel, SCREEN_H, starRing, texture, tone } from './props';

// 1 - Dawn behind the lattice, then through the star.
const opening: Make = async (r, P) => {
  const scene = new THREE.Scene(); setLight(scene, r, false, 0.55);
  scene.add(wall(P ? 5 : 9, P ? 9 : 5));
  const far = wall(9, 9); far.position.z = -5; far.scale.setScalar(1.25); scene.add(far);
  const sky = glow(30, '#ffd591', '#010906', 1, 13, '#0b4b39'); sky.mesh.position.set(0, 0, -12); scene.add(sky.mesh);
  const from = V(0, 0, -12);
  return {
    scene,
    pose: (f) => {
      const rise = s(f, 0, 70, soft), go = s(f, 74, 110, Easing.bezier(0.7, 0, 0.85, 0.4)), drift = s(f, 0, 92, soft);
      sky.u.power!.value = mix(0.1, 1.5, rise) + go * 7; sky.u.core!.value = mix(0, 7, s(f, 8, 74, soft)) + go * 6;
      sky.mesh.position.y = from.y = mix(P ? -0.2 : -0.7, P ? 2.6 : 2.1, rise) * (1 - go);
      scene.environmentRotation.y = mix(-0.9, 0.9, s(f, 0, 100, linear));
      far.rotation.z = Math.PI / 8 + f * 0.0022;
      const pos = lerp3(P ? V(-0.9, -1.5, 2.6) : V(-2.5, -0.7, 2.5), P ? V(0, 0, 6.6) : V(0, 0, 5.2), drift);
      pos.z = mix(pos.z, -0.7, go);
      return {
        position: pos, target: lerp3(P ? V(0.2, 0.3, 0) : V(-0.6, 0.15, 0), V(0, 0, -4), drift), fov: P ? 44 : 34,
        focus: Math.max(0.5, pos.z - 0.1), aperture: mix(0.075, 0.03, drift), exposure: 1, bloom: 0.2, vignette: 0.5,
        rays: { from, strength: P ? mix(0.35, 0.95, rise) : mix(0.6, 1.25, rise) }, burst: s(f, 95, 104, linear), dark: 1 - s(f, 0, 16, soft),
      };
    },
  };
};

// 2 - The phone turns out of the dark and wakes up.
const hero: Make = async (r, P) => {
  const scene = new THREE.Scene(); setLight(scene, r, false, 1.05);
  const page = await image('home-dark-page.png'), tabs = await image('home-dark-tabs.png');
  const k = canvas(1080, 2216), nav = 2216 - 241;
  k.g.fillStyle = '#07090b'; k.g.fillRect(0, 0, 1080, 2216);
  k.g.save(); k.g.beginPath(); k.g.rect(0, 112, 1080, nav - 124); k.g.clip(); k.g.drawImage(page, 0, 112); k.g.restore();
  k.g.drawImage(tabs, 0, nav); k.t.needsUpdate = true;
  const phone = makePhone(k.t, '#b49a62'); scene.add(phone.group);
  phone.rear.roughness = 0.8; phone.rear.clearcoat = 0;
  const next = makeCard(await cutout('home-dark-page.png', 48, 563, 985, 412), 0.912, 412 / 985, 0.058, '#23282d'); scene.add(next.group);
  const back = glow(16, '#1f8a6a', '#010705', 0.3, 3.2); back.mesh.position.z = -5.2; scene.add(back.mesh);
  const relief = wall(13, 9); relief.position.z = -4.4; relief.rotation.z = Math.PI / 8; scene.add(relief);
  // Its own reflections, kept low, so the pattern stays behind the words.
  relief.children.forEach((c) => { const m = (c as THREE.Mesh).material as THREE.MeshPhysicalMaterial; m.envMap = scene.environment; m.envMapIntensity = 0.5; });
  const key = sun('#ffdf9f', 1.6, V(-3, 4, 5), 4); scene.add(key);
  const h = P ? 0.275 : 0.262, left = makeType(words.hero[0], h, '#fbf3df', { gradient: '#dcb566' }), right = makeType(words.hero[1], h, '#fbf3df', { gradient: '#dcb566' });
  scene.add(left.mesh, right.mesh);
  return {
    scene, key, keySize: 0.8,
    pose: (f) => {
      const turn = s(f, 0, 40, out), on = s(f, 11, 26, soft), lift = s(f, 38, 58, out), t = s(f, 16, 40, out);
      phone.group.rotation.set(mix(0.5, 0.04, turn), mix(-3.5, -0.42, turn) + f * 0.0055, mix(0.5, 0.045, turn));
      phone.screen.color.setScalar(on * 1.12);
      // The key light and the glass reflections wait until the turning glass has passed its mirror angle: no one-frame flash.
      scene.environmentIntensity = mix(0.22, 1.05, s(f, 5, 20, soft));
      phone.glass.opacity = s(f, 12, 32, soft); key.intensity = 1.6 * s(f, 13, 32, soft);
      next.group.rotation.copy(phone.group.rotation);
      next.group.position.set(0, SCREEN_H / 2 - (112 + 563 + 206) / 1080, 0.05 + lift * 0.34).applyEuler(phone.group.rotation);
      next.group.scale.setScalar(1 + lift * 0.1); next.group.visible = lift > 0.002;
      scene.environmentRotation.y = mix(1.6, -0.35, s(f, 0, 75, out));
      if (P) {
        left.mesh.position.set(mix(-0.7, -0.34, t), 1.76, -0.4); right.mesh.position.set(mix(0.7, 0.16, t), 1.38, -0.4);
      } else {
        left.mesh.position.set(mix(-0.7, -1.27, t), 0.1, -0.5); right.mesh.position.set(mix(0.7, 1.4, t), 0.1, -0.5);
      }
      left.material.opacity = right.material.opacity = t;
      const z = mix(P ? 2.2 : 1.7, P ? 7.7 : 5.5, turn) - s(f, 34, 75, soft) * 0.28;
      return {
        position: V(mix(0.5, 0.05, turn), mix(0.5, P ? 0.28 : 0.02, turn), z), target: V(0, P ? 0.28 * turn : 0, 0), fov: P ? 27 : 26,
        focus: z - 0.05, aperture: mix(0.05, 0.035, turn), exposure: 1, bloom: 0.13, vignette: 0.5, burst: 1 - s(f, 0, 9, out),
      };
    },
  };
};

// 3 - A day of light: the sun crosses, and the five times rise from the screen.
const prayer: Make = async (r, P) => {
  const scene = new THREE.Scene(); setLight(scene, r, true, 0.5);
  scene.background = new THREE.Color('#e9dfcc'); scene.fog = P ? new THREE.Fog('#e9dfcc', 11, 20) : new THREE.Fog('#e9dfcc', 7, 16);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshPhysicalMaterial({ color: '#dedacf', roughness: 0.52, clearcoat: 0.12, clearcoatRoughness: 0.5 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const phone = makePhone(await texture('namaz.png'), '#c9ae78'); phone.group.rotation.order = 'YXZ'; scene.add(phone.group);
  const key = sun('#ffe2b0', 3.4, V(-4, 5, 2), 5); scene.add(key, key.target);
  const shade = gobo(0.8, 0.2, 9); scene.add(shade);
  const rows = await Promise.all(['imsak', 'ogle', 'ikindi', 'aksam', 'yatsi'].map(async (n) => makeCard(await texture(`row-${n}.png`), P ? 1.72 : 1.42, 236 / 960, 0.085)));
  rows.forEach((c) => scene.add(c.group));
  const title = makeType(words.prayer[0], P ? 0.3 : 0.4, '#17382c', { lit: true }); title.mesh.rotation.x = -Math.PI / 2; scene.add(title.mesh);
  const dawn = new THREE.Color('#ffe9d2'), noon = new THREE.Color('#fff6e8'), dusk = new THREE.Color('#ffe2c6');
  return {
    scene, key, keySize: 0.2,
    pose: (f) => {
      const day = s(f, 0, 90, linear), cam = s(f, 0, 90, soft), a = mix(-1.15, 1.05, day);
      key.color.copy(day < 0.5 ? dawn.clone().lerp(noon, day * 2) : noon.clone().lerp(dusk, day * 2 - 1));
      key.position.set(Math.sin(a) * 6.5, 3 + Math.cos(a) * 4, 2.4);
      shade.position.copy(key.position).multiplyScalar(0.42); shade.lookAt(0, 0, 0); shade.rotateZ(0.35);
      const px = P ? 0 : -1.35, pz = P ? 0 : 0.16;
      phone.group.position.set(px, 0.06, pz); phone.group.rotation.set(-Math.PI / 2, P ? 0.06 : 0.22, 0);
      title.mesh.position.set(P ? 0 : 0.72, 0.004, P ? -1.5 : -1.95); title.material.opacity = s(f, 5, 22, soft);
      rows.forEach((c, i) => {
        const at = rowLands[i]!, p = s(f, at - 17, at, Easing.bezier(0.3, 0, 0.1, 1)), hop = Math.sin(Math.PI * p);
        const end = P ? V((i - 2) * 0.03, 0.55, -0.2 + i * 0.45) : V(0.88 + i * 0.05, 0.16, -1.2 + i * 0.49);
        c.group.position.copy(lerp3(V(px, 0.12, pz + 0.3 + i * 0.12), end, p));
        c.group.position.y += hop * 0.55 + Math.sin((f + i * 9) / 17) * 0.01 * p;
        c.group.rotation.set(mix(-Math.PI / 2, P ? -1.2 : -1.24, p), 0, mix(-0.22, -0.03, p) + hop * 0.12);
        c.group.scale.setScalar(mix(0.55, 1, p)); c.group.visible = p > 0.001;
      });
      return {
        position: lerp3(P ? V(-1.3, 6.4, 5.2) : V(-2.6, 3.3, 4.6), P ? V(0.25, 8.0, 5.0) : V(0.5, 4.5, 4.2), cam),
        target: P ? V(0, 0.1, 0.1) : V(mix(-0.5, 0.05, cam), 0, -0.12), fov: P ? 29 : 27, focus: P ? 8.9 : 6, aperture: 0.02,
        exposure: 1.02, bloom: 0.05, vignette: 0.16,
      };
    },
  };
};

// 4 - The ring turns by the angle the app itself reports, until it is found.
const angles: [number, number][] = [[20, 112], [30, 112], [35, 108], [40, 103], [45, 94], [50, 86], [55, 73], [60, 61], [65, 46], [70, 34], [75, 27], [80, 15], [85, 9], [90, 0], [200, 0]];
const reported = (clip: number) => {
  const i = Math.max(1, angles.findIndex(([f]) => f >= clip)), [a, x] = angles[i - 1]!, [b, y] = angles[i]!;
  return mix(x, y, Math.min(1, Math.max(0, (clip - a) / (b - a))));
};
const qibla: Make = async (r, P) => {
  const scene = new THREE.Scene(); setLight(scene, r, false, 0.95);
  const stone = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshPhysicalMaterial({ color: '#05402f', roughness: 0.46, metalness: 0.35, clearcoat: 0.1, clearcoatRoughness: 0.3, specularIntensity: 0.5 }));
  stone.receiveShadow = true; stone.position.z = -0.3; scene.add(stone);
  const inlay = new THREE.Mesh(latticeGeometry(0.62, 0.012, 0.01, 17, 17, 0.002), new THREE.MeshStandardMaterial({ color: '#7d6430', metalness: 0.9, roughness: 0.45 })); inlay.position.z = -0.296; inlay.receiveShadow = true; scene.add(inlay);
  const key = sun('#fff0d2', 2.6, V(-4, 5, 6), 4); scene.add(key);
  const phone = makePhone(null, '#c2a56a'); scene.add(phone.group);
  const ring = new THREE.Group(), gold = goldMaterial(0.2); scene.add(ring);
  const solid = (g: THREE.BufferGeometry, m: THREE.Material = gold) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
  ring.add(solid(new THREE.TorusGeometry(1.42, 0.022, 24, 200)), solid(new THREE.TorusGeometry(1.7, 0.036, 24, 220)));
  for (let i = 0; i < 72; i++) {
    const major = i % 18 === 0, l = major ? 0.17 : i % 6 === 0 ? 0.13 : 0.075, a = (i / 72) * Math.PI * 2;
    const t = solid(new THREE.BoxGeometry(major ? 0.024 : 0.011, l, 0.024)); t.position.set(Math.sin(a) * 1.565, Math.cos(a) * 1.565, 0); t.rotation.z = -a; ring.add(t);
  }
  const lit = new THREE.MeshStandardMaterial({ color: tone.gold, metalness: 0.6, roughness: 0.25, emissive: '#ffb640', emissiveIntensity: 0 });
  const mark = solid(starRing(0.15, 0.045, 0.05), lit); mark.position.set(0, 1.7, 0.03);
  const gem = solid(new THREE.SphereGeometry(0.055, 32, 24), lit); gem.position.set(0, 1.7, 0.07); ring.add(mark, gem);
  const wave = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.012, 12, 200), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc766').multiplyScalar(4), transparent: true })); scene.add(wave);
  const clip = (f: number) => (f < QIBLA_FOUND ? mix(22, 90, s(f, 2, QIBLA_FOUND, Easing.bezier(0.45, 0, 0.35, 1))) : 90 + (f - QIBLA_FOUND));
  const reel = new Reel('kible', 129);
  return {
    scene, key, keySize: 0.5,
    prepare: async (f) => {
      phone.setScreen(await reel.at(clip(f)));
    },
    pose: (f) => {
      const cam = s(f, 0, 50, soft), found = s(f, QIBLA_FOUND, QIBLA_FOUND + 10, out), w = s(f, QIBLA_FOUND, QIBLA_FOUND + 26, out);
      ring.rotation.z = -THREE.MathUtils.degToRad(reported(clip(f))); ring.position.z = mix(-0.14, 0.02, cam);
      phone.group.scale.setScalar(1.14); phone.group.position.z = 0.08; phone.group.rotation.set(0, mix(0.1, 0, cam), 0);
      lit.emissiveIntensity = mix(0.15, 3.6, found);
      wave.scale.setScalar(1 + w * 0.7); wave.material.opacity = (1 - w) * found; wave.visible = found > 0 && w < 1;
      scene.environmentRotation.set(0, 0, mix(-0.7, 0.5, s(f, 0, 75, linear)));
      const cx = P ? 0 : -0.98, cy = P ? 0.5 : 0;
      const at = lerp3(P ? V(1.0, -5.4, 4.6) : V(1.8, -4.6, 3.4), P ? V(0, cy - 0.35, 10.1) : V(cx, -0.55, 7.7), cam);
      at.z -= s(f, 44, 75, soft) * 0.35;
      return {
        position: at, target: lerp3(V(0.1, -0.1, 0), V(cx, cy, 0), cam), fov: P ? 30 : 29, focus: at.length() * 0.99, aperture: mix(0.075, 0.035, cam),
        exposure: 1 + Math.sin(Math.PI * found) * 0.12, bloom: 0.13, vignette: 0.42,
      };
    },
  };
};

// 5 - Thirty-three beads, thirty-three taps.
const dhikr: Make = async (r, P) => {
  const scene = new THREE.Scene(); setLight(scene, r, false, 0.85);
  const back = glow(14, '#1b7a5b', '#020806', 0.34, 2); back.mesh.position.set(P ? 0 : 1, 0.2, -4.5); scene.add(back.mesh);
  const screens = await Promise.all(Array.from({ length: 34 }, (_, i) => texture(`seq/zikir-${String(i).padStart(3, '0')}.jpg`)));
  const phone = makePhone(screens[0]!, '#b89c62'); scene.add(phone.group);
  const key = sun('#ffdca0', 2.6, V(-3, 5, 5), 3); scene.add(key);
  const loop = new THREE.Group(), RX = P ? 0.98 : 1.32, RZ = P ? 1.0 : 1.2; scene.add(loop);
  const ball = new THREE.SphereGeometry(0.083, 48, 32), cap = new THREE.TorusGeometry(0.03, 0.012, 12, 32);
  const beads = Array.from({ length: 33 }, () => {
    const m = new THREE.MeshPhysicalMaterial({ roughness: 0.1, clearcoat: 1, emissive: '#ff9f22' }), o = new THREE.Mesh(ball, m), g = new THREE.Group();
    o.castShadow = o.receiveShadow = true;
    const c = new THREE.Mesh(cap, goldMaterial()); c.position.x = 0.088; c.rotation.y = Math.PI / 2; g.add(o, c); loop.add(g);
    return { g, m };
  });
  const cord = new THREE.Mesh(new THREE.TorusGeometry(1, 0.006, 8, 240), new THREE.MeshStandardMaterial({ color: '#8a6a2c' })); cord.rotation.x = Math.PI / 2; cord.scale.set(RX, RZ, 1); loop.add(cord);
  const dark = new THREE.Color('#0a5a42'), warm = new THREE.Color('#e0a63c');
  const numbers = new Map<number, ReturnType<typeof makeType>>(), holder = new THREE.Group(); scene.add(holder);
  return {
    scene, key, keySize: 0.5,
    pose: (f) => {
      const n = dhikrCount(f), last = n ? dhikrTaps[n - 1]! : -99, tap = n ? 1 - s(f, last, last + 6, out) : 0, done = s(f, 54, 66, out), pulse = done * (1 - done);
      const whole = n ? n - 1 + s(f, last, last + 3, out) : 0;
      phone.setScreen(screens[n]!);
      phone.group.rotation.set(0.02, mix(P ? 0.34 : 0.5, P ? 0.08 : 0.2, s(f, 0, 60, soft)), 0); phone.group.position.z = -tap * 0.012;
      loop.rotation.set(mix(0.42, 0.3, s(f, 0, 75, soft)), 0, P ? -0.2 : -0.16); loop.position.y = P ? -0.62 : -0.5;
      beads.forEach(({ g, m }, i) => {
        const a = ((i - whole) / 33) * Math.PI * 2 + Math.PI / 2 + 0.18;
        g.position.set(Math.cos(a) * RX, 0, Math.sin(a) * RZ); g.rotation.y = -a - Math.PI / 2;
        const hit = i < n ? s(f, dhikrTaps[i]!, dhikrTaps[i]! + 3, out) : 0;
        m.color.lerpColors(dark, warm, hit); m.metalness = mix(0.1, 1, hit); m.roughness = mix(0.1, 0.2, hit);
        m.emissiveIntensity = (i === n - 1 ? tap * 0.9 : 0) + pulse * 3;
      });
      if (!numbers.has(n)) { const t = makeType(String(n), P ? 1.3 : 1.9, '#ffe7ae', { gradient: '#b37d20' }); numbers.set(n, t); holder.add(t.mesh); }
      numbers.forEach((t, k) => { t.mesh.visible = k === n && n > 0; });
      holder.position.set(P ? 0 : 1.9, P ? 1.66 : 0.42, -1.25); holder.scale.setScalar(1 + tap * 0.035 + done * 0.05);
      scene.environmentRotation.y = mix(0.7, -0.5, s(f, 0, 75, linear));
      const cam = s(f, 0, 75, soft), z = mix(P ? 6.6 : 4.4, P ? 8.1 : 5.9, s(f, 0, 48, soft));
      return {
        position: V(mix(P ? -0.9 : -1.5, P ? 0.1 : 0.62, cam), mix(0.7, 0.36, cam), z), target: V(P ? 0 : mix(0.2, 0.62, cam), P ? 0.12 : 0.02, 0), fov: P ? 29 : 27,
        focus: z - 0.1, aperture: 0.05, exposure: 1, bloom: 0.14 + pulse * 0.4, vignette: 0.5,
      };
    },
  };
};

// 6 - Stillness. Nothing touches the page: no reflections, no tilt, no glow.
const quran: Make = async (r, P) => {
  const scene = new THREE.Scene(); setLight(scene, r, true, 0.62);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: '#e4ddcf', roughness: 0.85 })); back.position.z = -0.75; back.receiveShadow = true; scene.add(back);
  const phone = makePhone(await texture('fatiha-dark.png'), '#c4a468'); phone.glass.visible = false; scene.add(phone.group);
  const key = sun('#fff0d8', 2.5, V(-5, 4.4, 6), 5); scene.add(key);
  const shade = gobo(0.62, 0.12, 11); scene.add(shade);
  phone.group.position.set(P ? 0 : 0.92, P ? -0.42 : -0.12, 0);
  return {
    scene, key, keySize: 0.24,
    pose: (f) => {
      const p = s(f, 0, 75, linear), z = mix(P ? 7.0 : 4.75, P ? 6.75 : 4.55, p);
      key.position.set(-5 + p * 0.7, 4.4, 6); shade.position.copy(key.position).multiplyScalar(0.3); shade.lookAt(0, 0, 0); shade.rotateZ(0.2);
      return { position: V(0, 0, z), target: V(0, 0, 0), fov: P ? 26 : 25, focus: z, aperture: 0.02, exposure: 1, bloom: 0, vignette: 0.16 };
    },
  };
};

// 7 - Back out through the star. The app is what stood in its light.
const ending: Make = async (r, P) => {
  const scene = new THREE.Scene(); setLight(scene, r, false, 0.75);
  scene.add(wall(P ? 5 : 9, P ? 9 : 5));
  const sky = glow(26, '#ffd591', '#010705', 1, 11, '#0a4534'); sky.mesh.position.z = -7; scene.add(sky.mesh);
  const frame = new THREE.Mesh(starRing(0.98, 0.05, 0.12), goldMaterial(0.16)); frame.position.z = 0.15; scene.add(frame);
  const icon = makeCard(await texture('app-icon.png'), 0.86, 1, 0.2, '#e2b558'); icon.skin.color.setScalar(1.03); scene.add(icon.group);
  const key = sun('#ffe0a3', 1.5, V(-3, 5, 6), 4); scene.add(key);
  const from = V(0, 0, -7);
  return {
    scene, key, keySize: 0.5,
    pose: (f) => {
      const pull = s(f, 0, 58, out), calm = s(f, 24, 62, soft);
      icon.group.rotation.y = mix(-1.5, 0, s(f, 0, 40, out)); icon.group.position.z = 0.3;
      frame.rotation.z = mix(Math.PI / 4, 0, pull);
      sky.u.power!.value = mix(2.6, 1.35, calm); sky.u.core!.value = mix(5, 2.2, calm);
      scene.environmentIntensity = mix(0.85, 0.34, calm); key.intensity = mix(1.6, 0.35, calm); scene.environmentRotation.y = mix(-1.1, 0.5, s(f, 0, 105, soft));
      const z = mix(1.5, P ? 8.6 : 6.6, pull) + f * 0.0022, y = P ? mix(0, -0.75, pull) : mix(0, -0.62, pull);
      return {
        position: V(0, y * 0.8, z), target: V(0, y, 0), fov: P ? 32 : 30, focus: z - 0.3, aperture: 0.03, exposure: 1, bloom: 0.17, vignette: mix(0.5, 0.85, calm),
        rays: { from, strength: mix(1.6, 1.0, calm) }, burst: 1 - s(f, 0, 12, out),
      };
    },
  };
};

export const testShots = { opening, hero, prayer, qibla, dhikr, quran, ending };
