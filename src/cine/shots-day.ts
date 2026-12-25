// Film shots: prayer habits, dhikr, duas, khatm, the journey, and the app around them.
// Where only an entry card of a feature was captured, that real card appears and the
// story is told by physical objects (bells, stars, a road). No interface is invented.
import * as THREE from 'three';
import { Easing } from 'remotion';
import { beats, laps, tawafClip } from '../config/launch';
import { mix } from '../config/theme';
import { gobo, inOut, lerp3, linear, out, s, setLight, soft, sun, V, type Make } from './kit';
import { canvas, checkMark, cutout, glow, goldMaterial, image, latticeGeometry, makeCard, makePhone, makeType, Reel, roundRect, SCREEN_H, starRing, starSolid, texture, tone } from './props';
import { dayWall, nightRoom } from './shots-quran';

const solid = (g: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
const bounce = (f: number, at: number) => (f < at ? 0 : Math.exp(-(f - at) / 9) * Math.sin((f - at) / 2.6));
const emerald = () => new THREE.MeshPhysicalMaterial({ color: '#0b4a37', roughness: 0.28, metalness: 0.2, clearcoat: 0.8, clearcoatRoughness: 0.15 });
/** Ivory ground in low sun, as in the prayer scene. */
const ivoryGround = (scene: THREE.Scene, r: THREE.WebGLRenderer, near: number) => {
  setLight(scene, r, true, 0.5); scene.background = new THREE.Color('#e9dfcc'); scene.fog = new THREE.Fog('#e9dfcc', near, near + 9);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshPhysicalMaterial({ color: '#dedacf', roughness: 0.52, clearcoat: 0.12, clearcoatRoughness: 0.5 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const key = sun('#ffeccb', 3.2, V(-4, 5.5, 2.4), 5), shade = gobo(0.8, 0.2, 9); scene.add(key, key.target, shade);
  const light = (a: number) => { key.position.set(Math.sin(a) * 6, 3 + Math.cos(a) * 4, 2.4); shade.position.copy(key.position).multiplyScalar(0.42); shade.lookAt(0, 0, 0); shade.rotateZ(0.35); };
  return { key, light };
};

// F08 - Five bells, one for each prayer. Each rings and lights on its own.
const reminders: Make = async (r, P) => {
  const scene = new THREE.Scene(); nightRoom(scene, r, 0.9, 0.24);
  const profile = [[0, 0.2], [0.035, 0.2], [0.075, 0.165], [0.1, 0.09], [0.115, -0.02], [0.14, -0.11], [0.185, -0.165], [0.19, -0.18], [0.172, -0.18], [0.12, -0.1], [0, -0.06]].map(([x, y]) => new THREE.Vector2(x!, y!));
  const bellG = new THREE.LatheGeometry(new THREE.SplineCurve(profile).getPoints(90), 96);
  const bells = beats.lanterns.map((_, i) => {
    const hang = new THREE.Group(), gold = new THREE.MeshPhysicalMaterial({ color: tone.gold, metalness: 1, roughness: 0.2, emissive: '#ff9a1f', emissiveIntensity: 0, side: THREE.DoubleSide });
    const heart = new THREE.MeshStandardMaterial({ color: '#ffd98f', emissive: '#ffbe55', emissiveIntensity: 0 });
    const L = 3, body = solid(bellG, gold), clap = solid(new THREE.SphereGeometry(0.036, 32, 24), heart), cord = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, L, 8), goldMaterial(0.4));
    const loop = solid(new THREE.TorusGeometry(0.026, 0.008, 12, 32), gold); loop.position.y = -L + 0.012;
    body.position.y = -L - 0.2; clap.position.y = -L - 0.39; cord.position.y = -L / 2; hang.add(body, clap, cord, loop); hang.scale.setScalar(P ? 0.86 : 1.12);
    hang.position.set(P ? (i - 2) * 0.375 : 0.12 + i * 0.44, (P ? 1.02 : 0.98) + 3 * (P ? 0.86 : 1.12) + [0, 0.14, -0.06, 0.1, -0.02][i]!, [0, -0.5, 0.1, -0.4, 0][i]!);
    scene.add(hang); return { hang, gold, heart, clap };
  });
  const card = makeCard(await texture('card-reminders.png'), P ? 1.58 : 1.66, 324 / 986, 0.17, '#fbfaf8'); scene.add(card.group);
  const key = sun('#ffe0a3', 2.2, V(-3, 5, 5), 4); scene.add(key);
  return {
    scene, key, keySize: 0.5,
    pose: (f) => {
      bells.forEach((b, i) => {
        const at = beats.lanterns[i]!, on = s(f, at, at + 8, out), rest = mix(1, 0.3, s(f, at + 8, at + 40, soft));
        b.hang.rotation.z = Math.sin(f / 34 + i) * 0.008 + bounce(f, at) * 0.045; b.clap.position.x = bounce(f + 1.5, at) * 0.07;
        b.heart.emissiveIntensity = on * 5 * rest; b.gold.emissiveIntensity = on * 0.26 * rest;
      });
      const p = s(f, 4, 34, out);
      card.group.position.set(P ? 0 : 0.98, mix(-1.5, P ? -0.42 : -0.58, p) + Math.sin(f / 24) * 0.008, 0.35); card.group.rotation.set(mix(-0.7, -0.03, p), P ? 0 : -0.12, 0);
      scene.environmentRotation.y = mix(-0.5, 0.4, s(f, 0, 120, linear));
      const z = mix(P ? 7.6 : 5.6, P ? 7.1 : 5.15, s(f, 0, 120, soft));
      return { position: V(mix(-0.35, 0, s(f, 0, 120, soft)), 0, z), target: V(0, 0, 0), fov: 27, focus: z - 0.15, aperture: 0.05, bloom: 0.16, vignette: 0.5 };
    },
  };
};

// F09 - Five stars laid in ivory stone, marked one after another.
const tracking: Make = async (r, P) => {
  const scene = new THREE.Scene(), g = ivoryGround(scene, r, P ? 11 : 7);
  const names = ['Sabah', 'Öğle', 'İkindi', 'Akşam', 'Yatsı'], w = P ? 0.92 : 0.98;
  const spots = names.map((_, i) => (P ? V([-0.52, 0.52, -0.52, 0.52, 0][i]!, 0, [-1.0, -1.0, 0.2, 0.2, 1.4][i]!) : V((i - 2) * w, 0, 0.1)));
  const tiles = names.map((name, i) => {
    const base = solid(starSolid(0.4, 0.05), emerald()), rim = solid(starRing(0.44, 0.022, 0.02), goldMaterial()), tick = solid(checkMark(0.42, 0.05), new THREE.MeshPhysicalMaterial({ color: '#f0bd58', metalness: 1, roughness: 0.18, emissive: '#ff9f22' }));
    for (const o of [base, rim, tick]) { o.rotation.x = -Math.PI / 2; o.position.copy(spots[i]!); scene.add(o); }
    base.position.y = 0.03; rim.position.y = 0.02;
    const label = makeType(name, P ? 0.16 : 0.16, '#17382c', { lit: true }); label.mesh.rotation.x = -Math.PI / 2; label.mesh.position.copy(spots[i]!).add(V(0, 0.004, P ? 0.55 : 0.58)); scene.add(label.mesh);
    return { tick, base };
  });
  const card = makeCard(await cutout('home.png', 38, 935, 808, 183), 1.5, 183 / 808, 0.12, '#fbfaf8'); scene.add(card.group);
  return {
    scene, key: g.key, keySize: 0.2,
    pose: (f) => {
      g.light(mix(-0.9, -0.1, s(f, 0, 130, linear)));
      tiles.forEach(({ tick }, i) => {
        const at = beats.tracks[i]!, p = s(f, at - 9, at, Easing.bezier(0.5, 0, 0.9, 0.6));
        tick.visible = p > 0.001; tick.position.y = mix(0.9, 0.07, p) + Math.abs(bounce(f, at)) * 0.025; tick.rotation.z = (1 - p) * 1.4;
        (tick.material as THREE.MeshPhysicalMaterial).emissiveIntensity = p >= 1 ? 0.5 * Math.exp(-(f - at) / 9) : 0;
      });
      // The app's own card opens the shot, then leaves before the first mark lands.
      const away = s(f, 6, 24, inOut); card.group.visible = away < 0.999;
      card.group.position.set(0, mix(0.85, 2.2, away), mix(P ? 1.4 : 1.0, 3.4, away)); card.group.rotation.x = P ? -1.05 : -0.8;
      const p = s(f, 0, 130, soft);
      return { position: lerp3(P ? V(-0.8, 6.8, 5.6) : V(-1.4, 3.6, 4.2), P ? V(0.3, 7.6, 5.0) : V(0.4, 4.4, 3.4), p), target: P ? V(0, 0, 0.12) : V(0, 0, -0.16), fov: P ? 27 : 29, focus: P ? 9 : 5.5, aperture: 0.03, exposure: 1.02, bloom: 0.05, vignette: 0.16 };
    },
  };
};

// F10 - A wall of stars that light one by one: what was missed is made up in time.
const kaza: Make = async (r, P) => {
  const scene = new THREE.Scene(); setLight(scene, r, false, 0.8); scene.background = new THREE.Color('#010806');
  const nx = P ? 7 : 7, ny = P ? 5 : 7, gap = 0.52, geo = starSolid(0.2, 0.05), rimG = starRing(0.225, 0.01, 0.02), gold = goldMaterial(0.35), rig = new THREE.Group(); scene.add(rig);
  const cells = Array.from({ length: nx * ny }, (_, k) => {
    const i = k % nx, j = Math.floor(k / nx), m = new THREE.MeshPhysicalMaterial({ color: '#0a3b2c', roughness: 0.3, metalness: 0.3, clearcoat: 0.6, emissive: '#ff9c22', emissiveIntensity: 0 }), o = solid(geo, m), rim = new THREE.Mesh(rimG, gold);
    o.position.set((i - (nx - 1) / 2) * gap, ((ny - 1) / 2 - j) * gap, 0); rim.position.copy(o.position); rig.add(o, rim);
    return { o, m, at: 8 + ((j * nx + i) / (nx * ny)) * 92 + (((i * 7 + j * 13) % 5) - 2) * 2 };
  });
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.MeshStandardMaterial({ color: '#02261d', roughness: 0.95 })); panel.position.z = -0.12; panel.receiveShadow = true; rig.add(panel);
  const card = makeCard(await texture('card-tracking.png'), P ? 1.52 : 1.55, 400 / 986, 0.17, '#fbfaf8'); scene.add(card.group);
  const key = sun('#ffe0a3', 2, V(-3, 5, 5), 5); scene.add(key);
  const dim = new THREE.Color('#0a3b2c'), lit = new THREE.Color('#e3a740');
  return {
    scene, key, keySize: 0.5,
    pose: (f) => {
      for (const c of cells) {
        const p = s(f, c.at, c.at + 9, soft); c.m.color.lerpColors(dim, lit, p); c.m.metalness = mix(0.3, 0.85, p); c.m.roughness = mix(0.3, 0.48, p);
        c.m.emissiveIntensity = p * mix(0.9, 0.05, s(f, c.at + 6, c.at + 26, soft)); c.o.rotation.y = (1 - p) * -0.4; c.o.position.z = Math.sin(Math.PI * p) * 0.1;
      }
      rig.rotation.y = P ? 0 : -0.12; rig.position.set(P ? 0 : 1.5, P ? 0.8 : 0, 0);
      const p = s(f, 8, 40, out);
      card.group.position.set(P ? 0 : 0.92, mix(-2.2, P ? -0.72 : -0.42, p) + Math.sin(f / 24) * 0.008, 0.95); card.group.rotation.set(0, P ? 0 : -0.2, 0);
      scene.environmentRotation.y = mix(-0.8, 0.5, s(f, 0, 120, linear));
      const z = mix(P ? 8.3 : 6.0, P ? 7.7 : 5.5, s(f, 0, 120, soft));
      return { position: V(mix(-0.9, 0.1, s(f, 0, 120, soft)), 0.1, z), target: V(0, 0, 0), fov: 27, focus: z - 0.9, aperture: 0.06, bloom: 0.12, vignette: 0.62 };
    },
  };
};

