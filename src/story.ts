// Scroll choreography. The story's scroll drives a single progress value (anime.js moves the words); everything on stage is a function of it: the camera keys, the panels that alternate
// sides, and the parts of them that come on one after another. Scrolling back plays it in reverse.
import { createTimeline, stagger, splitText, utils, type Timeline } from 'animejs';
import { palettes, type PaletteName } from './palettes';
import { choose } from './lib/choice';
import { isStill, onStill } from './lib/still';
import { initResults } from './lib/results';
import type { Stage } from './scene/scene';
import { robotFrames } from './scene/frames';

type Beat = {
  kind: 'hold' | 'move'; len: number; key: string; single?: boolean; panel?: string; first?: boolean; final?: boolean; on?: string;
  h0: number; h1: number;
};
type Panel = {
  el: HTMLElement; tl: Timeline; g: Beat; t: number; live: boolean;
  in0: number; in1: number; out0: number; out1: number;
};

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const inOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

// Scroll distances in svh. The camera opens on the wrist and clears after the full robot reveal.
function schedule(): Beat[] {
  const s: Partial<Beat>[] = [{ kind: 'hold', key: 'open', len: 16, single: true, panel: '#open', first: true }];
  s.push({ kind: 'move', len: 22 }, { kind: 'hold', key: 'offer', len: 152, single: true, panel: '#offer' });
  s.push({ kind: 'move', len: 14 }, { kind: 'hold', key: 'time', len: 154, single: true, panel: '#time' });
  // The robot assembles around the chip (arms, torso, legs, then the chip into its head) and lights up on the last
  // stage, while the process beside it is told one step at a time. One panel stays up for all of it.
  s.push({ kind: 'move', len: 42 }, { kind: 'hold', key: 'wrist', len: 78 });
  s.push({ kind: 'move', len: 44 }, { kind: 'hold', key: 'arm', len: 36, panel: '#process' });
  for (const [key, move, len] of [['torso', 20, 26], ['legs', 20, 26], ['brain', 26, 30], ['body', 30, 46]] as [string, number, number][]) s.push({ kind: 'move', len: move }, { kind: 'hold', key, len, on: '#process' });
  s.push({ kind: 'move', len: 26 }, { kind: 'hold', key: 'work', len: 64, single: true, panel: '#work', final: true });
  return s as Beat[];
}

