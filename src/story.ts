// Scroll choreography. The story's scroll drives a single progress value (anime.js moves the words); everything on stage is a function of it: the camera keys, the panels that alternate
// sides, and the parts of them that come on one after another. Scrolling back plays it in reverse.
import { createTimeline, stagger, splitText, utils } from 'animejs';
import { palettes, type PaletteName } from './palettes';
import { choose } from './lib/choice';
import { initStill, isStill, onStill } from './lib/still';
import type { Stage } from './scene/scene';

type Beat = {
  kind: 'hold' | 'move'; len: number; key: string; single?: boolean; panel?: string; first?: boolean; final?: boolean; flow?: boolean; on?: string;
  steps?: number[]; h0: number; h1: number;
};
type Panel = {
  el: HTMLElement; tl: ReturnType<typeof createTimeline>; g: Beat; steps: { el: Element; at: number }[]; t: number; live: boolean; n?: number;
  in0: number; in1: number; out0: number; out1: number;
};

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const inOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

// The story in screens (svh). A 'move' carries the camera to the next beat while the subject crosses
// the screen; a 'hold' keeps it on one side while that beat's panel is up. A 'flow' move is not eased, so
// the chip builds itself in one continuous pull-out instead of stopping at every scale.
function schedule(): Beat[] {
  // The opening is on screen from the start, over the transistor; then the offer, its rows one by one.
  const s: Partial<Beat>[] = [{ kind: 'hold', key: 'open', len: 26, single: true, panel: '#open', first: true }];
  s.push({ kind: 'move', len: 40 }, { kind: 'hold', key: 'offer', len: 96, single: true, panel: '#offer', steps: [0, 12, 24, 40] });
  // From the logic gate the chip builds itself in one quick pull-out, without words, until the finished board,
  // where the results come up.
  s.push({ kind: 'move', len: 50 }, { kind: 'hold', key: 'logic', len: 6 });
  for (const [key, len] of [['core', 3], ['die', 3], ['package', 10]] as [string, number][]) s.push({ kind: 'move', len: 20, flow: true }, { kind: 'hold', key, len });
  s.push({ kind: 'move', len: 24, flow: true }, { kind: 'hold', key: 'board', len: 70, panel: '#work' });
  // The board drops away and the chip stands beside the calculator, one for each person stuck with the task.
  s.push({ kind: 'move', len: 60 }, { kind: 'hold', key: 'chip', len: 84, panel: '#time' });
  // The robot assembles around the chip (arms, torso, legs, then the chip into its head) and lights up on the last
  // stage, while the process beside it is told one step at a time. One panel stays up for all of it.
  s.push({ kind: 'move', len: 66 }, { kind: 'hold', key: 'arm', len: 36, panel: '#process', final: true });
  for (const [key, move, len] of [['torso', 20, 26], ['legs', 20, 26], ['brain', 26, 30], ['body', 30, 46]] as [string, number, number][]) s.push({ kind: 'move', len: move }, { kind: 'hold', key, len, on: '#process' });
  return s as Beat[];
}