// F13 - The real list opens, and its entries come towards us.
const library: Make = async (r, P) => {
  const scene = new THREE.Scene(), day = dayWall(scene, r), k = 884;
  const sheet = canvas(884, 1814); sheet.g.drawImage(await image('seq/library.jpg'), 0, 0, 884, 1814);
  const phone = makePhone(sheet.t, '#c9ae78'); phone.glass.visible = false; scene.add(phone.group); phone.group.position.set(P ? 0 : 0.72, P ? -0.35 : 0, 0);
  const crops = [[24, 676, 520, 84], [32, 880, 820, 190], [32, 1140, 820, 235], [32, 1437, 820, 235]] as const;
  const cards = await Promise.all(crops.map(async ([x, y, w, h]) => { const c = makeCard(await cutout('seq/library.jpg', x, y, w, h), w / k, h / w, Math.min(0.05, h / k / 2.2), '#ffffff'); phone.group.add(c.group); sheet.g.fillStyle = '#fdfdfd'; sheet.g.fillRect(x, y, w, h); sheet.t.needsUpdate = true; return { c, home: V((x + w / 2) / k - 0.5, SCREEN_H / 2 - (y + h / 2) / k, 0.05) }; }));
  return {
    scene, key: day.key, keySize: 0.24,
    pose: (f) => {
      day.drift(f / 80, 0.3); phone.group.rotation.y = mix(P ? 0.3 : -0.45, P ? 0.08 : -0.16, s(f, 0, 50, out));
      cards.forEach(({ c, home }, i) => { const p = s(f, 10 + i * 5, 36 + i * 5, out); c.group.position.copy(home).add(V((P ? 0.02 : 0.06) * i * p, 0, p * (0.22 + i * 0.1))); });
      const z = mix(P ? 7.8 : 5.1, P ? 7.0 : 4.6, s(f, 0, 80, soft));
      return { position: V(mix(0.4, 0, s(f, 0, 80, soft)), 0, z), target: V(0, 0, 0), fov: 26, focus: z - 0.3, aperture: 0.025, bloom: 0, vignette: 0.16 };
    },
  };
};

