// One canvas behind both renderers. Only wet ink needs a frame; CSS paints the resting dots.
const CW = 10, CH = 18;
const GLYPHS = ['.', ':', '-', '\\', '|', '/', '+', '#'];
const brush = { cols: 1, rows: 1, v: new Float32Array(1), dir: new Uint8Array(1) };

const FADE = 900; // ms for a stroke to fall to a third of its ink
// A fixed grain per cell, so a stroke's edges fray the way a dry brush's bristles do.
const grain = (i: number) => (Math.imul(i + 1, 2654435761) >>> 0) / 4294967296;
const smooth = (t: number) => t * t * (3 - 2 * t);

// Keep ink off the copy, not the full-width carousel track or invisible intro layers.
const quiet = () => {
  const boxes = [];
  for (const el of document.querySelectorAll(`
    .live :is(.open-title, .open-support > *), .offer-panel.live[data-ready] :is(.offer-controls, .offer-slide[aria-hidden="false"] > *, .open-call),
    .work-panel.live :is(h2, .logo, h3, p), .time-panel.live[data-ready] :is(.cost-result, .cost-context, .cost-crew, .cost-inputs, .cost-example, .open-call, .cost-change),
    .live:not([data-ready]) :is(.offer-intro, .cost-intro) span, .process-panel.live > *, .process-intro[data-active] p
  `)) {
    const b = el.getBoundingClientRect();
    if (b.right < 0 || b.left > innerWidth) continue;
    boxes.push({ left: b.left - 5, right: b.right + 5, top: b.top - 3, bottom: b.bottom + 3 });
  }
  return boxes;
};

function drawField(ctx: CanvasRenderingContext2D, fall = 1) {
  const { cols, rows, v, dir } = brush;
  ctx.clearRect(0, 0, cols * CW, rows * CH);
  let live = false;
  for (let i = 0; i < v.length; i++) {
    if (!v[i]) continue;
    v[i] *= fall;
    if (v[i] < 0.02) { v[i] = 0; continue; }
    live = true;
    const k = Math.min(4, Math.floor(v[i] * 5));
    const g = k === 2 ? 2 + dir[i] : k > 2 ? k + 3 : k;
    ctx.globalAlpha = 0.05 + 0.85 * v[i];
    ctx.fillText(GLYPHS[g], (i % cols + 0.5) * CW, (Math.floor(i / cols) + 0.5) * CH);
  }
  return live;
}

