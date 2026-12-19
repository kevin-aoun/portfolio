// Scroll choreography with anime.js. One timeline, synced to the story's scroll, drives a single
// progress value; everything on stage is a function of it: the camera keys, the panels that alternate
// sides, and the parts of them that come on one after another. Scrolling back plays it in reverse.
import { createTimeline, onScroll, stagger, splitText, utils } from 'animejs';
import { palettes } from './palettes.js';

const clamp = (x) => Math.min(1, Math.max(0, x));
// The stylesheets' stacked layout (phones, and phones on their side); scene.js keeps the same test.
const phoneQ = matchMedia('(max-width: 900px), (max-width: 1000px) and (max-height: 500px)');
const inOutSine = (t) => -(Math.cos(Math.PI * t) - 1) / 2;

// The story in screens (svh). A 'move' carries the camera to the next beat while the subject crosses
// the screen; a 'hold' keeps it on one side while that beat's panel is up. A 'flow' move is not eased, so
// the chip builds itself in one continuous pull-out instead of stopping at every scale.
function schedule() {
  // The opening is on screen from the start, over the transistor; then the offer, its parts one by one.
  const s = [{ kind: 'hold', key: 'open', len: 26, single: true, panel: '#open', first: true }];
  s.push({ kind: 'move', len: 44 }, { kind: 'hold', key: 'offer', len: 130, single: true, panel: '#offer', steps: [0, 22, 44, 62, 74] });
  // What to build first, at the logic gate; from there the chip builds itself in one quick pull-out, without words,
  // until the finished board, where the build panel comes up.
  s.push({ kind: 'move', len: 90 }, { kind: 'hold', key: 'logic', len: 62, panel: '#beat-logic', callouts: 'logic' });
  for (const [key, len] of [['core', 3], ['die', 3], ['package', 14]]) s.push({ kind: 'move', len: 22, flow: true }, { kind: 'hold', key, len });
  s.push({ kind: 'move', len: 24, flow: true }, { kind: 'hold', key: 'board', len: 62, panel: '#beat-build' });
  // The board drops away and the chip becomes the calculator.
  s.push({ kind: 'move', len: 60 }, { kind: 'hold', key: 'chip', len: 84, panel: '#chip' });
  // The robot assembles around the chip, one step of the work per stage (arms, torso, legs, then the chip into its
  // head), and lights up on the last line. One panel stays up for all of it; `on` brings on that stage's part.
  s.push({ kind: 'move', len: 66 }, { kind: 'hold', key: 'arm', len: 36, panel: '#steps', final: true });
  for (const [key, move, len] of [['torso', 20, 30], ['legs', 20, 30], ['brain', 26, 34], ['body', 30, 46]]) s.push({ kind: 'move', len: move }, { kind: 'hold', key, len, on: '#steps' });
  return s;
}

