// The physical objects of the film: phone, lattice, cards, beads, type, studio light.
import * as THREE from 'three';
import { staticFile } from 'remotion';

export const tone = {
  emerald: '#0C4636', deep: '#052019', night: '#050B09', gold: '#D8A23E', paleGold: '#F4CA78', ivory: '#F3EBDC', ink: '#12231C',
};

// ---------- Textures ----------
const cache = new Map<string, Promise<HTMLImageElement>>();
export const image = (name: string) => {
  let p = cache.get(name);
  if (!p) {
    p = new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i); i.onerror = () => no(new Error(`Missing ${name}. Run: npm run media`));
      i.src = staticFile(`local/${name}`);
    });
    cache.set(name, p);
  }
  return p;
};
const finish = <T extends THREE.Texture>(t: T) => {
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.needsUpdate = true;
  return t;
};
export const texture = async (name: string) => finish(new THREE.Texture(await image(name)));
export const canvas = (w: number, h: number) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d')!; g.imageSmoothingQuality = 'high';
  return { c, g, t: finish(new THREE.CanvasTexture(c)) };
};
/** A genuine part of a capture, as its own texture. */
export const cutout = async (name: string, x: number, y: number, w: number, h: number) => {
  const k = canvas(w, h);
  k.g.drawImage(await image(name), x, y, w, h, 0, 0, w, h);
  return k.t;
};

// ---------- Shapes ----------
export const roundRect = (w: number, h: number, r: number) => {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -Math.PI / 2, 0);
  s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, Math.PI / 2);
  s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, Math.PI / 2, Math.PI);
  s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, Math.PI, Math.PI * 1.5);
  return s;
};
/** Flat rounded rectangle whose texture fills it exactly. */
const face = (w: number, h: number, r: number) => {
  const g = new THREE.ShapeGeometry(roundRect(w, h, r), 20), p = g.attributes.position!, uv = g.attributes.uv!;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
};
const slab = (w: number, h: number, r: number, depth: number, bevel: number) => {
  const g = new THREE.ExtrudeGeometry(roundRect(w - bevel * 2, h - bevel * 2, r - bevel), { depth: depth - bevel * 2, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 8, curveSegments: 24 });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  return g;
};

export const goldMaterial = (roughness = 0.24) => new THREE.MeshPhysicalMaterial({ color: tone.gold, metalness: 1, roughness });

// ---------- Phone ----------
export const SCREEN_H = 2216 / 1080; // the screen is 1 unit wide
const RIM = 0.026, DEPTH = 0.092;
export type Phone = { group: THREE.Group; setScreen: (t: THREE.Texture) => void; screen: THREE.MeshBasicMaterial; glass: THREE.MeshStandardMaterial; rear: THREE.MeshPhysicalMaterial };

export const makePhone = (tex: THREE.Texture | null, metal = '#8d8368', back = '#0a2a20'): Phone => {
  const group = new THREE.Group();
  const add = (g: THREE.BufferGeometry, m: THREE.Material, z = 0, shadow = false) => {
    const o = new THREE.Mesh(g, m); o.position.z = z; o.castShadow = shadow; o.receiveShadow = shadow; group.add(o); return o;
  };
  const w = 1 + RIM * 2 + 0.024, h = SCREEN_H + RIM * 2 + 0.024;
  const frame = new THREE.MeshPhysicalMaterial({ color: metal, metalness: 1, roughness: 0.2, clearcoat: 0.4, clearcoatRoughness: 0.12 });
  add(slab(w, h, 0.142, DEPTH, 0.03), frame, 0, true);
  const front = DEPTH / 2;
  add(face(1 + RIM * 2, SCREEN_H + RIM * 2, 0.129), new THREE.MeshPhysicalMaterial({ color: '#020303', roughness: 0.08, clearcoat: 1 }), front + 0.0008);
  const screen = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(1.08, 1.08, 1.08) });
  add(face(1, SCREEN_H, 0.106), screen, front + 0.0018);
  // Real reflections of the studio on the glass, added over the untouched picture.
  const glass = new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 0.06, metalness: 0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
  add(face(1 + RIM * 2, SCREEN_H + RIM * 2, 0.129), glass, front + 0.004);
  const hole = add(new THREE.CircleGeometry(0.019, 40), new THREE.MeshBasicMaterial({ color: '#010101' }), front + 0.0026);
  hole.position.y = SCREEN_H / 2 - 0.052;
  const lens = add(new THREE.CircleGeometry(0.0085, 32), new THREE.MeshBasicMaterial({ color: '#0b1a2c' }), front + 0.003);
  lens.position.y = hole.position.y;
  for (const [y, l] of [[0.42, 0.26], [0.1, 0.14]] as const) {
    const b = add(slab(0.03, l, 0.0149, 0.034, 0.006), frame, 0, true); b.position.set(w / 2 + 0.002, y, 0);
  }
  // Back: satin glass and a neutral camera group.
  const satin = new THREE.MeshPhysicalMaterial({ color: back, roughness: 0.34, metalness: 0.5, clearcoat: 0.6, clearcoatRoughness: 0.12 });
  const rear = add(face(1 + RIM * 2, SCREEN_H + RIM * 2, 0.129), satin, -front - 0.001);
  rear.rotation.y = Math.PI;
  for (const y of [0.78, 0.53, 0.28]) {
    const ring = add(new THREE.CylinderGeometry(0.098, 0.102, 0.036, 64), frame, -front - 0.016, true);
    ring.rotation.x = Math.PI / 2; ring.position.set(0.3, y, -front - 0.016);
    const eye = add(new THREE.CylinderGeometry(0.076, 0.076, 0.039, 64), new THREE.MeshPhysicalMaterial({ color: '#020406', roughness: 0.03, clearcoat: 1 }), 0);
    eye.rotation.x = Math.PI / 2; eye.position.set(0.3, y, -front - 0.017);
  }
  return { group, screen, glass, rear: satin, setScreen: (t) => { if (screen.map !== t) { screen.map = t; screen.needsUpdate = true; } } };
};