export function initStory(stage: Stage | null, { reduced, rtl }: { reduced: boolean; rtl: boolean }) {
  const story = document.querySelector<HTMLElement>('.story')!;
  const track = story.querySelector<HTMLElement>('.track')!;
  const exact = reduced || new URLSearchParams(location.search).has('shot');
  const S = stage?.S ?? { k: 0 };
  initStill();
  stage?.hold(isStill());
  onStill((still) => stage?.hold(still));

  // --- the schedule: camera marks, panel windows ---
  const segs = schedule();
  const keys: string[] = [], marks: { u: number; k: number; move: boolean; flow?: boolean }[] = [], panels: Panel[] = [];
  let u = 0;
  segs.forEach((g, i) => {
    if (g.kind === 'hold') {
      const a = keys.push(g.single ? g.key : `${g.key}A`) - 1;
      const b = g.single ? a : keys.push(`${g.key}B`) - 1;
      marks.push({ u, k: a, move: false }, { u: u + g.len, k: b, move: false, flow: !!segs[i + 1]?.flow });
      g.h0 = u; g.h1 = u + g.len;
    }
    u += g.len;
  });
  const total = u;
  // Moves sit between a hold's end mark and the next hold's start mark; ease those, keep holds linear.
  for (let i = 0; i < marks.length - 1; i++) marks[i].move = !marks[i].flow && marks[i + 1].u > marks[i].u && marks[i].k !== marks[i + 1].k && keys[marks[i].k].replace(/[AB]$/, '') !== keys[marks[i + 1].k].replace(/[AB]$/, '');
  stage?.setKeys(keys);

  function keyAt(x: number) {
    let i = 0;
    while (i < marks.length - 2 && marks[i + 1].u <= x) i++;
    const a = marks[i], b = marks[i + 1];
    const f = b.u > a.u ? clamp((x - a.u) / (b.u - a.u)) : 1;
    return a.k + (b.k - a.k) * (a.move ? inOutSine(f) : f);
  }

  // --- panels: words rise out of clip masks on the way in and leave upwards on the way out ---
  for (const g of segs) {
    if (!g.panel) continue;
    const el = story.querySelector<HTMLElement>(g.panel);
    if (!el) continue;
    // Parts that come on one at a time (data-step): each at its place in the story; CSS does the moving.
    const parts = [...el.querySelectorAll<HTMLElement>('[data-step]')];
    const at = g.steps ? g.steps.map((d) => g.h0 - 14 + d) : [g, ...segs.filter((x) => x.on === g.panel)].map((x) => x.h0);
    const steps = parts.map((el, i) => ({ el, at: reduced ? -1 : at[el.dataset.step ? +el.dataset.step : i] }));
    // The opening is there before any scroll, so it only has a way out.
    if (g.first) {
      const tl = createTimeline({ autoplay: false, defaults: { ease: 'inQuad' } });
      tl.add([...el.children], { opacity: [1, 0], y: reduced ? 0 : [0, -24], duration: 460 }, 1000).add({}, { duration: 1 }, 2000);
      panels.push({ el, tl, g, steps, t: -1, live: false, in0: -2, in1: -1, out0: g.h1 - 14, out1: g.h1 + 12 });
      continue;
    }
    const side = el.dataset.side;
    const tl = createTimeline({ autoplay: false, defaults: { ease: 'outExpo' } });
    const title = el.querySelector('.ptitle'), text = el.querySelector('.ptext');
    const tw = title ? splitText(title, { words: { wrap: 'clip' } }).words : [];
    const pw = text ? splitText(text, { words: { wrap: 'clip' } }).words : [];
    const rest = [...el.children].filter((c) => c !== title && c !== text && !c.matches('[data-step]') && !c.querySelector('[data-step]'));
    const dx = (side === 'start' ? -28 : side === 'end' ? 28 : 0) * (rtl ? -1 : 1);
    if (reduced) {
      tl.add(el, { opacity: [0, 1], duration: 1000, ease: 'linear' }, 0);
      if (!g.final) tl.add(el, { opacity: [1, 0], duration: 1000, ease: 'linear' }, 1000);
    } else {
      if (tw.length) { utils.set(tw, { y: '110%' }); tl.add(tw, { y: ['110%', '0%'], duration: 760, delay: stagger(55) }, 0); }
      if (pw.length) { utils.set(pw, { y: '110%' }); tl.add(pw, { y: ['110%', '0%'], duration: 640, delay: stagger(9) }, 160); }
      if (rest.length) { utils.set(rest, { opacity: 0, x: dx }); tl.add(rest, { opacity: [0, 1], x: [dx, 0], duration: 700, delay: stagger(70) }, 260); }
      if (!g.final) {
        if (tw.length) tl.add(tw, { y: ['0%', '-110%'], duration: 520, delay: stagger(30), ease: 'inQuad' }, 1050);
        if (pw.length) tl.add(pw, { y: ['0%', '-110%'], duration: 460, delay: stagger(4), ease: 'inQuad' }, 1080);
        if (rest.length) tl.add(rest, { opacity: [1, 0], x: [0, -dx * 0.5], duration: 420, ease: 'inQuad' }, 1100);
        if (parts.length) tl.add([...new Set(parts.map((x) => x.parentElement!))], { opacity: [1, 0], duration: 420, ease: 'inQuad' }, 1100); // their holders, so it never fights the parts' own fade
      }
      tl.add({}, { duration: 1 }, 2000); // pin the timeline's length so seeks map 1:1
    }
    // The panel arrives as the subject settles and leaves before the camera moves on.
    panels.push({ el, tl, g, steps, t: -1, live: false, in0: g.h0 - 22, in1: g.h0 + 20, out0: g.h1 - 22, out1: g.h1 + 10 });
  }
  // Around each panel's words the story slows down: a short band as they settle and another as they start to
  // leave, where the scroll moves the story at half its pace, so a scroll that overshoots has room to come
  // back before the words are gone. Bands are in the story's svh; the track is the story plus what they add.
  const RATE = 1 / 2;
  const slow = panels.flatMap((pn): number[][] => [...(pn.g.first ? [] : [[pn.in1 - 10, pn.in1 + 8]]), ...(pn.g.final ? [] : [[pn.out0 - 8, pn.out0 + 10]])])
    .sort((a, b) => a[0] - b[0]).reduce<number[][]>((m, b) => { const l = m[m.length - 1]; if (l && b[0] <= l[1]) l[1] = Math.max(l[1], b[1]); else m.push([...b]); return m; }, []);
  const toScroll = (x: number) => x + slow.reduce((a, [b0, b1]) => a + (Math.min(Math.max(x, b0), b1) - b0) * (1 / RATE - 1), 0);
  const fromScroll = (y: number) => {
    let off = 0;
    for (const [b0, b1] of slow) {
      if (y < b0 + off) break;
      if (y < b0 + off + (b1 - b0) / RATE) return b0 + (y - b0 - off) * RATE;
      off += (b1 - b0) * (1 / RATE - 1);
    }
    return y - off;
  };
  const length = toScroll(total);
  track.style.setProperty('--track', `${length + 100}svh`);
  // Between two beats in different palettes the colours change in one hard cut, halfway between the last words
  // leaving and the next ones coming in.
  const beats = panels.filter((pn) => palettes.story[pn.g.key]);
  const cuts = beats.slice(1).map((b, i) => ({ at: (beats[i].out1 + b.in0) / 2, to: palettes.story[b.g.key] }));
  if (new URLSearchParams(location.search).has('debug')) {
    (window as { __story?: unknown }).__story = { segs, total, length, toScroll }; // for test pages: each beat's place, in story svh; toScroll gives the scroll's
    for (let x = 0; x <= total; x += 0.5) console.assert(Math.abs(fromScroll(toScroll(x)) - x) < 1e-6, 'slow bands: scroll and story disagree at', x);
  }
  const seek = (pn: Panel, t: number) => { if (t !== pn.t) { pn.t = t; pn.tl.seek(t); } };
  // Where each card's top sits, so a phone can frame the subject in the space above it.
  const bands = () => stage?.setBands(Object.fromEntries(panels.filter((pn) => !pn.g.first).flatMap((pn) => [pn.g, ...segs.filter((x) => x.on === pn.g.panel)].map((g) => [g.key, pn.el.offsetTop]))));
  // A panel scrolls inside itself only when its words do not fit between the bar and the foot of the screen: a big
  // zoom, wider text spacing, a phone on its side. Measured from where its parts sit in the layout, so nothing that
  // slides or hangs out of it counts, nor the card's own padding.
  const bar = document.querySelector<HTMLElement>('.bar')!;
  const fits = (el: HTMLElement) => {
    const room = el.parentElement!.clientHeight, parts = ([...el.children] as HTMLElement[]).filter((c) => c.offsetHeight && !c.matches('.badges'));
    if (el.id === 'open') return parseFloat(getComputedStyle(el).paddingTop) + parts.reduce((h, c) => h + c.offsetHeight, 0) <= room + 1;
    const top = el.offsetTop - (getComputedStyle(el).translate === 'none' ? 0 : el.offsetHeight / 2);
    return top + Math.min(...parts.map((c) => c.offsetTop)) >= bar.getBoundingClientRect().bottom - 1 && top + Math.max(...parts.map((c) => c.offsetTop + c.offsetHeight)) <= room + 1;
  };
  const fit = () => {
    for (const { el } of panels) { el.classList.remove('tall'); el.classList.toggle('tall', !fits(el)); }
    bands();
  };
  fit();
  const sized = new ResizeObserver(fit);
  panels.forEach((pn) => [...pn.el.children].forEach((c) => sized.observe(c)));
  // Keyboard users: tabbing into a panel that is off stage brings the story to it.
  const go = (x: number, behavior: ScrollBehavior) => scrollTo({ top: story.getBoundingClientRect().top + scrollY + (toScroll(x) / length) * (story.offsetHeight - innerHeight), behavior });
  let arriving = false; // a heading focused by a link on its way here, not by a hand
  panels.forEach((pn) => pn.el.addEventListener('focusin', (e) => {
    if (arriving) return;
    const part = pn.steps.find((st) => st.el.contains(e.target as globalThis.Node));
    if (pn.live && (!part || part.el.classList.contains('on'))) return;
    go(part ? Math.max(pn.in1, part.at) + 2 : (pn.g.h0 + pn.g.h1) / 2, 'instant');
  }));
  // Links to a panel (the bar's, or an address ending in #offer) go to its beat once all of it is up.
  const show = (hash: string, behavior: ScrollBehavior) => {
    const pn = hash.length > 1 && panels.find((x) => x.g.panel === hash);
    if (pn) {
      go(pn.g.first ? 0 : Math.max(pn.in1, ...pn.steps.map((st) => st.at)) + 8, behavior);
      // The focus goes along, so the next Tab is in the panel and not back in the bar.
      const head = pn.el.querySelector<HTMLElement>('h1, h2')!;
      head.tabIndex = -1;
      arriving = true;
      head.focus({ preventScroll: true });
      arriving = false;
    }
    return !!pn;
  };
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (a && !e.defaultPrevented && show(a.hash, reduced ? 'instant' : 'smooth')) e.preventDefault();
  });
  if (location.hash) show(location.hash, 'instant');

  // --- everything, as a function of where the reader is ---
  const scalebar = story.querySelector('.scalebar');
  const zoomFrom = segs.find((g) => g.key === 'offer')!.h1, zoomEnd = segs.find((g) => g.key === 'board')!.h0 - 20;
  // How far the scroll is through the process, whose steps come on one by one: from its first beat to the robot's last.
  const from = segs.find((g) => g.key === 'arm')!.h0, to = segs.find((g) => g.key === 'body')!.h0 + 6;
  let through = -1;
  function apply(p: number) {
    const x = fromScroll(p * length);
    S.k = keyAt(x);
    for (const pn of panels) {
      let t;
      if (x <= pn.in0) t = 0;
      else if (x < pn.in1) t = ((x - pn.in0) / (pn.in1 - pn.in0)) * 1000;
      else if (pn.g.final || x <= pn.out0) t = 1000;
      else if (x < pn.out1) t = 1000 + ((x - pn.out0) / (pn.out1 - pn.out0)) * 1000;
      else t = 2000;
      const on = t > 0 && t < 2000;
      if (on !== pn.live) { pn.live = on; pn.el.classList.toggle('live', on); }
      if (on || pn.t !== t) seek(pn, t);
      if (on) {
        // The newest parts are the current ones; those before them stay, quieter where the panel wants that.
        const n = Math.max(-Infinity, ...pn.steps.filter((st) => x >= st.at).map((st) => st.at));
        if (n !== pn.n) { pn.n = n; pn.steps.forEach((st) => { st.el.classList.toggle('on', st.at <= n); st.el.classList.toggle('now', st.at === n); });
          if (pn.g.key === 'offer') choose({ card: Math.min(2, Math.max(0, pn.steps.filter((st) => st.at <= n).length - 1)) });
        }
      }
    }
    const at = reduced ? 1 : Math.round(clamp((x - from) / (to - from)) * 60) / 60;
    if (at !== through) { through = at; choose({ stage: at }); }
    // The scale bar belongs to the zoom: on from the transistor out to the board, off once there are words again.
    const sb = x > zoomFrom && x < zoomEnd;
    if (scalebar && sb !== scalebar.classList.contains('on')) scalebar.classList.toggle('on', sb);
    palette(x);
  }
  // Each beat's palette holds from one cut to the next; the words take it too (data-pal).
  let lastDuo = '';
  function palette(x: number) {
    let pal: PaletteName = palettes.story[beats[0].g.key];
    for (const c of cuts) if (x >= c.at) pal = c.to;
    const light = document.documentElement.dataset.theme === 'light', key = `${light}|${pal}`;
    if (key === lastDuo) return;
    lastDuo = key;
    // The shader wants the dark colour first: the ground in the dark theme, the ink in the light one.
    const [ground, ink] = palettes.colours(pal);
    stage?.setDuo(light ? [ink, ground] : [ground, ink]);
    story.dataset.pal = pal;
  }
  // The story follows the scroll with a little ease, and always arrives: it runs until it is where the scroll is,
  // however slowly the machine draws. (anime.js's own scroll sync gives up half a second after the last scroll event,
  // which left slow machines between two screens, with no words.)
  const EASE = 130; // ms to cover about two thirds of what is left
  const scrolled = () => clamp(-story.getBoundingClientRect().top / Math.max(1, story.offsetHeight - innerHeight));
  let p = scrolled(), raf = 0, last = 0;
  function follow(now: number) {
    const goal = scrolled();
    p += (goal - p) * (1 - Math.exp(-Math.min(200, now - last) / EASE));
    if (Math.abs(goal - p) * length < 0.05) p = goal;
    last = now;
    apply(p);
    raf = p === goal ? 0 : requestAnimationFrame(follow);
  }
  addEventListener('scroll', () => {
    if (exact) { p = scrolled(); apply(p); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(follow); }
  }, { passive: true });
  apply(p);

  return {
    // The theme changed: the stage and the words take the palette's side for it.
    repaint() { lastDuo = ''; apply(p); },
    rebuild() {
      fit();
      p = scrolled();
      apply(p);
    },
  };
}
