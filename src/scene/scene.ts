// The robot and its processor share a single coordinate system in millimetres.
// Drawn as line art: a flat colour pass, a normal/depth pass, and an edge shader that inks the creases.
import * as THREE from 'three';
import { buildProcessor } from './models';
import { dieTexture, dotsTexture, type DieColours } from './textures';
import { buildRobot } from './robot';

// Phones, and phones on their side: the same test as the stylesheets' stacked layout.
const PHONE_Q = '(max-width: 900px), (max-width: 1000px) and (max-height: 500px)';

// hues: the tokenizer's five colours (c0..c4) as lines and light, as in base.css; fills: the same, soft, for
// tinted surfaces (the tokenizer's translucent tints, as in base.css, at 0.75 of their strength over the page).
type Look = {
  bg: string; ink: string; inkMix: number; fx: 'add' | 'mul'; warm: [number, number]; vignette: number;
  hues: string[]; fills: string[]; tones: string[]; die: Omit<DieColours, 'tc'>; dots: string;
};
const PALETTES: Record<string, Look> = {
  dark: {
    bg: '#0c0c0b', ink: '#d6d3c8', inkMix: 0.8, fx: 'add', warm: [0.008, 0.02], vignette: 0.62,
    hues: ['#8965fe', '#51e26d', '#faaa07', '#fb2438', '#04b6ee'],
    fills: ['#281c48', '#2e5b35', '#63481b', '#612021', '#164b5f'],
    tones: ['#0c0c0b', '#121211', '#181816', '#1f1e1b'],
    die: { base: '#0e0e0d', gpc: '#121211', sm: '#0e0e0d', rf: '#191816', l2: '#141412', phy: '#191816', xbar: '#1f1e1b', line: '#77736a' },
    dots: '#3c3a34',
  },
  light: {
    bg: '#f1efea', ink: '#1d1b17', inkMix: 0.9, fx: 'mul', warm: [0.08, 0.18], vignette: 0.2,
    hues: ['#7021f3', '#00750b', '#965400', '#c90b26', '#006a9c'],
    fills: ['#c9bae5', '#bee9c0', '#f2d6a6', '#f0aeac', '#a5d9ea'],
    tones: ['#f1efea', '#e8e6e1', '#dedcd6', '#d2d0c9'],
    die: { base: '#f1efea', gpc: '#e8e6e1', sm: '#f1efea', rf: '#dedcd6', l2: '#e8e6e1', phy: '#dedcd6', xbar: '#d2d0c9', line: '#1d1b17' },
    dots: '#1d1b17',
  },
};
// Each key sets the camera target, direction, distance and framing on desktop and phones.
type V3 = [number, number, number];
type V2 = [number, number];
type Param = (typeof PARAMS)[number];
type Params = Partial<Record<Param, number>>;
type Key = {
  t: V3; dir: V3; d: number; f: V2; pf?: V2; pz?: number; lf?: V2; lz?: number; tall?: number;
  p: Params; pB?: Params; win?: Partial<Record<Param | 'cam', [number, number, EaseName?]>>;
};
type EaseName = 'lin' | 'in' | 'out' | 'inOut';
const rotY = (v: V3, a: number): V3 => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
const hold = (name: string, k: Key, orbit = 0.12): Record<string, Key> => ({ [`${name}A`]: k, [`${name}B`]: { ...k, dir: rotY(k.dir, orbit), p: { ...k.p, ...k.pB } } });
const ROB = { power: 1 };
const field: Key = { t: [0, 1, 0], dir: [0.5, 0.62, 0.6], d: 160, f: [0.5, 0.5], pf: [0.5, 0.5], p: { dim: 1.25 } };
const KEYS: Record<string, Key> = {
  open: field, offer: field, time: field,
  // Begin on a closed wrist. Pull the joints apart before backing out to the exploded arm.
  wristA: { t: [215, -530, 105], dir: [0.55, 0.28, 1], d: 640, f: [0.5, 0.54], pf: [0.5, 0.54], pz: 1.28,
    p: { ...ROB, robIn: 1, chipUp: 1, detail: 1, arm: 1 }, win: { cam: [0, 0.72], dim: [0.68, 1], robIn: [0, 0.65], arm: [0, 0.65], detail: [0, 0.65] } },
  wristB: { t: [215, -530, 105], dir: [1, 0.36, 0.8], d: 1340, f: [0.5, 0.54], pf: [0.5, 0.54], pz: 1.35,
    p: { ...ROB, robIn: 1, chipUp: 1, detail: 1, arm: 0 }, win: { arm: [0.08, 0.9, 'lin'], cam: [0, 0.8, 'lin'] } },
  // Pull back to the arms, torso and legs. The processor slots into the head before the body lights up.
  ...hold('arm', { t: [330, -440, 70], dir: [0.9, 0.14, 0.42], d: 1900, f: [0.84, 0.52], pf: [0.5, 0.42], pz: 2.4, tall: 1, lf: [0.76, 0.56], lz: 1, p: { ...ROB, robIn: 1, chipUp: 1, arm: 0 }, pB: { arm: 1 },
    win: { robIn: [0.45, 1, 'out'], chipUp: [0, 0.7], detail: [0, 0.92], dim: [0.68, 1] } }, 0.1),
  ...hold('torso', { t: [0, -380, 0], dir: [0.56, 0.2, 0.8], d: 1500, f: [0.8, 0.5], pf: [0.5, 0.42], pz: 2, lf: [0.76, 0.56], lz: 1, p: { ...ROB, robIn: 1, chipUp: 1, arm: 1, torso: 0 }, pB: { torso: 1 } }),
  ...hold('legs', { t: [0, -650, 0], dir: [0.42, 0.14, 0.9], d: 2800, f: [0.8, 0.5], pf: [0.5, 0.43], pz: 1.5, lf: [0.76, 0.56], lz: 1, tall: 1.35, p: { ...ROB, robIn: 1, chipUp: 1, arm: 1, torso: 1, legs: 0 }, pB: { legs: 1 } }),
  ...hold('brain', { t: [0, 85, -40], dir: [0.4, 0.42, 0.82], d: 700, f: [0.8, 0.5], pf: [0.5, 0.42], pz: 2.1, lf: [0.76, 0.56], lz: 1, p: { ...ROB, robIn: 1, chipUp: 1, arm: 1, torso: 1, legs: 1, head: 0 }, pB: { head: 1 } }, 0.1),
  // The light-up fires most of the way out, with the whole body coming into view.
  ...hold('body', { t: [0, -575, 0], dir: [0.3, 0.1, 0.95], d: 2650, f: [0.8, 0.54], pf: [0.5, 0.42], pz: 1.45, lf: [0.76, 0.56], lz: 1, tall: 1.35, p: { ...ROB, robIn: 1, chipUp: 1, arm: 1, torso: 1, legs: 1, head: 1, glow: 1 }, win: { glow: [0.75, 0.8] } }, 0.16),
};
// Fade in place after assembly. Returning to the opening camera would zoom back through the robot.
KEYS.work = { ...KEYS.bodyB, p: { ...KEYS.bodyB.p, dim: 1.25 }, win: { dim: [0, 1, 'lin'] } };
const PARAMS = ['power', 'dim', 'robIn', 'arm', 'torso', 'legs', 'head', 'chipUp', 'glow', 'detail'] as const;
const EASE: Record<EaseName, (t: number) => number> = { lin: (t) => t, in: (t) => t * t * t, out: (t) => 1 - Math.pow(1 - t, 3), inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) };

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
const FRAG = `
uniform sampler2D tColor; uniform sampler2D tNormal; uniform sampler2D tDepth;
uniform vec2 texel; uniform vec3 ink; uniform vec3 hue[5]; uniform vec3 bg; uniform float inkMix;
uniform float cNear; uniform float cFar; uniform float fogNear; uniform float fogFar; uniform float vignette; uniform vec2 warm; uniform float hueRef[5]; uniform vec3 hueDir[5];
uniform vec3 duoBg; uniform vec3 duoInk; uniform float dim;
varying vec2 vUv;
float lin(float d){ return cNear + d * (cFar - cNear); }
void main(){
  vec4 c = texture2D(tColor, vUv);
  vec3 n0 = texture2D(tNormal, vUv).xyz * 2. - 1.;
  float d0 = lin(texture2D(tDepth, vUv).x);
  float e = 0., dn = d0;
  vec2 o[4]; o[0] = vec2(texel.x, 0.); o[1] = vec2(-texel.x, 0.); o[2] = vec2(0., texel.y); o[3] = vec2(0., -texel.y);
  for (int i = 0; i < 4; i++) {
    vec3 n = texture2D(tNormal, vUv + o[i]).xyz * 2. - 1.;
    float d = lin(texture2D(tDepth, vUv + o[i]).x);
    dn = min(dn, d);
    e = max(e, 1. - smoothstep(0.82, 0.94, dot(n0, n)));
    e = max(e, smoothstep(0.006, 0.02, abs(d - d0) / max(min(d, d0), 1e-6)));
  }
  // Leave the independent ASCII layer visible through empty pixels.
  if (dn > cFar * 0.98) { gl_FragColor = vec4(0.); return; }
  // Fills tinted in a token hue (their colour, minus grey, points that hue's way) get lines in the hue they
  // point closest to; everything else is inked in the ink colour.
  vec3 chroma = c.rgb - vec3(dot(c.rgb, vec3(0.2126, 0.7152, 0.0722)));
  float best = -1.; vec3 line = ink;
  for (int i = 0; i < 5; i++) { float s = dot(chroma, hueDir[i]) - hueRef[i]; if (s > best) { best = s; line = hue[i]; } }
  vec3 col = mix(c.rgb, mix(ink, line, smoothstep(warm.x, warm.y, best)), e * inkMix);
  col = mix(col, bg, smoothstep(fogNear, fogFar, dn) * 0.92);
  vec2 q = (vUv - 0.5) * vec2(1.0, 0.86);
  col = mix(col, bg, smoothstep(0.34, 0.92, length(q)) * vignette);
  // Palette endpoints are already sRGB. Write premultiplied pixels to the transparent canvas.
  float ls = smoothstep(0.06, 0.8, pow(max(dot(col, vec3(0.2126, 0.7152, 0.0722)), 0.), 1. / 2.2));
  gl_FragColor = vec4(mix(duoBg, duoInk, ls), 1.) * (1. - dim);
}`;

