// Offline film renderer on top of three.js.
// Every film frame is the average of many sub-frames. Each sub-frame moves time,
// the lens and the light a little, which gives real motion blur, real depth of
// field and soft shadows. Glow, light shafts and grading follow in post.
import * as THREE from 'three';

export type Look = {
  position: THREE.Vector3; target: THREE.Vector3; up?: THREE.Vector3; fov: number;
  /** Distance to the sharp plane, and lens radius (0 = everything sharp). */
  focus: number; aperture: number;
  exposure?: number; bloom?: number; vignette?: number;
  /** Light shafts from a point in the scene. */
  rays?: { from: THREE.Vector3; strength: number };
  /** Warm burst of light, 0 to 1, used to travel between shots. */
  burst?: number;
  /** Darkness, 0 to 1. */
  dark?: number;
};
export type Shot3D = {
  scene: THREE.Scene;
  key?: THREE.DirectionalLight; keySize?: number;
  /** Loads the exact textures this frame needs. */
  prepare?: (f: number) => Promise<void>;
  /** Poses the scene at a (fractional) frame. Must depend on f only. */
  pose: (f: number) => Look;
};

const vertex = 'varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const pass = (fragment: string, uniforms: Record<string, THREE.IUniform>, extra: THREE.ShaderMaterialParameters = {}) =>
  new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: `varying vec2 v; ${fragment}`, uniforms, depthTest: false, depthWrite: false, ...extra });

const halton = (i: number, b: number) => {
  let f = 1, r = 0;
  for (let n = i; n > 0; n = Math.floor(n / b)) { f /= b; r += f * (n % b); }
  return r;
};
const LEVELS = 6;

export class Engine {
  renderer: THREE.WebGLRenderer;
  private camera = new THREE.PerspectiveCamera();
  private quad: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private quadScene = new THREE.Scene();
  private flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  private sub: THREE.WebGLRenderTarget;
  private sum: THREE.WebGLRenderTarget;
  private shafts: THREE.WebGLRenderTarget;
  private down: THREE.WebGLRenderTarget[] = [];
  private up: THREE.WebGLRenderTarget[] = [];
  private m;