/** Interface card with real thickness. */
export const makeCard = (t: THREE.Texture, w: number, ratio: number, r: number, edge = '#ffffff') => {
  const group = new THREE.Group(), h = w * ratio;
  const body = new THREE.Mesh(slab(w, h, r, 0.034, 0.009), new THREE.MeshPhysicalMaterial({ color: edge, roughness: 0.35, clearcoat: 0.6 }));
  body.castShadow = true;
  const skin = new THREE.MeshBasicMaterial({ map: t, transparent: true });
  const front = new THREE.Mesh(face(w - 0.004, h - 0.004, r - 0.002), skin); front.position.z = 0.0185;
  group.add(body, front);
  return { group, skin };
};

// ---------- Geometry of the eight-pointed star ----------
type P = [number, number];
const starPoints = (R: number, cx = 0, cy = 0, turn = 0): P[] => Array.from({ length: 16 }, (_, i) => {
  const a = (i * Math.PI) / 8 + turn, r = i % 2 ? (R * Math.SQRT1_2) / Math.cos(Math.PI / 8) : R;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
});
/** Moves every edge of a counter-clockwise polygon inwards. */
const inset = (p: P[], d: number): P[] => p.map((b, i) => {
  const a = p[(i + p.length - 1) % p.length]!, c = p[(i + 1) % p.length]!;
  const n = (u: P, v: P): P => { const l = Math.hypot(v[0] - u[0], v[1] - u[1]); return [-(v[1] - u[1]) / l, (v[0] - u[0]) / l]; };
  const m = n(a, b), k = n(b, c), q = d / (1 + m[0] * k[0] + m[1] * k[1]);
  return [b[0] + (m[0] + k[0]) * q, b[1] + (m[1] + k[1]) * q];
});
const path = (p: P[]) => new THREE.Path(p.map(([x, y]) => new THREE.Vector2(x, y)));
/** Star-and-cross lattice, the classic khatam pattern. One star sits at the origin. */
export const latticeGeometry = (R: number, bar: number, depth: number, nx: number, ny: number, bevel = 0.012) => {
  const s = new THREE.Shape(), X = nx * R + R * 0.4, Y = ny * R + R * 0.4;
  s.moveTo(-X, -Y); s.lineTo(X, -Y); s.lineTo(X, Y); s.lineTo(-X, Y);
  const ix = (nx - 1) / 2, iy = (ny - 1) / 2, d = bar / 2;
  for (let i = -ix; i <= ix; i++) for (let j = -iy; j <= iy; j++) {
    s.holes.push(path(inset(starPoints(R, i * 2 * R, j * 2 * R), d)));
    if (i < ix && j < iy) {
      const cross: P[] = [];
      for (const [q, dx, dy] of [[0, 0, 0], [12, 0, 2], [8, 2, 2], [4, 2, 0]] as const) {
        const pts = starPoints(R, (i * 2 + dx) * R, (j * 2 + dy) * R);
        for (let k = 0; k < 4; k++) cross.push(pts[(q + k) % 16]!);
      }
      s.holes.push(path(inset(cross.reverse(), d)));
    }
  }
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, bevelOffset: -bevel });
  g.translate(0, 0, -depth / 2);
  return g;
};
export const starRing = (R: number, width: number, depth: number) => {
  const s = new THREE.Shape(starPoints(R).map(([x, y]) => new THREE.Vector2(x, y)));
  s.holes.push(path(inset(starPoints(R), width)));
  return new THREE.ExtrudeGeometry(s, { depth, bevelSize: 0.008, bevelThickness: 0.01, bevelSegments: 4 });
};