export function initBrush() {
  const stage = document.querySelector<HTMLElement>('.stage')!;
  const ctx = stage.querySelector<HTMLCanvasElement>('.ascii')!.getContext('2d')!;
  let last: [number, number, number] | null = null, raf = 0, prev = 0;
  let active = true;
  new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting;
    if (!active && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
      brush.v.fill(0);
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    }
  }).observe(stage);

  function syncInk() {
    ctx.fillStyle = getComputedStyle(ctx.canvas).color;
    if (raf) drawField(ctx);
  }
  function resize() {
    // A mobile address bar can resize the viewport on every swipe. Keep the ink on the stable stage.
    const cols = Math.ceil(stage.clientWidth / CW) + 1, rows = Math.ceil(stage.clientHeight / CH) + 1;
    if (cols === brush.cols && rows === brush.rows) return;
    brush.cols = cols; brush.rows = rows;
    brush.v = new Float32Array(cols * rows); brush.dir = new Uint8Array(brush.v.length);
    ctx.canvas.width = cols * CW;
    ctx.canvas.height = rows * CH;
    ctx.canvas.style.backgroundSize = `${CW}px ${CH}px`;
    ctx.font = '500 14px "JetBrains Mono Variable", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    syncInk();
  }
  const redraw = new MutationObserver(syncInk);
  redraw.observe(stage.parentElement!, { attributes: true, attributeFilter: ['data-pal'] });
  redraw.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  // On a reverse scroll the opening can land on still-wet ink from the model view.
  const opening = stage.querySelector('.open-panel')!;
  new MutationObserver(() => {
    if (!raf || !opening.classList.contains('live')) return;
    for (const box of quiet()) {
      const left = Math.max(0, Math.floor(box.left / CW)), right = Math.min(brush.cols, Math.ceil(box.right / CW));
      for (let row = Math.max(0, Math.floor(box.top / CH)); row < Math.min(brush.rows, Math.ceil(box.bottom / CH)); row++) {
        brush.v.fill(0, row * brush.cols + left, row * brush.cols + right);
      }
    }
  }).observe(opening, { attributes: true, attributeFilter: ['class'] });

  // A stroke from the last point to this one, laid down every few pixels so a fast one leaves no gaps. Like a
  // brush, a slow stroke is broad and full and a fast one thin and lighter. Every cell it inks takes its
  // direction, which picks the hatching it is drawn with.
  function stroke(x0: number, y0: number, x: number, y: number, dt: number) {
    const dx = x - x0, dy = y - y0, len = Math.hypot(dx, dy);
    if (!active || len < 1) return;
    const fast = Math.min(1, len / Math.max(8, dt) / 2.5), R = 150 - 80 * fast, load = 1 - 0.3 * fast;
    const d = Math.round((((Math.atan2(dy, dx) % Math.PI) + Math.PI) % Math.PI) / (Math.PI / 4)) % 4;
    const steps = Math.ceil(len / (R * 0.3)), words = quiet();
    for (let k = 1; k <= steps; k++) {
      const px = x0 + (dx * k) / steps, py = y0 + (dy * k) / steps;
      for (let r = Math.max(0, Math.floor((py - R) / CH)); r <= Math.min(brush.rows - 1, Math.floor((py + R) / CH)); r++)
        for (let c = Math.max(0, Math.floor((px - R) / CW)); c <= Math.min(brush.cols - 1, Math.floor((px + R) / CW)); c++) {
          const dist = Math.hypot((c + 0.5) * CW - px, (r + 0.5) * CH - py);
          if (dist >= R || words.some((w) => (c + 1) * CW > w.left && c * CW < w.right && (r + 1) * CH > w.top && r * CH < w.bottom)) continue;
          const i = r * brush.cols + c, ink = load * smooth(1 - dist / R) * (0.7 + 0.3 * grain(i));
          if (ink > brush.v[i]) { brush.v[i] = ink; brush.dir[i] = d; }
        }
    }
    if (!raf) { prev = performance.now(); raf = requestAnimationFrame(frame); }
  }
  // The ink shows the instant it lands, then fades; the loop stops once everything is back at rest.
  function frame(now: number) {
    const fall = Math.exp(-(now - prev) / FADE);
    prev = now;
    raf = drawField(ctx, fall) ? requestAnimationFrame(frame) : 0;
  }

  function move(x: number, y: number, t: number) {
    if (last) stroke(last[0], last[1], x, y, t - last[2]);
    last = [x, y, t];
  }
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'touch') move(e.clientX, e.clientY, e.timeStamp);
  }, { passive: true });
  // Browsers cancel pointer events as soon as a touch starts scrolling. Track the finger directly.
  let touching = false;
  addEventListener('touchstart', (e) => {
    touching = true;
    last = [e.touches[0].clientX, e.touches[0].clientY, e.timeStamp];
  }, { passive: true });
  addEventListener('touchmove', (e) => {
    const p = e.touches[0];
    if (p) move(p.clientX, p.clientY, e.timeStamp);
  }, { passive: true });
  for (const ev of ['touchend', 'touchcancel', 'blur']) addEventListener(ev, () => { last = null; touching = false; }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { if (!touching) last = null; });

  // Wheel, trackpad and momentum scrolling leave a trail along the clear side of the stage.
  // Wrap beyond the viewport so a new stroke never connects across the screen.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let scroll = scrollY, time = performance.now();
    addEventListener('scroll', (e) => {
      const dy = scrollY - scroll, dt = e.timeStamp - time;
      scroll = scrollY; time = e.timeStamp;
      if (!active || touching || !dy || Math.abs(dy) > innerHeight) return;
      const x = innerWidth * (document.dir === 'rtl' ? 0.18 : 0.82);
      const y = innerHeight + 150 - (scroll + innerHeight * 0.18 + 150) % (innerHeight + 300);
      stroke(x, y + dy, x, y, dt);
    }, { passive: true });
  }
  new ResizeObserver(resize).observe(stage);
  resize();
}