  constructor(canvas: HTMLCanvasElement, private W: number, private H: number) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    this.renderer.setSize(W, H, false);
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.autoClear = false;
    const target = (w: number, h: number, type: THREE.TextureDataType = THREE.HalfFloatType, depth = false) =>
      new THREE.WebGLRenderTarget(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), { type, depthBuffer: depth, generateMipmaps: false });
    this.sub = target(W, H, THREE.HalfFloatType, true);
    this.sum = target(W, H, THREE.FloatType);
    this.shafts = target(W / 2, H / 2);
    for (let i = 0; i < LEVELS; i++) {
      this.down.push(target(W / 2 ** (i + 1), H / 2 ** (i + 1)));
      this.up.push(target(W / 2 ** (i + 1), H / 2 ** (i + 1)));
    }
    const tex = () => ({ value: null as THREE.Texture | null });
    this.m = {
      add: pass('uniform sampler2D t; uniform float w; void main(){ gl_FragColor = vec4(min(texture2D(t, v).rgb, vec3(30.)) * w, 1.); }',
        { t: tex(), w: { value: 1 } }, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, transparent: true }),
      bright: pass(`uniform sampler2D t; uniform vec2 px;
        vec3 s(vec2 o){ vec3 c = texture2D(t, v + o * px).rgb; float l = max(c.r, max(c.g, c.b)); return c * smoothstep(1.05, 2.2, l) / (1. + l * .04); }
        void main(){ gl_FragColor = vec4((s(vec2(-1,-1)) + s(vec2(1,-1)) + s(vec2(-1,1)) + s(vec2(1,1))) * .25, 1.); }`, { t: tex(), px: { value: new THREE.Vector2() } }),
      half: pass(`uniform sampler2D t; uniform vec2 px; vec3 s(float x, float y){ return texture2D(t, v + vec2(x, y) * px).rgb; }
        void main(){ vec3 c = s(0.,0.) * .125; c += (s(-2.,2.)+s(2.,2.)+s(-2.,-2.)+s(2.,-2.)) * .03125; c += (s(0.,2.)+s(-2.,0.)+s(2.,0.)+s(0.,-2.)) * .0625;
        c += (s(-1.,1.)+s(1.,1.)+s(-1.,-1.)+s(1.,-1.)) * .125; gl_FragColor = vec4(c, 1.); }`, { t: tex(), px: { value: new THREE.Vector2() } }),
      grow: pass(`uniform sampler2D t; uniform sampler2D b; uniform vec2 px; vec3 s(float x, float y){ return texture2D(t, v + vec2(x, y) * px).rgb; }
        void main(){ vec3 c = s(0.,0.) * 4. + (s(-1.,0.)+s(1.,0.)+s(0.,1.)+s(0.,-1.)) * 2. + s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.);
        gl_FragColor = vec4(c / 16. * .95 + texture2D(b, v).rgb, 1.); }`, { t: tex(), b: tex(), px: { value: new THREE.Vector2() } }),
      shaft: pass(`uniform sampler2D t; uniform vec2 sun; uniform float seed;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main(){ vec2 d = (sun - v) / 90.; vec2 p = v + d * h(gl_FragCoord.xy); vec3 c = vec3(0.); float w = 1., n = 0.;
        for (int i = 0; i < 90; i++) { float l = dot(texture2D(t, clamp(p, 0., 1.)).rgb, vec3(.33)); c += min(max(l - 1.1, 0.), 3.4) * vec3(1., .68, .29) * w; n += 1.; w *= .982; p += d; }
        gl_FragColor = vec4(c / n, 1.); }`, { t: tex(), sun: { value: new THREE.Vector2() }, seed: { value: 0 } }),
      grade: pass(`uniform sampler2D t; uniform sampler2D b; uniform sampler2D r; uniform float exposure, bloom, rays, vig, burst, dark, seed, aspect;
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
        vec3 neutral(vec3 c){ float p = max(c.r, max(c.g, c.b)); if (p < .86) return c; float d = .14; float q = 1. - d * d / (p + d - .86); c *= q / p;
          float g = 1. - 1. / (.15 * (p - q) + 1.); return mix(c, vec3(q), g); }
        void main(){ vec3 c = texture2D(t, v).rgb; c += texture2D(b, v).rgb * bloom + texture2D(r, v).rgb * rays; c *= exposure;
          c += vec3(1.9, 1.35, .62) * burst * burst * 2.4;
          vec2 q = (v - .5) * vec2(min(aspect, 1.), min(1. / aspect, 1.)) * 2.; c *= 1. - vig * smoothstep(.25, 1.5, dot(q, q));
          c *= 1. - dark; c = neutral(max(c, 0.));
          c = mix(c * 12.92, 1.055 * pow(max(c, vec3(1e-5)), vec3(1. / 2.4)) - .055, step(.0031308, c));
          c += (h(gl_FragCoord.xy) + h(gl_FragCoord.yx + 7.) - 1.) * .011; gl_FragColor = vec4(c, 1.); }`, {
        t: tex(), b: tex(), r: tex(), exposure: { value: 1 }, bloom: { value: 0 }, rays: { value: 0 }, vig: { value: 0 }, burst: { value: 0 },
        dark: { value: 0 }, seed: { value: 0 }, aspect: { value: W / H } }),
    };
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.m.add);
    this.quad.frustumCulled = false;
    this.quadScene.add(this.quad);
  }

  /** Runs one full-screen pass. */
  private run(material: THREE.ShaderMaterial, to: THREE.WebGLRenderTarget | null) {
    this.quad.material = material;
    this.renderer.setRenderTarget(to);
    this.renderer.render(this.quadScene, this.flat);
  }
  private aim(p: THREE.Vector3, t: THREE.Vector3, up?: THREE.Vector3) {
    this.camera.up.copy(up ?? THREE.Object3D.DEFAULT_UP);
    this.camera.position.copy(p);
    this.camera.lookAt(t);
    this.camera.updateMatrixWorld();
  }

  render(shot: Shot3D, f: number, samples: number, shutter = 0.5) {
    const { renderer: r, camera, W, H, m } = this;
    r.setRenderTarget(this.sum); r.setClearColor(0x000000, 1); r.clear();
    let look = shot.pose(f);
    const x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3(), sharp = new THREE.Vector3();
    for (let i = 0; i < samples; i++) {
      look = shot.pose(f + ((i + 0.5) / samples) * shutter);
      camera.fov = look.fov; camera.aspect = W / H; camera.near = 0.05; camera.far = 80;
      camera.setViewOffset(W, H, halton(i + 1, 2) - 0.5, halton(i + 1, 3) - 0.5, W, H);
      camera.updateProjectionMatrix();
      this.aim(look.position, look.target, look.up);
      if (look.aperture > 0) {
        camera.matrixWorld.extractBasis(x, y, z);
        sharp.copy(look.position).addScaledVector(z, -look.focus);
        const a = halton(i + 1, 5) * Math.PI * 2, d = Math.sqrt(halton(i + 1, 7)) * look.aperture;
        this.aim(z.copy(look.position).addScaledVector(x, Math.cos(a) * d).addScaledVector(y, Math.sin(a) * d), sharp, look.up);
      }
      const key = shot.key;
      const rest = key?.position.clone();
      if (key && shot.keySize) {
        const a = halton(i + 1, 11) * Math.PI * 2, d = Math.sqrt(halton(i + 1, 13)) * shot.keySize;
        key.position.add(new THREE.Vector3(Math.cos(a) * d, Math.sin(a) * d * 0.5, Math.sin(a) * d));
      }
      r.setRenderTarget(this.sub); r.clear(); r.render(shot.scene, camera);
      if (key && rest) key.position.copy(rest);
      m.add.uniforms.t!.value = this.sub.texture; m.add.uniforms.w!.value = 1 / samples;
      this.run(m.add, this.sum);
    }

    // Glow
    m.bright.uniforms.t!.value = this.sum.texture; m.bright.uniforms.px!.value.set(1 / W, 1 / H);
    this.run(m.bright, this.down[0]!);
    for (let i = 1; i < LEVELS; i++) {
      const from = this.down[i - 1]!;
      m.half.uniforms.t!.value = from.texture; m.half.uniforms.px!.value.set(1 / from.width, 1 / from.height);
      this.run(m.half, this.down[i]!);
    }
    let last = this.down[LEVELS - 1]!;
    for (let i = LEVELS - 2; i >= 0; i--) {
      m.grow.uniforms.t!.value = last.texture; m.grow.uniforms.b!.value = this.down[i]!.texture; m.grow.uniforms.px!.value.set(1 / last.width, 1 / last.height);
      this.run(m.grow, this.up[i]!); last = this.up[i]!;
    }
    // Light shafts
    if (look.rays) {
      camera.clearViewOffset(); this.aim(look.position, look.target, look.up);
      const s = look.rays.from.clone().project(camera);
      m.shaft.uniforms.t!.value = this.sum.texture; m.shaft.uniforms.sun!.value.set(s.x / 2 + 0.5, s.y / 2 + 0.5);
      this.run(m.shaft, this.shafts);
    }
    const g = m.grade.uniforms;
    g.t!.value = this.sum.texture; g.b!.value = last.texture; g.r!.value = this.shafts.texture;
    g.rays!.value = look.rays?.strength ?? 0; g.exposure!.value = look.exposure ?? 1; g.bloom!.value = look.bloom ?? 0.12;
    g.vig!.value = look.vignette ?? 0.25; g.burst!.value = look.burst ?? 0; g.dark!.value = look.dark ?? 0; g.seed!.value = (f % 97) * 0.37;
    this.run(m.grade, null);
  }
}
