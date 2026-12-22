// The live avatar's card is an orb, as on the avatar's own stage: thinking-orbs (MIT, Jakub Antalik), the
// library its client draws with. Here it acts out a turn of the conversation: it listens, calls a tool
// (the avatar shows a search while one runs), then speaks, with the client's 420 ms crossfade between states.
// The engine is drawn at the canvas's real size, from the 64 px tuning with more dots, as the client does.
import { isStill, onStill } from '../lib/still';
import { MODE_FRAMES, paintFrame, resolvePreset } from 'thinking-orbs/engine';
import type { OrbState } from 'thinking-orbs';

type Preset = ReturnType<typeof resolvePreset>;
type Opts = Record<string, number | undefined>;
type Orb = { el: HTMLCanvasElement; ctx: CanvasRenderingContext2D; seen: boolean; w: number; h: number; tint: { r: number; g: number; b: number } | null };

const TURN: [OrbState, number][] = [['listening', 3200], ['searching', 2200], ['composing', 3600]];
const CYCLE = TURN.reduce((s, [, ms]) => s + ms, 0);
const FADE = 420, DENSITY = 2.4, FILL = 0.84;
const easeOut = (p: number) => 1 - (1 - p) ** 3;

// shortcut: thinking-orbs exports scaleCounts only from its React entry, so this is its count part; re-check
// these keys if the package is upgraded.
const PAIRS = [['latRings', 'lonDensity'], ['rings', 'lonDensity'], ['lanes', 'segs']];
const KEYS = ['orbitN', 'ghostN', 'nodeN', 'strandN', 'signals'];
function denser(opts: Opts, s: number): Opts {
  const out: Opts = { ...opts }, done = new Set<string>(), rt = Math.sqrt(s);
  for (const [a, b] of PAIRS) {
    if (out[a] == null || out[b] == null || done.has(a) || done.has(b)) continue;
    out[a] = Math.max(2, Math.round(out[a] * rt)); out[b] = Math.max(2, Math.round(out[b] * rt));
    done.add(a); done.add(b);
  }
  for (const k of KEYS) if (out[k] && !done.has(k)) out[k] = Math.max(1, Math.round(out[k] * s));
  if (out.iconD != null) out.iconD = Math.max(0.02, out.iconD * s);
  return out;
}
const presets = Object.fromEntries(TURN.map(([st]) => {
  const p = resolvePreset(st, 64);
  return [st, { ...p, opts: denser(p.opts as Opts, DENSITY) as Preset['opts'] }];
}));

// Which state is up at time t, and how far the fade into it has come.
function at(t: number): { st: OrbState; prev?: OrbState; p: number };
function at(t: number): { st: OrbState; prev?: OrbState; p: number } | undefined {
  let x = t % CYCLE;
  for (let i = 0; i < TURN.length; i++) {
    const [st, ms] = TURN[i];
    if (x < ms) return { st, prev: TURN[(i + TURN.length - 1) % TURN.length][0], p: Math.min(1, x / FADE) };
    x -= ms;
  }
}

export function initOrbs({ reduced }: { reduced: boolean }) {
  const canvases = [...document.querySelectorAll<HTMLCanvasElement>('canvas.orb')];
  if (!canvases.length) return;
  const root = document.documentElement;
  const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  // The dots take the card's colour (its token colour, or the palette's ink in a palette block); far dots fade towards
  // the ground, which is dark in the dark theme and light in the light one, palettes included.
  const ink = (el: Element) => {
    probe.clearRect(0, 0, 1, 1);
    probe.fillStyle = getComputedStyle(el).color;
    probe.fillRect(0, 0, 1, 1);
    const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
    return { r, g, b };
  };
  const orbs: Orb[] = canvases.map((el) => ({ el, ctx: el.getContext('2d')!, seen: false, w: 0, h: 0, tint: null }));
  const dark = () => root.dataset.theme !== 'light';

  const draw = (o: Orb, t: number) => {
    const { el, ctx, w, h } = o;
    if (!w || !h || (el.closest('.pj-card') && !el.closest('.pj-card.on'))) return;
    o.tint ??= ink(el);
    const dpr = Math.min(2, devicePixelRatio || 1), size = Math.min(w, h) * FILL, d = dark();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.translate((w - size) / 2, (h - size) / 2);
    const { st, prev, p } = reduced ? { st: 'composing' as OrbState, p: 1 } as ReturnType<typeof at> : at(t);
    const paint = (state: OrbState, alpha: number) => {
      const { mode, speed, opts } = presets[state];
      ctx.globalAlpha = alpha;
      paintFrame(ctx, MODE_FRAMES[mode](size, (reduced ? 0.6 : t / 1000) * speed, opts), d, o.tint!);
    };
    if (p < 1) paint(prev!, 1 - easeOut(p));
    paint(st, easeOut(p));
    ctx.globalAlpha = 1;
  };

  // Held (src/lib/still.ts): it stays on the frame it had.
  let raf = 0, held = 0, lost = 0;
  if (isStill()) held = performance.now();
  const loop = (now: number) => {
    raf = 0;
    for (const o of orbs) if (o.seen) draw(o, (held || now) - lost);
    if (!reduced && !held && orbs.some((o) => o.seen) && document.visibilityState !== 'hidden') raf = requestAnimationFrame(loop);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

  onStill((still) => { if (still) held = performance.now(); else { lost += performance.now() - held; held = 0; } kick(); });

  const ro = new ResizeObserver((es) => es.forEach((e) => {
    const o = orbs.find((x) => x.el === e.target)!, dpr = Math.min(2, devicePixelRatio || 1);
    o.w = e.contentRect.width; o.h = e.contentRect.height;
    o.el.width = Math.round(o.w * dpr); o.el.height = Math.round(o.h * dpr);
    kick();
  }));
  const io = new IntersectionObserver((es) => { es.forEach((e) => { orbs.find((x) => x.el === e.target)!.seen = e.isIntersecting; }); kick(); });
  for (const o of orbs) { ro.observe(o.el); io.observe(o.el); }
  // A new theme changes the ink (each palette has a side for each theme); the card switching on needs a still frame under reduced motion.
  new MutationObserver(() => { orbs.forEach((o) => { o.tint = null; }); kick(); })
    .observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  new MutationObserver(kick).observe(document.querySelector('.pj-stage') ?? root, { attributes: true, subtree: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', kick);
}