// ---------- Type standing in the scene ----------
export const makeType = (text: string, height: number, color: string, { lit = false, gradient, face = 'Marcellus' }: { lit?: boolean; gradient?: string; face?: string } = {}) => {
  const px = 300, probe = canvas(8, 8).g, font = `${px}px ${face}`;
  probe.font = font;
  const width = Math.ceil(probe.measureText(text).width) + 60, k = canvas(width, px * 1.5);
  k.g.font = font; k.g.textBaseline = 'alphabetic';
  if (gradient) { const g = k.g.createLinearGradient(0, px * 0.3, 0, px * 1.2); g.addColorStop(0, color); g.addColorStop(1, gradient); k.g.fillStyle = g; } else k.g.fillStyle = color;
  k.g.fillText(text, 30, px * 1.1);
  k.t.needsUpdate = true;
  const h = (height * 1.5), w = (h * width) / (px * 1.5);
  const o = { map: k.t, transparent: true, depthWrite: false };
  const material = lit ? new THREE.MeshStandardMaterial({ ...o, roughness: 0.9 }) : new THREE.MeshBasicMaterial(o);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);
  mesh.receiveShadow = lit;
  return { mesh, material, width: w };
};

// ---------- Studio light ----------
/** Soft boxes in a dark or bright room, used for all reflections. */
export const studio = (renderer: THREE.WebGLRenderer, room: string, boxes: { at: [number, number, number]; size: [number, number]; color: string; power: number }[]) => {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ color: room, side: THREE.BackSide })));
  for (const b of boxes) {
    const o = new THREE.Mesh(new THREE.PlaneGeometry(...b.size), new THREE.MeshBasicMaterial({ color: new THREE.Color(b.color).multiplyScalar(b.power), side: THREE.DoubleSide }));
    o.position.set(...b.at); o.lookAt(0, 0, 0); s.add(o);
  }
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, 0.012).texture;
  g.dispose();
  return t;
};
/** A plane that glows from its centre: sun, or light on a wall. */
export const glow = (size: number, inner: string, outer: string, power: number, fall = 2.2, haze = '#000000') => {
  const m = new THREE.ShaderMaterial({
    uniforms: { a: { value: new THREE.Color(inner) }, b: { value: new THREE.Color(outer) }, power: { value: power }, fall: { value: fall }, core: { value: 0 }, haze: { value: new THREE.Color(haze) } },
    vertexShader: 'varying vec2 v; void main(){ v = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 v; uniform vec3 a, b, haze; uniform float power, fall, core; void main(){ float d = length(v);
      float g = pow(max(0., 1. - d), fall); gl_FragColor = vec4(b + haze * pow(max(0., 1. - d), 2.) + a * g * power + a * core * smoothstep(.075, .05, d), 1.); }`,
  });
  return { mesh: new THREE.Mesh(new THREE.PlaneGeometry(size, size), m), u: m.uniforms };
};

/** Solid eight-pointed star, and a check mark to set on it. */
export const starSolid = (R: number, depth: number) => {
  const g = new THREE.ExtrudeGeometry(new THREE.Shape(starPoints(R).map(([x, y]) => new THREE.Vector2(x, y))), { depth, bevelSize: 0.012, bevelThickness: 0.014, bevelSegments: 5 });
  g.translate(0, 0, -depth / 2);
  return g;
};
export const checkMark = (size: number, depth: number) => {
  const pts = [[-0.5, 0.02], [-0.34, 0.18], [-0.12, -0.05], [0.36, 0.44], [0.52, 0.28], [-0.12, -0.36]].map(([x, y]) => new THREE.Vector2(x! * size, (y! - 0.04) * size));
  return new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth, bevelSize: 0.004, bevelThickness: 0.005, bevelSegments: 3 });
};

/** Plays a frame sequence on a phone and keeps only a few frames in memory. */
export class Reel {
  private kept: { n: number; t: THREE.Texture }[] = [];
  constructor(private name: string, private last: number) {}
  async at(f: number) {
    const n = Math.max(0, Math.min(this.last, Math.round(f)));
    const known = this.kept.find((k) => k.n === n);
    if (known) return known.t;
    const file = `${this.name}-${String(n).padStart(3, '0')}.jpg`;
    const i = new Image();
    i.src = staticFile(`local/seq/${file}`);
    try { await i.decode(); } catch { throw new Error(`Missing ${file}. Run: npm run media`); }
    const t = finish(new THREE.Texture(i));
    this.kept.push({ n, t });
    if (this.kept.length > 4) this.kept.shift()!.t.dispose();
    return t;
  }
}