// F14 - Day after day: beads threaded on a rising golden spiral, like a calendar.
const history: Make = async (r, P) => {
  const scene = new THREE.Scene(); nightRoom(scene, r, 0.95, 0.24);
  const card = makeCard(await texture('card-history.png'), P ? 1.5 : 1.55, 336 / 984, 0.17, '#fbfaf8'); scene.add(card.group);
  const rig = new THREE.Group(), ball = new THREE.SphereGeometry(0.07, 48, 32), turns = 3, n = 60; scene.add(rig);
  const days = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * turns * Math.PI * 2, m = new THREE.MeshPhysicalMaterial({ color: '#0a5a42', roughness: 0.12, clearcoat: 1, emissive: '#ff9f22', emissiveIntensity: 0 }), o = solid(ball, m);
    o.position.set(Math.cos(a) * 1.0, -1.05 + (i / n) * 2.1, Math.sin(a) * 1.0); rig.add(o); return m;
  });
  rig.position.set(P ? 0 : 1.05, P ? 0.35 : 0, -0.4); const key = sun('#ffe0a3', 2, V(-3, 5, 5), 4); scene.add(key);
  const dark = new THREE.Color('#0a5a42'), warm = new THREE.Color('#e0a63c');
  return {
    scene, key, keySize: 0.5,
    pose: (f) => {
      rig.rotation.y = -f * 0.022;
      days.forEach((m, i) => { const at = 6 + i * 0.95, p = s(f, at, at + 5, out); m.color.lerpColors(dark, warm, p); m.metalness = p; m.roughness = mix(0.12, 0.2, p); m.emissiveIntensity = p * Math.exp(-Math.max(0, f - at) / 7); });
      const p = s(f, 4, 30, out); card.group.position.set(P ? 0 : 0.92, (P ? 0.25 : 0) + mix(-0.6, 0, p), 0.95); card.group.rotation.y = mix(-1.1, P ? 0 : -0.12, p); card.group.scale.setScalar(mix(0.6, 1, p));
      const z = mix(P ? 8.2 : 5.9, P ? 7.7 : 5.5, s(f, 0, 80, soft));
      return { position: V(0, 0.55, z), target: V(0, 0, 0), fov: 27, focus: z - 0.9, aperture: 0.05, bloom: 0.14, vignette: 0.5 };
    },
  };
};

