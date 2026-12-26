import '@fontsource-variable/jetbrains-mono';
import './styles/fonts.css';
import './styles/app.css';
import { hydrateRoot } from 'react-dom/client';
import type { Lang } from './content';
import type { IslandName } from './islands';
import { load } from './islands/load';
import { choose, getChoice, type Choice } from './lib/choice';
import { initTheme } from './theme';
import { initStory } from './story';
import { initSections } from './sections/motion';
import { initOrbs } from './sections/orb';
import { initField } from './footer/field';
import { initBrush } from './brush';
import { initPalettes, followBlocks } from './palettes';
import type { Stage } from './scene/scene';

const root = document.documentElement;
root.classList.add('js');
const lang: Lang = root.lang === 'ar' ? 'ar' : 'en', rtl = root.dir === 'rtl';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let stage: Stage | null = null, story: ReturnType<typeof initStory> | null = null, edges: (() => void) | null = null;

async function boot() {
  initPalettes();
  // The palettes have a side for each theme, so a new theme repaints them too.
  initTheme((t) => { stage?.applyTheme(t); story?.repaint(); edges?.(); });
  // The live parts, over the HTML they were rendered to at build time (src/Page.tsx).
  const awake = new Set<HTMLElement>();
  const wake = async (el: HTMLElement) => {
    if (awake.has(el)) return;
    awake.add(el);
    const name = el.dataset.island as IslandName, Part = await load[name]();
    hydrateRoot(el, <Part lang={lang} />, { identifierPrefix: name });
  };
  const near = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { near.unobserve(e.target); wake(e.target as HTMLElement); } }), { rootMargin: '1500px 0px' });
  document.querySelectorAll<HTMLElement>('.sec [data-island]').forEach((el) => near.observe(el));
  const told = Promise.all([...document.querySelectorAll<HTMLElement>('.story [data-island]')].map(wake)); // before the story moves them
  initBrush();
  initSections({ reduced });
  initOrbs({ reduced });
  initField({ reduced });
  const canvas = document.querySelector<HTMLCanvasElement>('.gl')!;
  // CPU rasterizers can accept WebGL but block scrolling for hundreds of ms per frame.
  // Decide before downloading Three or decoding the CAD meshes.
  const query = new URLSearchParams(location.search);
  const profileGL = query.has('debug') && query.has('webgl');
  try {
    const gl = canvas.getContext('webgl2', { alpha: true, depth: false, antialias: false, failIfMajorPerformanceCaveat: !profileGL });
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    const software = gl && info && /swiftshader|llvmpipe|softpipe|software rasterizer|microsoft basic render/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL));
    if (gl && (profileGL || !software)) {
      // Platform-specific chunk: non-accelerated browsers only need the baked poses.
      const { createStage } = await import('./scene/scene');
      stage = createStage(canvas, { reducedMotion: reduced, theme: root.dataset.theme, rtl });
    }
  } catch (err) {
    console.warn('3D stage unavailable', err);
  }
  if (!stage) canvas.remove();
  await told.catch((err) => console.warn('a live part did not load', err)); // its HTML still reads
  story = initStory(stage, { reduced, rtl });
  if (stage) {
    const made = stage;
    const observer = new IntersectionObserver(([e]) => (e.isIntersecting ? stage?.start() : stage?.stop()));
    observer.observe(document.querySelector('.story')!);
    const release = () => {
      if (!stage) return;
      observer.disconnect();
      stage.stop();
      stage = null;
      story!.useFrames();
    };
    made.ready.catch(release);
    canvas.addEventListener('webglcontextlost', release, { once: true });
    made.onSlow(release);
  }
  edges = followBlocks();
  keepPlace();
  switchInPlace();
  // The page is up: load the parts further down too, so none of them is still asleep when a finger gets there.
  const rest = () => document.querySelectorAll<HTMLElement>('.sec [data-island]').forEach(wake);
  if ('requestIdleCallback' in window) requestIdleCallback(rest, { timeout: 3000 }); else setTimeout(rest, 1500);
  document.fonts?.ready.then(() => story?.rebuild());
}

// The language switch opens the other page at the same place: how far down this one, as a fraction, is handed over.
function switchInPlace() {
  const far = () => document.documentElement.scrollHeight - innerHeight;
  document.querySelector('.lang')?.addEventListener('click', () => {
    const { offer, estimate } = getChoice();
    try { sessionStorage.setItem('place', JSON.stringify({ progress: scrollY / far(), offer, estimate })); } catch { /* it opens at the top instead */ }
  });
  try {
    const saved = sessionStorage.getItem('place');
    if (!saved) return;
    sessionStorage.removeItem('place');
    const { progress, offer, estimate }: Pick<Choice, 'offer' | 'estimate'> & { progress: number } = JSON.parse(saved);
    choose({ offer, estimate });
    scrollTo({ top: progress * far(), behavior: 'instant' });
  } catch { /* storage blocked */ }
}

// A resize or a rotation keeps the reader on the same beat. The story's track is sized in svh and the scroll
// position is in px, so the place is noted as a fraction of the track and scrolled back to after the rebuild.
// A phone's address bar changes innerHeight but not svh, so only a change in the track's height counts.
function keepPlace() {
  const el = document.querySelector<HTMLElement>('.story')!, track = el.querySelector<HTMLElement>('.track')!;
  let frac: number | null = null, h = 0, held = false, t = 0;
  const note = () => {
    if (held) return;
    h = track.offsetHeight;
    const y = scrollY - el.offsetTop;
    frac = y >= 0 && y < h ? y / h : null; // below the story, the browser keeps the place itself
  };
  addEventListener('scroll', note, { passive: true });
  note();
  // An explicit jump during rotation takes precedence over the old reading position.
  document.addEventListener('click', (event) => {
    if (held && (event.target as Element).closest('a[href^="#"]')) held = false;
  });
  addEventListener('resize', () => {
    if (frac !== null && track.offsetHeight !== h) held = true;
    clearTimeout(t);
    t = window.setTimeout(() => {
      stage?.resize();
      story?.rebuild();
      if (!held) return;
      held = false;
      scrollTo({ top: el.offsetTop + frac! * track.offsetHeight, behavior: 'instant' });
    }, 160);
  });
}

boot();