export type Stage = ReturnType<typeof createStage>;
export function createStage(canvas: HTMLCanvasElement, { reducedMotion = false, theme = 'dark', rtl = false } = {}) {
  // Only the edge quad draws to the screen, so it needs no depth buffer.
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, depth: false });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.debug.checkShaderErrors = import.meta.env.DEV; // the check waits on the GPU for every new shader
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 1000);
  const processor = buildProcessor();
  const R = buildRobot();
  scene.add(processor.group, R.group);

  // Off-screen targets for the edge pass.
  // sRGB storage: in 8-bit linear, near-black fills round unevenly per channel and turn olive.
  const colorRT = new THREE.WebGLRenderTarget(1, 1);
  colorRT.texture.colorSpace = THREE.SRGBColorSpace;
  const normalRT = new THREE.WebGLRenderTarget(1, 1);
  normalRT.depthTexture = new THREE.DepthTexture(1, 1);
  const normalMat = new THREE.MeshNormalMaterial();
  const U = {
    tColor: { value: colorRT.texture }, tNormal: { value: normalRT.texture }, tDepth: { value: normalRT.depthTexture }, texel: { value: new THREE.Vector2() },
    ink: { value: new THREE.Color() }, hue: { value: [0, 1, 2, 3, 4].map(() => new THREE.Color()) }, bg: { value: new THREE.Color() }, inkMix: { value: 0.85 },
    cNear: { value: 0.1 }, cFar: { value: 100 }, fogNear: { value: 1 }, fogFar: { value: 2 }, vignette: { value: 0.5 }, warm: { value: new THREE.Vector2() }, hueRef: { value: [0, 0, 0, 0, 0] },
    hueDir: { value: [0, 1, 2, 3, 4].map(() => new THREE.Vector3(1, 0, 0)) },
    duoBg: { value: new THREE.Vector3() }, duoInk: { value: new THREE.Vector3() },
    dim: { value: 0 },
  };
  const quadMat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: U, depthTest: false, depthWrite: false });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), quadMat);
  quad.frustumCulled = false;
  const quadScene = new THREE.Scene();
  quadScene.add(quad);
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  let P = PALETTES[theme] ?? PALETTES.dark;
  const textures: THREE.Texture[] = [];
  // The token hues as lines and light (hueCol) and as soft fills (fillCol), for the current theme.
  const hueCol = U.hue.value, fillCol = [0, 1, 2, 3, 4].map(() => new THREE.Color());

  function applyTheme(name: string) {
    P = PALETTES[name] ?? PALETTES.dark;
    textures.splice(0).forEach((t) => t.dispose());
    scene.background = new THREE.Color(P.bg);
    U.ink.value.set(P.ink); U.bg.value.set(P.bg);
    U.inkMix.value = P.inkMix; U.vignette.value = P.vignette; U.warm.value.set(...P.warm);
    // Each fill's hue, as a direction away from grey; the page's own tint is the zero point.
    const chromaOf = (c: THREE.Color) => { const l = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; return new THREE.Vector3(c.r - l, c.g - l, c.b - l); };
    P.hues.forEach((h, i) => {
      hueCol[i].set(h); fillCol[i].set(P.fills[i]);
      U.hueDir.value[i].copy(chromaOf(fillCol[i])).normalize();
      U.hueRef.value[i] = chromaOf(U.bg.value).dot(U.hueDir.value[i]);
    });
    R.setTheme(P, hueCol, fillCol);
    const { memory, overlay, dieMesh, interposer } = processor;
    memory.material.color.set(P.tones[1]);
    overlay.material.blending = P.fx === 'add' ? THREE.AdditiveBlending : THREE.MultiplyBlending;
    overlay.material.premultipliedAlpha = P.fx !== 'add';
    overlay.material.needsUpdate = true;
    const dt = dieTexture({ ...P.die, tc: P.fills });
    const it = dotsTexture(P.tones[0], P.dots, 60, 0.12);
    dieMesh.material[0].color.set(P.tones[2]);
    dieMesh.material[2].map = dt;
    interposer.material[2].map = it;
    textures.push(dt, it);
  }

  // --- layout ---
  let W = 1, H = 1, barBottom = 64, phone = false, land = false, bands: Record<string, number> = {}, quality = 1;
  let elapsed = 0, samples = 0;
  function resize() {
    const r = canvas.getBoundingClientRect();
    W = Math.max(1, Math.round(r.width)); H = Math.max(1, Math.round(r.height));
    phone = matchMedia(PHONE_Q).matches; // stacked layout: subject above, panel below
    land = phone && W > H;
    // Cap total fragments across the three passes, including on high-DPI and ultrawide displays.
    const dpr = Math.min(devicePixelRatio, 2, Math.sqrt(1_500_000 / (W * H))) * quality;
    const bw = Math.round(W * dpr), bh = Math.round(H * dpr);
    if (colorRT.width !== bw || colorRT.height !== bh || canvas.width !== bw || canvas.height !== bh) {
      renderer.setSize(bw, bh, false);
      colorRT.setSize(bw, bh);
      normalRT.setSize(bw, bh);
    }
    U.texel.value.set(Math.max(1, dpr * 0.8) / bw, Math.max(1, dpr * 0.8) / bh);
    const bar = document.querySelector('.bar')?.getBoundingClientRect();
    barBottom = bar ? bar.bottom : 64;
  }

  // --- the camera rig, from keyframes ---
  const tmpA = new THREE.Vector3(), tmpD = new THREE.Vector3();
  function keyWorld(id: string) {
    const k = KEYS[id];
    return { id, t: new THREE.Vector3(...k.t), dir: new THREE.Vector3(...k.dir).normalize(), d: k.d,
      f: k.f, pf: k.pf ?? [0.5, 0.42], pz: k.pz ?? 1.8, lf: k.lf, lz: k.lz, tall: k.tall ?? 0.5 };
  }
  let order = ['open', 'offer'];
  type WorldKey = ReturnType<typeof keyWorld>;
  let worldKeys = order.map(keyWorld);
  let held = false, amb = 0; // the pause button (src/lib/still.ts): `amb` is the clock of what moves by itself, and stops with it
  const S = { k: 0, mx: 0, my: 0, yaw: 0 };
  const params = Object.fromEntries(PARAMS.map((p) => [p, 0])) as Record<Param, number>;
  let camDist = 1, frame = [0.5, 0.5];
  const sm = (t: number) => t * t * (3 - 2 * t);

  function rig() {
    const n = worldKeys.length - 1;
    // Reduced motion steps to the next key halfway through that key's camera window (halfway, without one).
    const cut = (x: number) => { const j = Math.min(n - 1, Math.max(0, Math.floor(x))), w = KEYS[worldKeys[j + 1].id].win?.cam; return j + (x - j >= (w ? (w[0] + w[1]) / 2 : 0.5) ? 1 : 0); };
    const kk = reducedMotion ? cut(S.k) : Math.min(n, Math.max(0, S.k));
    const i = Math.min(n - 1, Math.floor(kk)), f0 = kk - i;
    const a = worldKeys[i], b = worldKeys[i + 1];
    const kA = KEYS[a.id], kB = KEYS[b.id];
    // A key can time parts of the move into it: win.name = [from, to, ease] within the segment.
    const win = (name: Param | 'cam', dflt: number) => { const w = kB.win?.[name]; return w ? EASE[w[2] ?? 'inOut'](Math.min(1, Math.max(0, (f0 - w[0]) / (w[1] - w[0])))) : dflt; };
    const f = win('cam', f0);
    for (const p of PARAMS) params[p] = (kA.p[p] ?? 0) + ((kB.p[p] ?? 0) - (kA.p[p] ?? 0)) * win(p, sm(f0));
    // Phone zooms were set for a 390 x 844 screen; wider portrait screens (tablets) need less pull-back,
    // and a phone on its side, with a third of the height to give the subject, needs a little more.
    const shape = phone ? (land ? 1.15 : Math.min(1, Math.max(0.5, 0.46 / (W / H)))) : 1;
    const topOf = (k: WorldKey) => bands[k.id === 'work' ? 'body' : k.id.replace(/[AB]$/, '')];
    const tight = (k: WorldKey) => (!land && topOf(k) > barBottom ? Math.max(1, k.tall * W / (topOf(k) - barBottom)) : 1);
    const zOf = (k: WorldKey) => (phone ? Math.max(1, land && k.lz ? k.lz : k.pz * shape * tight(k)) : 1);
    const zA = zOf(a), zB = zOf(b);
    const la = Math.log(a.d * zA), lb = Math.log(b.d * zB);
    camDist = Math.exp(la + (lb - la) * f);
    // Move the target in step with the linear distance, so a zoom keeps its subject in frame.
    const dA = a.d * zA, dB = b.d * zB;
    const g = Math.abs(dB - dA) > 1e-12 ? (camDist - dA) / (dB - dA) : f;
    tmpA.copy(a.t).lerp(b.t, Math.min(1, Math.max(0, g)));
    tmpD.copy(a.dir).lerp(b.dir, sm(f)).normalize();
    // A slow drift and the pointer give the stage some life.
    const drift = reducedMotion ? 0 : Math.sin(amb * 0.00011) * 0.06;
    tmpD.applyAxisAngle(THREE.Object3D.DEFAULT_UP, drift + S.mx * 0.1 + S.yaw);
    tmpD.y = Math.min(0.98, Math.max(0.15, tmpD.y - S.my * 0.05));
    tmpD.normalize();
    camera.position.copy(tmpA).addScaledVector(tmpD, camDist);
    camera.up.set(0, 1, 0);
    camera.lookAt(tmpA);
    // On a phone on its side the subject sits in the middle of the space between the bar and its card.
    const fy = (k: WorldKey) => (k.id !== 'offer' && topOf(k) > barBottom ? (barBottom + topOf(k)) / 2 / H : k.pf[1]);
    const side = ([x, y]: number[]) => (rtl ? [1 - x, y] : [x, y]); // in Arabic the words are on the right, so the subject is on the left
    const fOf = (k: WorldKey): number[] => (!phone ? side(k.f) : land && k.lf ? side(k.lf) : [side(k.pf)[0], fy(k)]);
    const fa = fOf(a), fb = fOf(b);
    frame = [fa[0] + (fb[0] - fa[0]) * sm(f), fa[1] + (fb[1] - fa[1]) * sm(f)];
  }

  function frameCamera() {
    // The view window slides opposite to where the target should land on screen.
    const ox = (0.5 - frame[0]) * W, oy = (0.5 - frame[1]) * H;
    const hh = camDist * Math.tan((34 * Math.PI) / 360);
    camera.left = -hh * (W / H); camera.right = hh * (W / H); camera.top = hh; camera.bottom = -hh;
    camera.near = camDist / 300; camera.far = camDist * 30;
    camera.setViewOffset(W, H, ox, oy, W, H);
    camera.updateProjectionMatrix();
    U.fogNear.value = camDist * 1.0; U.fogFar.value = camDist * 2.1;
  }

  // --- per-frame model state ---
  const { overlay, centers } = processor;
  const smE = new Float32Array(overlay.count);
  const col = new THREE.Color(), white = new THREE.Color(1, 1, 1);
  function animateModels(time: number, dt: number) {
    const p = params;
    const r = R.update(p, time, reducedMotion || !running);
    processor.group.visible = p.detail < 1;
    if (!processor.group.visible) return;
    processor.group.position.y = r.lift;
    overlay.visible = p.power > 0.001;
    if (overlay.visible) {
      for (let i = 0; i < smE.length; i++) {
        const [cx, cz] = centers[i];
        const wave = reducedMotion ? 0.5 : 0.5 + 0.5 * Math.sin(amb * 0.0016 - (cx + cz) * 0.22);
        smE[i] = Math.max(smE[i] * Math.pow(0.03, dt / 1000), wave * 0.14 * p.power);
        const v = smE[i] * p.power;
        if (P.fx === 'add') col.copy(hueCol[i % 5]).multiplyScalar(v * 0.48);
        else col.copy(white).lerp(fillCol[i % 5], Math.min(1, v * 1.1));
        overlay.setColorAt(i, col);
      }
      overlay.instanceColor!.needsUpdate = true;
    }
    if (r.boot) smE.fill(1);
  }

  // --- pointer parallax ---
  let pointer: { x: number; y: number } | null = null;
  function onPointer(e: PointerEvent) {
    const r = canvas.getBoundingClientRect();
    pointer = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  }

  // --- a drag turns the subject about the vertical; three seconds after letting go it eases back ---
  const turn: { drag: { x: number; id: number } | null; from: number; at: number } = { drag: null, from: 0, at: 0 };
  canvas.style.touchAction = 'pan-y'; // a finger still scrolls the page up and down; sideways, it turns
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button || params.dim >= 1.25) return;
    turn.drag = { x: e.clientX, id: e.pointerId };
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (turn.drag?.id !== e.pointerId) return;
    S.yaw -= (e.clientX - turn.drag.x) * 0.008; // the side facing you follows the pointer
    turn.drag.x = e.clientX;
  });
  const release = (e: PointerEvent) => {
    if (turn.drag?.id !== e.pointerId) return;
    turn.drag = null;
    S.yaw = Math.atan2(Math.sin(S.yaw), Math.cos(S.yaw)); // back the short way round
    turn.from = S.yaw; turn.at = performance.now() + 3000;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  function settleTurn(now: number) {
    if (turn.drag || !S.yaw || now < turn.at) return;
    const t = Math.min(1, (now - turn.at) / 1100);
    S.yaw = reducedMotion || t >= 1 ? 0 : turn.from * Math.pow(1 - t, 3); // ease-out cubic
  }

  // --- loop ---
  let running = false, raf = 0, last = 0;
  let onSlow: (() => void) | undefined;
  function requestFrame() {
    if (running && !raf) raf = requestAnimationFrame(render);
  }
  function render(now: number) {
    raf = 0;
    const dt = last ? Math.min(64, now - last) : 0;
    if (!held) amb += dt;
    if (pointer) { S.mx += ((pointer.x - 0.5) - S.mx) * 0.05; S.my += ((pointer.y - 0.5) - S.my) * 0.05; }
    settleTurn(now);
    rig();
    const hidden = params.dim >= 1.25;
    if (hidden !== (canvas.style.visibility === 'hidden')) canvas.style.visibility = hidden ? 'hidden' : '';
    if (hidden) {
      last = elapsed = samples = 0;
      return; // No model, no render passes or idle RAF. A new camera key wakes us.
    }
    // Adapt before the 24 fps floor. Measure real intervals (dt is capped for
    // animation), excluding startup, background throttling and inactive poses.
    if (last && running && !document.hidden) {
      elapsed += now - last;
      if (++samples >= 6) {
        const average = elapsed / samples;
        elapsed = samples = 0;
        if (quality > 0.61 && average > 1000 / 36) {
          quality = average > 1000 / 24 ? 0.6 : quality - 0.2;
          resize();
        } else if (quality <= 0.61 && average > 1000 / 28 && onSlow) {
          onSlow();
          return;
        }
      }
    }
    last = document.hidden ? 0 : now;
    frameCamera();
    animateModels(now, dt);
    canvas.style.cursor = turn.drag ? 'grabbing' : 'grab';
    U.dim.value = params.dim * 0.8;
    // Colour pass, then normals and depth, then the edge shader to the screen.
    const ov = overlay.visible;
    camera.layers.set(0);
    renderer.setRenderTarget(colorRT); renderer.render(scene, camera);
    overlay.visible = false;
    scene.overrideMaterial = normalMat;
    const bg = scene.background; scene.background = null;
    renderer.setClearColor(0x7f7fff, 1);
    renderer.setRenderTarget(normalRT); renderer.render(scene, camera);
    scene.background = bg; scene.overrideMaterial = null; overlay.visible = ov;
    U.cNear.value = camera.near; U.cFar.value = camera.far;
    renderer.setRenderTarget(null); renderer.render(quadScene, quadCam);
    requestFrame();
  }
  function start() { running = true; requestFrame(); }
  function stop() { running = false; cancelAnimationFrame(raf); raf = last = elapsed = samples = 0; }

  resize();
  applyTheme(theme);
  // Every shader up front (in parallel where the browser can), so no part stalls the scroll the first time
  // it shows. The scene's own materials, as the colour pass draws them, plus the normal pass's two kinds.
  const warm = new THREE.Group().add(new THREE.Mesh(quad.geometry, normalMat), new THREE.InstancedMesh(quad.geometry, normalMat, 1));
  scene.add(warm);
  renderer.setRenderTarget(colorRT);
  renderer.compileAsync(scene, camera);
  renderer.setRenderTarget(null);
  scene.remove(warm);
  const ready = R.load(`${import.meta.env.BASE_URL}robot.bin`);
  ready.catch((e) => console.warn('robot', e));
  if (new URLSearchParams(location.search).has('debug')) {
    Object.assign(window, { __scene: { get keys() { return order; }, scene, R, processor, S, params, smE, render: () => render(performance.now()) } });
  }
  canvas.addEventListener('pointermove', onPointer, { passive: true });
  canvas.addEventListener('pointerleave', () => { pointer = null; }, { passive: true });

  return {
    ready, keyNames: Object.keys(KEYS),
    onSlow(callback: () => void) { onSlow = callback; },
    seek(k: number) { if (k !== S.k) { S.k = k; requestFrame(); } },
    get keys() { return order; },
    setKeys(list: string[]) { order = list; worldKeys = order.map(keyWorld); },
    resize, applyTheme, start, stop,
    hold(on: boolean) { held = on; },
    // Palettes: the drawing in a template's dark and light colour ([dark, light], hex).
    setDuo(a: string[]) {
      const set = (v: THREE.Vector3, hex: string) => { const c = new THREE.Color(hex).getRGB({} as THREE.RGB, THREE.SRGBColorSpace); v.set(c.r, c.g, c.b); };
      set(U.duoBg.value, a[0]); set(U.duoInk.value, a[1]);
    },
    setBands(b: Record<string, number>) { bands = b; }, // a phone on its side frames a key from its card's top
    renderOnce() { render(performance.now()); },
    get params() { return params; },
  };
}