// F15 - The names stay still and frontal. 99 points of light behind them follow the real count.
const said = [11, 33, 56, 79, 97, 99];
const esma: Make = async (r, P) => {
  const scene = new THREE.Scene(); nightRoom(scene, r, 0.8, 0.26);
  const screens = await Promise.all(said.map((_, i) => texture(`seq/esma-${i}.jpg`)));
  const phone = makePhone(screens[0]!, '#c4a468'); phone.glass.visible = false; phone.group.position.set(P ? 0 : 1.16, P ? -0.36 : 0, 0); scene.add(phone.group);
  const tiny = starSolid(0.036, 0.016), dots = Array.from({ length: 99 }, (_, i) => {
    const ring = i < 27 ? 0 : i < 60 ? 1 : 2, first = [0, 27, 60][ring]!, count = [27, 33, 39][ring]!, a = Math.PI / 2 - ((i - first) / count) * Math.PI * 2, R = (P ? [1.26, 1.4, 1.54] : [1.24, 1.42, 1.6])[ring]!;
    const m = new THREE.MeshStandardMaterial({ color: '#6d5a2c', metalness: 0.7, roughness: 0.35, emissive: '#ffb23c', emissiveIntensity: 0 }), o = new THREE.Mesh(tiny, m);
    o.position.set(phone.group.position.x + Math.cos(a) * R, phone.group.position.y + Math.sin(a) * R, -0.7); scene.add(o); return m;
  });
  return {
    scene,
    pose: (f) => {
      const k = beats.names.filter((b) => b <= f).length - 1, at = beats.names[Math.max(0, k)]!, before = k > 0 ? said[k - 1]! : 0, count = mix(before, said[Math.max(0, k)]!, s(f, at, at + 14, soft));
      phone.setScreen(screens[Math.max(0, k)]!);
      dots.forEach((m, i) => { m.emissiveIntensity = Math.min(1, Math.max(0, count - i)) * 1.5; });
      const z = mix(P ? 7.7 : 5.2, P ? 7.4 : 5.0, s(f, 0, 130, linear));
      return { position: V(0, 0, z), target: V(0, 0, 0), fov: 26, focus: z, aperture: 0.03, bloom: 0.12, vignette: 0.42 };
    },
  };
};

// F16 - The list steps aside, the dua comes forward and stays still.
const dua: Make = async (r, P) => {
  const scene = new THREE.Scene(), day = dayWall(scene, r, -1.0);
  const list = makePhone(await texture('dua-list.png'), '#c9ae78'), page = makePhone(await texture('dua-reader.png'), '#c9ae78'); page.glass.visible = list.glass.visible = false; scene.add(list.group, page.group);
  return {
    scene, key: day.key, keySize: 0.24,
    pose: (f) => {
      const p = s(f, 14, 50, inOut), x = P ? 0 : -0.8; day.drift(f / 130, 0.25);
      list.group.position.set(mix(x, x - (P ? 0.5 : 0.62), p), P ? -0.3 : 0, mix(0, -0.55, p)); list.group.rotation.y = mix(0, 0.16, p);
      page.group.position.set(mix(x + (P ? 2.4 : 4), x + (P ? 0.12 : 0.36), p), P ? -0.42 : -0.02, 0.14); page.group.rotation.y = mix(-0.5, 0, p);
      const z = mix(P ? 7.6 : 5.1, P ? 7.1 : 4.7, s(f, 0, 130, soft));
      return { position: V(0, 0, z), target: V(0, 0, 0), fov: 26, focus: z - 0.14, aperture: 0.03, bloom: 0, vignette: 0.16 };
    },
  };
};

// F17 - Thirty leaves for the thirty days of the plan, turning one by one. The leaves carry no text.
const hatim: Make = async (r, P) => {
  const scene = new THREE.Scene(); nightRoom(scene, r, 0.95, 0.28);
  const plan = await texture('hatim-new.png'), page = await texture('hatim.png');
  const phone = makePhone(plan, '#b89c62'); scene.add(phone.group);
  const W = 0.74, H = 1.0, k = canvas(740, 1000); k.g.fillStyle = '#f6f1e6'; k.g.fillRect(0, 0, 740, 1000); k.g.strokeStyle = '#c0902f'; k.g.lineWidth = 9; k.g.strokeRect(58, 58, 624, 884); k.g.lineWidth = 3; k.g.strokeRect(78, 78, 584, 844); k.t.needsUpdate = true;
  const paper = new THREE.MeshStandardMaterial({ map: k.t, color: '#cbc4b6', roughness: 0.9, side: THREE.DoubleSide }), book = new THREE.Group(); scene.add(book);
  const leafG = new THREE.PlaneGeometry(W, H, 18, 1); leafG.translate(W / 2, 0, 0);
  const leaves = Array.from({ length: 30 }, () => { const g = leafG.clone(), o = solid(g, paper); book.add(o); return { o, g }; });
  const block = (side: number) => { const b = solid(new THREE.BoxGeometry(W, H, 0.05), paper); b.position.set((side * W) / 2, 0, -0.035); book.add(b); };
  block(1); block(-1);
  const cover = solid(new THREE.ExtrudeGeometry(roundRect(W * 2 + 0.1, H + 0.1, 0.03), { depth: 0.03, bevelSize: 0.006, bevelThickness: 0.006 }), emerald()); cover.position.z = -0.1; book.add(cover);
  book.scale.setScalar(P ? 1 : 0.82); book.position.set(P ? 0 : 1.2, P ? -1.38 : -0.78, 0.5); book.rotation.set(-0.95, 0, 0);
  const key = sun('#ffe6b8', 2.6, V(-3, 5, 5), 4); scene.add(key);
  return {
    scene, key, keySize: 0.5,
    pose: (f) => {
      leaves.forEach(({ o, g }, i) => {
        const at = 26 + i * 2.9, p = s(f, at, at + 17, inOut), a = -p * Math.PI, bend = Math.sin(Math.PI * p) * 0.5, q = g.attributes.position!;
        for (let v = 0; v < q.count; v++) { const c = v % 19, u = c / 18; q.setZ(v, Math.sin(u * Math.PI * 0.55) * bend * 0.4 * -1); }
        q.needsUpdate = true; g.computeVertexNormals(); o.rotation.y = a; o.position.z = mix(0.002 * (30 - i), 0.002 * i, p);
      });
      phone.setScreen(f < 46 ? plan : page);
      const t = s(f, 0, 60, out); phone.group.position.set(P ? 0 : 0.95, P ? 0.06 : 0.18, P ? -0.3 : -0.35); phone.group.rotation.set(0.02, mix(0.7, P ? 0 : 0.2, t), 0); phone.group.scale.setScalar(P ? 0.8 : 1);
      scene.environmentRotation.y = mix(-0.5, 0.5, s(f, 0, 140, linear));
      const z = mix(P ? 8.2 : 6.0, P ? 7.7 : 5.5, s(f, 0, 140, soft));
      return { position: V(mix(0.6, 0.15, s(f, 0, 140, soft)), 0.35, z), target: V(P ? 0 : 0.1, P ? -0.1 : 0, 0), fov: 27, focus: z + 0.1, aperture: 0.035, bloom: 0.1, vignette: 0.5 };
    },
  };
};