export function initStory(stage: Stage | null, { reduced, rtl }: { reduced: boolean; rtl: boolean }) {
  const story = document.querySelector<HTMLElement>('.story')!;
  const track = story.querySelector<HTMLElement>('.track')!;
  const exact = reduced || new URLSearchParams(location.search).has('shot');
  stage?.hold(isStill());
  let offerReady = false;
  onStill((still) => {
    stage?.hold(still);
    if (offerReady) choose({ offerPlaying: !still });
  });

  // --- the schedule: camera marks, panel windows ---
  const segs = schedule();
  const keys: string[] = [], marks: { u: number; k: number; move: boolean }[] = [], panels: Panel[] = [];
  let u = 0;
  for (const g of segs) {
    if (g.kind === 'hold') {
      const a = keys.push(g.single ? g.key : `${g.key}A`) - 1;
      const b = g.single ? a : keys.push(`${g.key}B`) - 1;
      marks.push({ u, k: a, move: false }, { u: u + g.len, k: b, move: true });
      g.h0 = u; g.h1 = u + g.len;
    }
    u += g.len;
  }
  const total = u;
  const body = segs.find((g) => g.key === 'body')!;
  stage?.setKeys(keys);

  function keyAt(x: number) {
    let i = 0;
    while (i < marks.length - 2 && marks[i + 1].u <= x) i++;
    const a = marks[i], b = marks[i + 1];
    const f = b.u > a.u ? clamp((x - a.u) / (b.u - a.u)) : 1;
    return a.k + (b.k - a.k) * (a.move ? inOutSine(f) : f);
  }

  // --- panels: words rise out of clip masks on the way in and leave upwards on the way out ---
  const callFade = 460;
  for (const g of segs) {
    if (!g.panel) continue;
    const el = story.querySelector<HTMLElement>(g.panel);
    if (!el) continue;
    // The opening is there before any scroll, so it only has a way out.
    if (g.first) {
      const tl = createTimeline({ autoplay: false });
      // Clear the supporting copy first so the next heading can rise into the space below the claim.
      tl.add(el.querySelector('.open-support')!, { opacity: [1, 0], duration: callFade, ease: 'inOutSine' }, 1000);
      tl.add(el.querySelector('.open-title')!, {
        opacity: { from: 1, to: 0, duration: reduced ? 500 : 1000, ease: 'inQuad' },
        y: reduced ? 0 : ['0%', '-68%'], duration: 1000, ease: 'inOutSine',
      }, 1000);
      panels.push({ el, tl, g, t: -1, live: true, in0: -2, in1: -1, out0: 0, out1: g.h1 + 22 });
      continue;
    }
    // Reuse the same heading-to-content handoff for the questions and the tailored calculation.
    if (g.key === 'offer' || g.key === 'time') {
      const costing = g.key === 'time';
      const intro = el.querySelector('.offer-intro, .cost-intro')!, deck = el.querySelector('[data-island]')!;
      const tl = createTimeline({ autoplay: false });
      // The holds are explicit keyframes: a fast reverse scroll can land directly in one.
      tl.add(intro, {
        opacity: [
          { from: 0, to: 1, duration: 320, ease: 'outCubic' },
          { to: 1, duration: 260 },
          { to: 0, duration: reduced ? 130 : 240, ease: 'inOutSine' },
        ],
        ...(!reduced && {
          y: [
            { from: '15svh', to: '0svh', duration: 360, ease: 'outQuad' },
            { to: '0svh', duration: 140 },
            { to: '-22svh', duration: 320, ease: 'inOutSine' },
          ],
          scale: { from: 1, to: 0.72, delay: 500, duration: 320, ease: 'inOutSine' },
        }),
      }, 0);
      const enter = reduced ? 690 : 580;
      tl.add(deck, {
        opacity: [
          { from: 0, to: 0, duration: enter },
          { to: 1, duration: 1000 - enter, ease: 'outQuad' },
          { to: 1, duration: 100 },
          { to: 0, duration: 420, ease: 'inQuad' },
        ],
        ...(!reduced && { y: [
          { from: '65%', to: '65%', duration: enter },
          { to: '0%', duration: 1000 - enter, ease: 'inOutSine' },
          { to: '0%', duration: 100 },
          { to: '-8%', duration: 420, ease: 'inQuad' },
        ] }),
      }, 0);
      const exit = g.h1 - (costing ? 44 : 0);
      panels.push({ el, tl, g, t: -1, live: false, in0: g.h0 - 22, in1: g.h0 + (costing ? 46 : 76), out0: exit - 22, out1: exit + 10 });
      continue;
    }
    if (g.key === 'work') {
      const tl = createTimeline({ autoplay: false });
      tl.add(el, { opacity: [0, 1], y: reduced ? 0 : [32, 0], duration: 1000, ease: 'outQuad' }, 0);
      // The final panel leaves with the sticky stage instead of fading out to an empty screen.
      panels.push({ el, tl, g, t: -1, live: false, in0: g.h0 - 8, in1: g.h0 + 18, out0: g.h1, out1: g.h1 });
      continue;
    }
    const side = el.dataset.side;
    const tl = createTimeline({ autoplay: false, defaults: { ease: 'outExpo' } });
    const title = el.querySelector('.ptitle'), text = el.querySelector('.ptext');
    const tw = title ? splitText(title, { words: { wrap: 'clip' } }).words : [];
    const pw = text ? splitText(text, { words: { wrap: 'clip' } }).words : [];
    const rest = [...el.children].filter((c) => c !== title && c !== text);
    const dx = (side === 'start' ? -28 : side === 'end' ? 28 : 0) * (rtl ? -1 : 1);
    tl.add(el, { opacity: [0, 1], duration: reduced ? 1000 : 260, ease: 'linear' }, 0);
    if (!reduced) {
      if (tw.length) { utils.set(tw, { y: '110%' }); tl.add(tw, { y: ['110%', '0%'], duration: 760, delay: stagger(55) }, 0); }
      if (pw.length) { utils.set(pw, { y: '110%' }); tl.add(pw, { y: ['110%', '0%'], duration: 640, delay: stagger(9) }, 160); }
      if (rest.length) { utils.set(rest, { opacity: 0, x: dx }); tl.add(rest, { opacity: [0, 1], x: [dx, 0], duration: 700, delay: stagger(70) }, 260); }
    }
    // Keep all four steps on screen until the robot is complete, then fade both out together.
    tl.add(el, { opacity: [1, 0], duration: 1000, ease: 'inOutSine' }, 1000);
    panels.push({ el, tl, g, t: -1, live: false, in0: g.h0 - 22, in1: g.h0 + 20, out0: body.h1, out1: body.h1 + 26 });
  }
  // Around each panel's words the story slows down: a short band as they settle and another as they start to
  // leave, where the scroll moves the story at half its pace, so a scroll that overshoots has room to come
  // back before the words are gone. Bands are in the story's svh; the track is the story plus what they add.
  const RATE = 1 / 2;
  const slow = panels.flatMap((pn): number[][] => [...(pn.g.first ? [] : [[pn.in1 - 10, pn.in1 + 8]]), ...(pn.g.final ? [] : [[Math.max(0, pn.out0 - 8), pn.out0 + 10]])])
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
  const [opening, offer, time, process, work] = panels;
  const bridge = story.querySelector<HTMLElement>('.process-intro')!;
  const bridgeStart = time.out0 + 12;
  const wrist = segs.find((g) => g.key === 'wrist')!;
  const bridgeEnd = wrist.h0;
  // Only snap on fully readable frames. Use the same slow-band mapping as links,
  // so resizing or reversing never changes the beat a snap point belongs to.
  const from = process.g.h0, to = body.h0 + 6;
  const steps = process.el.querySelectorAll('.steps li').length;
  if (!exact) {
    const stops = [
      0, (offer.in0 + offer.in1) / 2, offer.in1 + 8, offer.out0 - 6,
      (time.in0 + time.in1) / 2, time.in1 + 8, time.out0 - 6,
      (bridgeStart + bridgeEnd) / 2, wrist.h0 + wrist.len * 0.75,
      process.in1 + 8, ...Array.from({ length: steps - 1 }, (_, i) => from + (to - from) * (i + 1.5) / steps),
      body.h0 + 12, work.in1 + 8, total,
    ];
    for (const x of stops) {
      const point = document.createElement('i');
      point.style.top = `${toScroll(x)}svh`;
      track.append(point);
    }
  }
  const projectIntro = createTimeline({ autoplay: false })
    .add(bridge, { opacity: [0, 1], duration: 230, ease: 'inOutSine' }, 0)
    .add(bridge, { opacity: [1, 0], duration: 260, ease: 'inOutSine' }, 740);
  if (!reduced) projectIntro.add(bridge.querySelector('p')!, { y: [
    { from: '14svh', to: '0svh', duration: 340, ease: 'outQuad' },
    { to: '0svh', duration: 330 },
    { to: '-18svh', duration: 330, ease: 'inQuad' },
  ] }, 0);
  const showResults = initResults(work.el, rtl, reduced);
  const beats = panels.filter((pn) => palettes.story[pn.g.key]);
  const cuts = beats.slice(1).map((b, i) => ({ at: b === process ? bridgeStart : (beats[i].out1 + b.in0) / 2, to: palettes.story[b.g.key] }));
  if (new URLSearchParams(location.search).has('debug')) {
    (window as { __story?: unknown }).__story = { segs, total, length, toScroll }; // for test pages: each beat's place, in story svh; toScroll gives the scroll's
    for (let x = 0; x <= total; x += 0.5) console.assert(Math.abs(fromScroll(toScroll(x)) - x) < 1e-6, 'slow bands: scroll and story disagree at', x);
  }
  const seek = (pn: Panel, t: number) => { if (t !== pn.t) { pn.t = t; pn.tl.seek(t); } };
  // Where each card's top sits, so a phone can frame the subject in the space above it.
  const frames = () => robotFrames(process.el.parentElement!, keys, reduced, rtl);
  let robot = stage ? null : frames();
  const bands = () => {
    robot?.fit(process.el, bar);
    if (stage) stage.setBands(Object.fromEntries(panels.filter((pn) => !pn.g.first).flatMap((pn) => [pn.g, ...segs.filter((x) => x.on === pn.g.panel)].map((g) => [g.key, pn.el.offsetTop]))));
  };
  // A panel scrolls inside itself only when its words do not fit between the bar and the foot of the screen: a big
  // zoom, wider text spacing, a phone on its side. Measured from where its parts sit in the layout, so nothing that
  // slides or hangs out of it counts, nor the card's own padding.
  const bar = document.querySelector<HTMLElement>('.bar')!;
  const fits = (el: HTMLElement) => {
    const room = el.parentElement!.clientHeight, parts = ([...el.children] as HTMLElement[]).filter((c) => c.offsetHeight);
    if (el.id === 'open') return parseFloat(getComputedStyle(el).paddingTop) + parts.reduce((h, c) => h + c.offsetHeight, 0) <= room + 1;
    const style = getComputedStyle(el);
    const top = el.offsetTop - (style.translate === 'none' ? 0 : el.offsetHeight / 2);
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
  const viewport = story.querySelector<HTMLElement>('.stage')!;
  const travel = () => Math.max(1, track.offsetHeight - viewport.offsetHeight);
  const go = (x: number, behavior: ScrollBehavior) => scrollTo({ top: story.getBoundingClientRect().top + scrollY + (toScroll(x) / length) * travel(), behavior });
  let arriving = false; // a heading focused by a link on its way here, not by a hand
  panels.forEach((pn) => pn.el.addEventListener('focusin', () => {
    if (arriving) return;
    if (pn.g.first) {
      if (pn.t >= 1000 + callFade) go(0, 'instant');
    } else if (!pn.live || ((pn === offer || pn === time) && !pn.el.hasAttribute('data-ready'))) go(pn.in1 + 8, 'instant');
  }));
  // Links to a panel (the bar's, or an address ending in #offer) go to its beat once all of it is up.
  const show = (hash: string, behavior: ScrollBehavior) => {
    if (hash === '#wrist') {
      go(wrist.h0 + wrist.len * 0.75, behavior);
      return true;
    }
    const pn = hash.length > 1 && panels.find((x) => x.g.panel === hash);
    if (pn) {
      const dest = pn.g.first ? 0 : pn.in1 + 8;
      if ((pn === time && offer.live) || (pn === offer && time.live)) shortcut(pn, dest);
      else go(dest, behavior);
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

  // One process step at a time, from the arms through the final robot reveal.
  let through = -1;
  function apply(p: number, handoff?: number) {
    const x = fromScroll(p * length);
    const key = keyAt(x);
    if (robot) robot.seek(key);
    else stage?.seek(key);
    for (const pn of panels) {
      let t;
      if (x <= pn.in0) t = 0;
      else if (x < pn.in1) t = ((x - pn.in0) / (pn.in1 - pn.in0)) * 1000;
      else if (pn.g.final || x <= pn.out0) t = 1000;
      else if (x < pn.out1) t = 1000 + ((x - pn.out0) / (pn.out1 - pn.out0)) * 1000;
      else t = 2000;
      const on = t > 0 && t < 2000;
      if (on !== pn.live) {
        pn.live = on;
        pn.el.classList.toggle('live', on);
        if (pn === work) showResults(on);
      }
      if (on || pn.t !== t) seek(pn, t);
    }
    // Hand the CTA to the toolbar as soon as it has faded, not when the last word leaves.
    const showCall = opening.t < 1000 + callFade;
    if (bar.hasAttribute('data-opening') !== showCall) {
      bar.toggleAttribute('data-opening', showCall);
      opening.el.toggleAttribute('data-past-call', !showCall);
    }
    const ready = offer.t >= 840 && offer.t <= 1200;
    if (ready !== offerReady) {
      offerReady = ready;
      offer.el.toggleAttribute('data-ready', ready);
      if (!isStill()) choose({ offerPlaying: ready });
    }
    const progress = clamp((x - bridgeStart) / (bridgeEnd - bridgeStart));
    if (progress * 1000 !== projectIntro.currentTime) {
      bridge.toggleAttribute('data-active', progress > 0 && progress < 1);
      projectIntro.seek(progress * 1000);
    }
    const costing = time.t >= 840 && time.t <= 1200;
    if (time.el.hasAttribute('data-ready') !== costing) time.el.toggleAttribute('data-ready', costing);
    const at = reduced ? 1 : Math.floor(clamp((x - from) / (to - from)) * steps) / steps;
    if (at !== through) { through = at; choose({ stage: at }); }
    palette(x, handoff);
  }
  // Keep type, ASCII ink and ground on the same colour curve through the opening, even on reverse.
  const blendEnd = opening.out1 + (opening.out1 - offer.in0) / 2;
  function blend(a: string, b: string, f: number) {
    const left = parseInt(a.slice(1), 16), right = parseInt(b.slice(1), 16);
    const channel = (shift: number) => Math.round(((left >> shift) & 255) * (1 - f) + ((right >> shift) & 255) * f);
    return `#${((channel(16) << 16) | (channel(8) << 8) | channel(0)).toString(16).padStart(6, '0')}`;
  }
  let lastDuo = '';
  function palette(x: number, handoff?: number) {
    let pal: PaletteName = palettes.story[opening.g.key];
    for (const c of cuts) if (x >= c.at) pal = c.to;
    const toTime = handoff !== undefined || (x >= offer.out0 && x < time.g.h0);
    const toWork = x >= process.out0 && x < work.in1;
    const f = inOutSine(clamp(handoff !== undefined ? handoff / 0.42
      : toTime ? (x - offer.out0) / (time.g.h0 - offer.out0)
      : toWork ? (x - process.out0) / (work.in1 - process.out0) : x / blendEnd));
    const light = document.documentElement.dataset.theme === 'light', key = `${light}|${pal}|${f}|${toTime}|${toWork}`;
    if (key === lastDuo) return;
    lastDuo = key;
    let [ground, ink] = palettes.colours(pal);
    if (f > 0 && f < 1) {
      const a = palettes.colours(palettes.story[toTime ? offer.g.key : toWork ? process.g.key : opening.g.key]);
      const b = palettes.colours(palettes.story[toTime ? time.g.key : toWork ? work.g.key : offer.g.key]);
      ground = blend(a[0], b[0], f);
      ink = blend(a[1], b[1], f);
      story.style.color = ink;
      story.style.backgroundColor = ground;
    } else {
      story.style.removeProperty('color');
      story.style.removeProperty('background-color');
    }
    // The shader wants the dark colour first: the ground in the dark theme, the ink in the light one.
    stage?.setDuo(light ? [ink, ground] : [ground, ink]);
    if (story.dataset.pal !== pal) story.dataset.pal = pal;
  }
  // The story follows the scroll with a little ease, and always arrives: it runs until it is where the scroll is,
  // however slowly the machine draws. (anime.js's own scroll sync gives up half a second after the last scroll event,
  // which left slow machines between two screens, with no words.)
  const EASE = 65; // ms to cover about two thirds of what is left
  const scrolled = () => clamp(-story.getBoundingClientRect().top / travel());
  let p = scrolled(), raf = 0, last = 0;
  // A selection advances from the question to the estimate, even if the visitor stops scrolling.
  let travelling = false;
  function shortcut(dest: Panel, x: number) {
    cancelAnimationFrame(raf);
    raf = 0;
    travelling = false;
    if (reduced || isStill()) {
      go(x, 'instant');
      p = scrolled();
      apply(p);
      return;
    }
    const forward = dest === time, start = performance.now();
    const source = forward ? offer : time, split = forward ? 0.18 : 0.45;
    const endOfExit = source.out0 + (source.out1 - source.out0) * 0.52;
    let crossed = false;
    p = scrolled();
    travelling = true;
    function move(now: number) {
      const t = clamp((now - start) / (forward ? 2200 : 720));
      const interrupted = scrolled() !== p;
      if (interrupted || isStill() || t === 1) {
        if (!interrupted) go(x, 'instant');
        travelling = false;
        raf = 0;
        p = scrolled();
        apply(p);
        return;
      }
      if (!crossed && t >= split) {
        // Park on the bridge, so a swipe continues naturally from the question.
        go(forward ? (time.in0 + time.in1) / 2 : x, 'instant');
        p = scrolled();
        crossed = true;
      }
      const enter = (t - split) / (1 - split);
      const beat = !crossed
        ? source.out0 + (endOfExit - source.out0) * (t / split)
        : dest.in0 + (dest.in1 - dest.in0) * (forward ? enter : 0.58 + 0.42 * enter);
      apply(toScroll(beat) / length, forward ? t : 0.42 * (1 - t));
      raf = requestAnimationFrame(move);
    }
    raf = requestAnimationFrame(move);
  }
  function follow(now: number) {
    const goal = scrolled();
    p += (goal - p) * (1 - Math.exp(-Math.min(200, now - last) / EASE));
    if (Math.abs(goal - p) * length < 0.05) p = goal;
    last = now;
    apply(p);
    raf = p === goal ? 0 : requestAnimationFrame(follow);
  }
  addEventListener('scroll', () => {
    if (travelling) return;
    if (exact) { p = scrolled(); apply(p); } else if (!raf) { last = performance.now(); raf = requestAnimationFrame(follow); }
  }, { passive: true });
  apply(p);

  return {
    useFrames() {
      stage = null;
      story.querySelector('.gl')?.remove();
      robot = frames();
      robot.fit(process.el, bar);
      apply(p);
    },
    // The theme changed: the stage and the words take the palette's side for it.
    repaint() { lastDuo = ''; apply(p); },
    rebuild() {
      fit();
      p = scrolled();
      apply(p);
    },
  };
}