export function initStory(stage, { reduced }) {
  const story = document.querySelector('.story');
  const track = story.querySelector('.track');
  const exact = reduced || new URLSearchParams(location.search).has('shot');
  const S = stage?.S ?? { k: 0 };
  // The scroll hint goes for good once the visitor scrolls, or arrives mid-page.
  const hint = story.querySelector('.scroll-hint');
  const away = () => { if (scrollY > 8) { hint.classList.add('gone'); removeEventListener('scroll', away); } };
  addEventListener('scroll', away, { passive: true });
  away();

  // --- the schedule: camera marks, panel windows ---
  const segs = schedule();
  const keys = [], marks = [], panels = [];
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

  function keyAt(x) {
    let i = 0;
    while (i < marks.length - 2 && marks[i + 1].u <= x) i++;
    const a = marks[i], b = marks[i + 1];
    const f = b.u > a.u ? clamp((x - a.u) / (b.u - a.u)) : 1;
    return a.k + (b.k - a.k) * (a.move ? inOutSine(f) : f);
  }

  // --- panels: words rise out of clip masks on the way in and leave upwards on the way out ---
  for (const g of segs) {
    if (!g.panel) continue;
    const el = story.querySelector(g.panel);
    if (!el) continue;
    // Parts that come on one at a time (data-step): each at its place in the story; CSS does the moving.
    const parts = [...el.querySelectorAll('[data-step]')];
    const at = g.steps ? g.steps.map((d) => g.h0 - 14 + d) : [g, ...segs.filter((x) => x.on === g.panel)].map((x) => x.h0);
    const steps = parts.map((el, i) => ({ el, at: reduced ? -1 : at[i] }));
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
    const dx = side === 'left' ? -28 : side === 'right' ? 28 : 0;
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
        if (parts.length) tl.add([...new Set(parts.map((x) => x.parentElement))], { opacity: [1, 0], duration: 420, ease: 'inQuad' }, 1100); // their holders, so it never fights the parts' own fade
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
  const slow = panels.flatMap((pn) => [...(pn.g.first ? [] : [[pn.in1 - 10, pn.in1 + 8]]), ...(pn.g.final ? [] : [[pn.out0 - 8, pn.out0 + 10]])])
    .sort((a, b) => a[0] - b[0]).reduce((m, b) => { const l = m[m.length - 1]; if (l && b[0] <= l[1]) l[1] = Math.max(l[1], b[1]); else m.push([...b]); return m; }, []);
  const toScroll = (x) => x + slow.reduce((a, [b0, b1]) => a + (Math.min(Math.max(x, b0), b1) - b0) * (1 / RATE - 1), 0);
  const fromScroll = (y) => {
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
  // Between two beats in different palettes the next one wipes up the screen over one screen of scroll, so its
  // edge keeps pace with the page, as the next block of a long page would; it starts once the words have gone.
  const beats = panels.filter((pn) => palettes.story[pn.g.key]);
  const wipes = beats.slice(1).map((b, i) => {
    const a = beats[i], w0 = a.out1;
    return { w0, w1: Math.min(w0 + 100, b.in0), from: palettes.story[a.g.key], to: palettes.story[b.g.key] };
  }).filter((w) => w.from !== w.to);
  if (new URLSearchParams(location.search).has('debug')) {
    window.__story = { segs, total, length, toScroll }; // for test pages: each beat's place, in story svh; toScroll gives the scroll's
    for (let x = 0; x <= total; x += 0.5) console.assert(Math.abs(fromScroll(toScroll(x)) - x) < 1e-6, 'slow bands: scroll and story disagree at', x);
  }
  const seek = (pn, t) => { if (t !== pn.t) { pn.t = t; pn.tl.seek(t); } };
  // Where each card's top sits, so a phone can frame the subject in the space above it.
  const bands = () => stage?.setBands(Object.fromEntries(panels.flatMap((pn) => [pn.g, ...segs.filter((x) => x.on === pn.g.panel)].map((g) => [g.key, pn.el.offsetTop]))));
  bands();
  // Keyboard users: tabbing into a panel that is off stage brings the story to it.
  const go = (x, behavior) => scrollTo({ top: story.getBoundingClientRect().top + scrollY + (toScroll(x) / 100) * innerHeight, behavior });
  panels.forEach((pn) => pn.el.addEventListener('focusin', (e) => {
    const part = pn.steps.find((st) => st.el.contains(e.target));
    if (pn.live && (!part || part.el.classList.contains('on'))) return;
    go(part ? Math.max(pn.in1, part.at) + 2 : (pn.g.h0 + pn.g.h1) / 2, 'instant');
  }));
  // "What I do" in the bar: the offer, once all of it is up.
  document.querySelector('.bar-do').addEventListener('click', (e) => { e.preventDefault(); const pn = panels.find((x) => x.g.key === 'offer'); go(pn.g.h0 + 72, reduced ? 'instant' : 'smooth'); });

  // --- everything, as a function of where the reader is ---
  const scalebar = story.querySelector('.scalebar');
  const zoomFrom = segs.find((g) => g.key === 'offer').h1, zoomEnd = segs.find((g) => g.key === 'chip').h0 - 30;
  let callBeat = null;
  function apply(p) {
    const x = fromScroll(p * length);
    S.k = keyAt(x);
    let call = null;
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
        // The newest part is the current one; those before it stay, quieter where the panel wants that.
        const n = pn.steps.findLastIndex((st) => x >= st.at);
        if (n !== pn.n) { pn.n = n; pn.steps.forEach((st, i) => { st.el.classList.toggle('on', i <= n); st.el.classList.toggle('now', i === n); }); }
      }
      if (pn.g.callouts && x >= pn.in1 && x <= pn.out0) call = pn;
    }
    const beat = call?.g.callouts ?? null;
    // Labels keep clear of the panel only while it is up.
    if (beat !== callBeat) { callBeat = beat; stage?.setPanelRect(call?.live ? call.el.getBoundingClientRect() : null); stage?.setCallouts(beat); }
    // The scale bar belongs to the zoom: on from the transistor out to the board, off for the rest.
    // On phones the labels need the top of the screen, so the bar steps aside while they are up.
    const sb = x > zoomFrom && x < zoomEnd && !(callBeat && phoneQ.matches);
    if (scalebar && sb !== scalebar.classList.contains('on')) scalebar.classList.toggle('on', sb);
    palette(x);
  }
  // Each beat's palette holds from the end of one wipe to the start of the next; the words take it (data-pal),
  // switching halfway through a wipe, while no words are up.
  let lastDuo = '';
  function palette(x) {
    let pal = palettes.story[beats[0].g.key], next = pal, f = 0;
    for (const w of wipes) {
      if (x >= w.w1) { pal = next = w.to; continue; }
      if (x > w.w0) { pal = w.from; next = w.to; f = (x - w.w0) / (w.w1 - w.w0); }
      break;
    }
    const light = document.documentElement.dataset.theme === 'light', key = `${light}|${pal}|${next}|${f.toFixed(4)}`;
    if (key === lastDuo) return;
    lastDuo = key;
    // The shader wants the dark colour first: the ground in the dark theme, the ink in the light one.
    const duo = (name) => { const c = palettes.colours(name); return light ? [c[1], c[0]] : c; };
    stage?.setDuo(duo(pal), duo(next), f);
    story.dataset.pal = f > 0.5 ? next : pal;
  }
  const state = { p: 0 };
  const tl = createTimeline({ autoplay: false, onUpdate: () => apply(state.p) });
  tl.add(state, { p: [0, 1], duration: 10000, ease: 'linear' }, 0);
  const observer = onScroll({ target: story, enter: 'top top', leave: 'bottom bottom', sync: exact ? true : 0.4 }).link(tl);
  // anime.js reads the scroll for half a second after its last event: a frame slower than that would miss it.
  addEventListener('scrollend', () => observer.handleScroll());
  apply(0);

  return {
    // The theme changed: the stage and the words take the palette's side for it.
    repaint() { lastDuo = ''; apply(state.p); },
    rebuild() {
      if (observer.target) observer.refresh(); // the observer only takes its target on the next frame
      bands();
      if (callBeat) { const pn = panels.find((x) => x.g.callouts === callBeat); stage?.setPanelRect(pn?.el.getBoundingClientRect() ?? null); }
    },
  };
}