// F18 - A road of light. The camera travels it and the real "Yolculuğum" button opens it.
const journey: Make = async (r, P) => {
  const scene = new THREE.Scene(); setLight(scene, r, false, 0.8); scene.background = new THREE.Color('#010806'); scene.fog = new THREE.Fog('#0c2419', 6, 19);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), new THREE.MeshPhysicalMaterial({ color: '#05402f', roughness: 0.4, metalness: 0.35, clearcoat: 0.2, clearcoatRoughness: 0.3 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const inlay = new THREE.Mesh(latticeGeometry(0.62, 0.012, 0.01, 25, 25, 0.002), new THREE.MeshStandardMaterial({ color: '#7d6430', metalness: 0.9, roughness: 0.45 })); inlay.rotation.x = -Math.PI / 2; inlay.position.y = 0.004; scene.add(inlay);
  const sky = glow(26, '#ffcf86', '#010806', 0.5, 3.4, '#0b4b39'); sky.mesh.position.set(0, -0.4, -13); (sky.mesh.material as THREE.Material).depthWrite = false; scene.add(sky.mesh);
  const x = P ? 0.55 : 1, way = new THREE.CatmullRomCurve3([V(-1.2 * x, 0, 3.4), V(-0.9 * x, 0, 1.8), V(0.9 * x, 0, 0.2), V(1.1 * x, 0, -1.5), V(-0.8 * x, 0, -3.2), V(-0.4 * x, 0, -5.2), V(0, 0, -8)].map((v) => v.setY(0.02)));
  const tube = new THREE.TubeGeometry(way, 500, 0.022, 12), total = tube.index!.count;
  const road = new THREE.Mesh(tube, new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffbe52').multiplyScalar(2.2) })); scene.add(road);
  const stops = [0.2, 0.42, 0.62, 0.82].map((u) => {
    const m = new THREE.MeshPhysicalMaterial({ color: tone.gold, metalness: 1, roughness: 0.2, emissive: '#ffa42a', emissiveIntensity: 0 }), o = solid(starSolid(0.2, 0.05), m), ring = solid(starRing(0.3, 0.014, 0.012), goldMaterial());
    const p = way.getPoint(u); o.position.copy(p).setY(0.24); ring.position.copy(p).setY(0.012); ring.rotation.x = -Math.PI / 2; scene.add(o, ring); return { o, m, u };
  });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.05, 32, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe2a2').multiplyScalar(6) })); scene.add(head);
  const card = makeCard(await texture('card-journey.png'), P ? 1.3 : 1.45, 128 / 822, 0.115, '#c79429'); scene.add(card.group);
  const key = sun('#ffe0a3', 1.8, V(-4, 6, 3), 6); scene.add(key);
  return {
    scene, key, keySize: 0.5,
    pose: (f) => {
      const go = s(f, 4, 96, Easing.bezier(0.4, 0, 0.35, 1)); tube.setDrawRange(0, Math.floor((total * go) / 72) * 72); head.position.copy(way.getPoint(go)).setY(0.05);
      stops.forEach(({ o, m, u }) => { const t = Math.max(0, Math.min(1, (go - u) / 0.07)); o.visible = t > 0; o.scale.setScalar(t * (2 - t)); o.position.y = 0.05 + 0.2 * t; o.rotation.y = f * 0.03 + u * 6; m.emissiveIntensity = t * 0.35; });
      const c = s(f, 0, 120, soft), look = P ? V(mix(-0.2, 0, c), 0.15, mix(0.6, -1.6, c)) : V(mix(-0.4, 0, c), 0.1, mix(0.4, -1.8, c));
      const eye = P ? V(mix(0.6, 0, c), mix(2.0, 3.0, c), mix(6.4, 5.2, c)) : V(mix(1.0, 0, c), mix(1.1, 2.0, c), mix(5.4, 4.0, c));
      const q = s(f, 2, 30, out), ahead = look.clone().sub(eye).normalize(), side = ahead.clone().cross(THREE.Object3D.DEFAULT_UP).normalize(), top = side.clone().cross(ahead);
      card.group.position.copy(eye).addScaledVector(ahead, 1.6).addScaledVector(side, P ? 0 : mix(0.8, 0.46, q)).addScaledVector(top, P ? mix(-0.75, -0.39, q) : -0.3); card.group.scale.setScalar(0.38); card.group.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(eye, look, THREE.Object3D.DEFAULT_UP)); card.group.renderOrder = 2;
      return { position: eye, target: look, fov: P ? 40 : 34, focus: 2.4, aperture: 0.003, bloom: 0.2, vignette: 0.5 };
    },
  };
};

// F19 - Eight things to prepare, eight golden ticks.
const checklist: Make = async (r, P) => {
  const scene = new THREE.Scene(), day = dayWall(scene, r, -0.3), rig = new THREE.Group(); scene.add(rig);
  const cols = P ? 2 : 4, gapX = P ? 0.78 : 0.62, gapY = P ? 0.64 : 0.74, size = P ? 0.84 : 0.82;
  const items = beats.checks.map((_, i) => {
    const base = solid(starSolid(0.3, 0.06), emerald()), rim = solid(starRing(0.335, 0.02, 0.03), goldMaterial()), tick = solid(checkMark(0.3, 0.05), new THREE.MeshPhysicalMaterial({ color: '#f0bd58', metalness: 1, roughness: 0.18, emissive: '#ff9f22' })), g = new THREE.Group();
    tick.position.z = 0.05; g.add(base, rim, tick); g.position.set(((i % cols) - (cols - 1) / 2) * gapX, ((8 / cols - 1) / 2 - Math.floor(i / cols)) * gapY, 0); rig.add(g); return { g, tick };
  });
  rig.position.set(P ? 0 : 0.72, P ? -0.28 : -0.02, 0);
  const card = makeCard(await texture('card-checklist.png'), P ? 1.55 : 1.8, 252 / 988, 0.15, '#fbfaf8'); scene.add(card.group);
  return {
    scene, key: day.key, keySize: 0.24,
    pose: (f) => {
      day.drift(f / 100, 0.2);
      // The card reads "0 / 8", so it leaves before the first tick lands.
      const inn = s(f, 0, 14, out), away = s(f, 26, 44, inOut); card.group.visible = away < 0.999;
      card.group.position.set(P ? 0 : 1.0, (P ? -0.35 : 0) + away * 2.4 - (1 - inn) * 0.4, 0.7 + away * 1.2); card.group.rotation.x = away * -0.5;
      items.forEach(({ g, tick }, i) => {
        const grow = s(f, 20 + i * 1.5, 38 + i * 1.5, out), at = beats.checks[i]!, p = s(f, at - 6, at, out); g.scale.setScalar(Math.max(0.001, grow * size)); g.rotation.z = (1 - grow) * -0.8;
        tick.visible = p > 0.01; tick.scale.setScalar(mix(2.3, 1, p)); tick.position.z = mix(0.9, 0.045, p); (tick.material as THREE.MeshPhysicalMaterial).emissiveIntensity = p >= 1 ? 0.6 * Math.exp(-(f - at) / 8) : 0;
      });
      const z = mix(P ? 7.6 : 5.4, P ? 7.2 : 5.0, s(f, 0, 100, soft));
      return { position: V(mix(-0.5, 0.1, s(f, 0, 100, soft)), 0.1, z), target: V(0, 0, 0), fov: 26, focus: z - 0.1, aperture: 0.03, bloom: 0.04, vignette: 0.16 };
    },
  };
};

// F20 - Each lap the app counts closes one ring of light on the floor.
const tawaf: Make = async (r, P) => {
  const scene = new THREE.Scene(); setLight(scene, r, false, 0.9); scene.background = new THREE.Color('#010806'); scene.fog = new THREE.Fog('#010806', 8, 17);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(50, 50), new THREE.MeshPhysicalMaterial({ color: '#05402f', roughness: 0.34, metalness: 0.4, clearcoat: 0.3, clearcoatRoughness: 0.25 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -SCREEN_H / 2 - 0.05; floor.receiveShadow = true; scene.add(floor);
  const sky = glow(22, '#1f8a6a', '#010806', 0.3, 3); sky.mesh.position.set(0, 1, -8); scene.add(sky.mesh);
  const phone = makePhone(null, '#b89c62'); phone.glass.opacity = 0.5; scene.add(phone.group); const px = P ? 0 : 0.85; phone.group.position.x = px;
  const rings = laps.map((_, i) => {
    const R = 0.95 + i * 0.24, geo = new THREE.TorusGeometry(R, 0.014, 10, 240), hot = new THREE.MeshBasicMaterial({ color: '#ffbe52' }), o = new THREE.Mesh(geo, hot), rail = new THREE.Mesh(new THREE.TorusGeometry(R, 0.004, 6, 240), new THREE.MeshStandardMaterial({ color: '#7d6430', metalness: 0.9, roughness: 0.4 }));
    for (const x of [o, rail]) { x.rotation.x = -Math.PI / 2; x.rotation.z = -Math.PI / 2; x.position.set(px, floor.position.y + 0.02, 0); scene.add(x); }
    // One closed strip per angular step, so the lap can be drawn progressively.
    const idx: number[] = []; for (let a = 1; a <= 240; a++) for (let j = 1; j <= 10; j++) { const w = 241, A = w * j + a - 1, B = w * (j - 1) + a - 1, C = w * (j - 1) + a, D = w * j + a; idx.push(A, B, D, B, C, D); }
    geo.setIndex(idx); return { geo, hot, R, o };
  });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.045, 32, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe2a2').multiplyScalar(6) })); scene.add(head);
  const key = sun('#ffe0a3', 2, V(-3, 6, 4), 5); scene.add(key); const reel = new Reel('tawaf', 99), hue = new THREE.Color('#ffbe52');
  return {
    scene, key, keySize: 0.5,
    prepare: async (f) => { phone.setScreen(await reel.at(tawafClip(f))); },
    pose: (f) => {
      let shown = false;
      rings.forEach(({ geo, hot, R }, i) => {
        const a = i ? laps[i - 1]! : 0, b = laps[i]!, p = Math.max(0, Math.min(1, (f - a) / (b - a))); geo.setDrawRange(0, Math.round(p * 240) * 60);
        hot.color.copy(hue).multiplyScalar(p < 1 ? 2.4 : 1.1 + 2.6 * Math.exp(-(f - b) / 7));
        if (p > 0 && p < 1) { shown = true; const t = p * Math.PI * 2 - Math.PI / 2; head.position.set(px + Math.cos(t) * R, floor.position.y + 0.05, -Math.sin(t) * R); }
      });
      head.visible = shown; phone.group.rotation.y = P ? 0 : mix(-0.3, -0.12, s(f, 0, 60, soft));
      const c = s(f, 0, 120, soft), z = mix(P ? 8.6 : 6.4, P ? 8.0 : 5.7, c);
      return { position: V(mix(-0.8, 0, c), mix(1.9, 1.5, c), z), target: V(0, P ? 0.05 : -0.12, 0), fov: P ? 29 : 27, focus: z, aperture: 0.03, bloom: 0.18, vignette: 0.5 };
    },
  };
};

// F21 - Three real programme cards as windows on the way.
const tours: Make = async (r, P) => {
  const scene = new THREE.Scene(); nightRoom(scene, r, 0.95, 0.3);
  const data = [['card-umre.png', P ? 1.7 : 2.0, 416 / 988, 0.13], ['card-hac.png', P ? 0.825 : 1.12, 332 / 480, 0.12], ['card-kultur.png', P ? 0.825 : 1.12, 332 / 480, 0.12]] as const;
  const cards = await Promise.all(data.map(async ([n, w, q, k]) => { const c = makeCard(await texture(n), w, q, k, '#c9a254'); scene.add(c.group); return c.group; }));
  const ends = P ? [V(0, 0.62, 0), V(-0.4375, -0.08, 0), V(0.4375, -0.08, 0)] : [V(0.98, 0.44, 0), V(0.4, -0.48, 0.05), V(1.58, -0.48, 0.05)], starts = P ? [V(0.4, 0.2, 5.2), V(-1.8, -0.4, 4), V(1.8, -0.4, 4)] : [V(0.4, 0.1, 3.9), V(-1.4, -1.2, 3), V(3.2, -1.2, 3)];
  const key = sun('#ffe0a3', 2, V(-3, 5, 5), 4); scene.add(key);
  return {
    scene, key, keySize: 0.5,
    pose: (f) => {
      cards.forEach((g, i) => { const at = beats.tours[i]!, p = s(f, at - 14, at + 22, Easing.bezier(0.3, 0, 0.1, 1)); g.visible = p > 0.001; g.position.copy(lerp3(starts[i]!, ends[i]!, p)); g.position.y += Math.sin(f / 24 + i * 2) * 0.01; g.rotation.set(0, mix([0.5, 1.1, -1.1][i]!, P ? 0 : -0.1, p), mix([-0.1, 0.2, -0.2][i]!, 0, p)); });
      const c = s(f, 0, 120, soft), z = mix(P ? 7.9 : 5.9, P ? 7.3 : 5.3, c);
      return { position: V(mix(-0.7, 0.1, c), 0.12, z), target: V(0, 0, 0), fov: 27, focus: z, aperture: 0.045, bloom: 0.1, vignette: 0.5, burst: 0.32 * (1 - s(f, 0, 12, soft)) };
    },
  };
};

// F22 - No capture exists of the widgets, so only their three names are shown, on plain stone.
const widgets: Make = async (r, P) => {
  const scene = new THREE.Scene(); nightRoom(scene, r, 1, 0.34);
  const names = ['Zikirmatik', 'Namaz vakitleri', 'Namaz takibi'], w = P ? 1.6 : 1.3, h = P ? 0.62 : 0.86;
  const rows = names.map((name) => {
    const g = new THREE.Group(), body = solid(new THREE.ExtrudeGeometry(roundRect(w, h, 0.2), { depth: 0.08, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 6, curveSegments: 24 }), emerald());
    const rim = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(roundRect(w - 0.05, h - 0.05, 0.18).getPoints(40).map((p) => V(p.x, p.y, 0.094)), true), 300, 0.005, 8, true), goldMaterial());
    const word = makeType(name, P ? 0.18 : 0.145, '#ffe9b8', { gradient: '#d39d3e' }); word.mesh.position.set(0, P ? 0 : -0.15, 0.1);
    const star = solid(starSolid(0.1, 0.03), new THREE.MeshPhysicalMaterial({ color: tone.gold, metalness: 0.8, roughness: 0.35, emissive: '#ffa42a', emissiveIntensity: 0.6 })); star.position.set(P ? 0 : 0, P ? 0 : 0.2, 0.11); star.visible = !P; g.add(body, rim, word.mesh, star); scene.add(g); return g;
  });
  const key = sun('#ffe0a3', 2.4, V(-3, 5, 5), 4); scene.add(key);
  return {
    scene, key, keySize: 0.5,
    pose: (f) => {
      rows.forEach((g, i) => { const p = s(f, 2 + i * 7, 30 + i * 7, out), e = P ? V(0, 0.45 - i * 0.78, 0) : V((i - 1) * 1.42, -0.22, 0); g.position.copy(e).add(V(0, (1 - p) * -1.6, (1 - p) * 1.8)); g.rotation.set((1 - p) * -1.2, P ? 0 : (i - 1) * -0.14, 0); g.visible = p > 0.001; });
      scene.environmentRotation.y = mix(-0.8, 0.7, s(f, 0, 80, linear));
      const z = mix(P ? 7.6 : 5.9, P ? 7.1 : 5.4, s(f, 0, 80, soft));
      return { position: V(mix(0.6, -0.1, s(f, 0, 80, soft)), 0.15, z), target: V(0, 0, 0), fov: 27, focus: z, aperture: 0.045, bloom: 0.1, vignette: 0.5 };
    },
  };
};

// F23 - Five names of five languages, met one after another in depth.
const languages: Make = async (r, P) => {
  const scene = new THREE.Scene(); setLight(scene, r, false, 0.55); scene.background = new THREE.Color('#010806'); scene.fog = new THREE.Fog('#010806', 5, 15);
  const sky = glow(24, '#1f8a6a', '#010806', 0.42, 2.6); sky.mesh.position.z = -13; scene.add(sky.mesh);
  const arches = Array.from({ length: 5 }, (_, i) => { const o = new THREE.Mesh(starRing(P ? 2.0 : 2.5, 0.035, 0.06), goldMaterial(0.25)); o.position.z = -i * 2.4 + 0.4; scene.add(o); return o; });
  const words = ([['Türkçe', 'Marcellus'], ['English', 'Marcellus'], ['فارسی', 'Noto Sans Arabic'], ['Русский', 'Roboto'], ['العربية', 'Noto Sans Arabic']] as const).map(([t, face]) => { const o = makeType(t, P ? 0.44 : 0.52, '#fff0cc', { gradient: '#dcb060', face }); scene.add(o.mesh); return o; });
  const place = P ? [V(0, 0.76, 0), V(0, 0.25, 0), V(0, -0.26, 0), V(0, -0.77, 0), V(0, -1.28, 0)] : [V(-1.25, 0.32, 0), V(1.25, 0.32, 0), V(-1.75, -0.62, 0), V(0.05, -0.62, 0), V(1.8, -0.62, 0)];
  return {
    scene,
    pose: (f) => {
      arches.forEach((o, i) => { o.rotation.z = Math.PI / 8 + (i % 2 ? 1 : -1) * f * 0.004 + i * 0.2; });
      words.forEach((o, i) => { const at = 4 + i * 8, p = s(f, at, at + 26, out); o.mesh.position.copy(place[i]!).add(V(0, 0, (1 - p) * -7)); o.mesh.scale.setScalar(P ? 0.74 : 0.86); o.material.opacity = s(f, at, at + 10, soft); });
      const z = mix(P ? 7.0 : 6.2, P ? 6.5 : 5.7, s(f, 0, 90, soft));
      return { position: V(0, 0, z), target: V(0, 0, 0), fov: P ? 31 : 29, focus: z, aperture: 0.04, bloom: 0.2, vignette: 0.5, burst: 0.32 * (1 - s(f, 0, 12, soft)) };
    },
  };
};

// F24 - One tap in the app, and the whole room turns from day to night.
const theme: Make = async (r, P) => {
  const scene = new THREE.Scene(), day = dayWall(scene, r), dayEnv = scene.environment!; setLight(scene, r, false, 0.8); const nightEnv = scene.environment!; scene.environment = dayEnv;
  const phone = makePhone(null, '#c4a468'); scene.add(phone.group); phone.group.position.set(P ? 0 : 1.05, P ? -0.36 : 0, 0); phone.glass.opacity = 0.4;
  const wallM = day.back.material as THREE.MeshStandardMaterial, a = new THREE.Color('#e4ddcf'), b = new THREE.Color('#0a3a2b'), warm = new THREE.Color('#fff0d8'), moon = new THREE.Color('#ffd691');
  const halo = new THREE.Mesh(starRing(P ? 1.5 : 1.32, 0.03, 0.05), new THREE.MeshPhysicalMaterial({ color: tone.gold, metalness: 1, roughness: 0.24, emissive: '#ff9f22', emissiveIntensity: 0 })); halo.position.set(phone.group.position.x, phone.group.position.y, -0.6); halo.castShadow = true; scene.add(halo);
  const reel = new Reel('theme', 117);
  return {
    scene, key: day.key, keySize: 0.24,
    prepare: async (f) => { phone.setScreen(await reel.at(f)); },
    pose: (f) => {
      const n = s(f, beats.theme - 2, beats.theme + 14, soft); day.drift(f / 110, 0.3); wallM.color.lerpColors(a, b, n);
      scene.environment = n < 0.5 ? dayEnv : nightEnv; scene.environmentIntensity = n < 0.5 ? mix(0.62, 0.12, n * 2) : mix(0.12, 0.7, n * 2 - 1);
      day.key.color.lerpColors(warm, moon, n); day.key.intensity = mix(2.5, 1.5, n); (halo.material as THREE.MeshPhysicalMaterial).emissiveIntensity = n * 0.35; halo.rotation.z = f * 0.004;
      phone.group.rotation.y = mix(P ? 0.24 : -0.36, P ? 0 : -0.1, s(f, 0, 60, out));
      const z = mix(P ? 7.7 : 5.2, P ? 7.2 : 4.8, s(f, 0, 110, soft));
      return { position: V(mix(0.4, 0, s(f, 0, 110, soft)), 0, z), target: V(0, 0, 0), fov: 26, focus: z, aperture: 0.03, bloom: 0.1 * n, vignette: mix(0.16, 0.45, n), burst: s(f, 98, 110, soft) };
    },
  };
};

export const dayShots = { reminders, tracking, kaza, library, history, esma, dua, hatim, journey, checklist, tawaf, tours, widgets, languages, theme };
