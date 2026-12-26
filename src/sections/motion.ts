// Entrances and small interactions for projects, contact and the footer.
import { animate, utils } from 'animejs';

// Play once, the first time `el` scrolls into view.
function once(el: Element, play: () => void) {
  const io = new IntersectionObserver((entries) => {
    if (!entries.some((e) => e.isIntersecting)) return;
    io.disconnect();
    play();
  }, { rootMargin: '0px 0px -10% 0px' });
  io.observe(el);
}

export function initSections({ reduced = false } = {}) {
  projectCards();
  carousel(reduced);
  navCurrent();
  if (reduced) return;
  // The light runs round a button once, when it is first seen (base.css); the story's own start with their panel.
  document.querySelectorAll('.sec .btn-cta').forEach((b) => once(b, () => b.classList.add('lit')));
  // Composite each illustration as a whole. Fading individual strokes darkens overlaps.
  document.querySelectorAll('.sec h2, .pj-list, .pj-stage').forEach((group) => {
    utils.set(group, { opacity: 0.25, translateY: 24 });
    once(group, () => animate(group, { opacity: 1, translateY: 0, duration: 560, ease: 'outQuart' }));
  });
}

// The bar marks the section being read (aria-current, styled in base.css), and none while the story is on
// screen. A section counts once it crosses a line 40% down the screen; below the last one, the footer, the
// last stays marked.
function navCurrent() {
  const links = [...document.querySelectorAll<HTMLAnchorElement>('.bar nav a[href="#faq"], .bar nav a[href="#contact"]')];
  if (!links.length) return;
  const story = document.querySelector('.story')!;
  const targets = [story, ...links.map((a) => document.getElementById(a.hash.slice(1)))].filter((x) => x !== null);
  const mark = (id: string) => links.forEach((a) => (a.hash === `#${id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && mark(e.target === story ? '' : e.target.id)), { rootMargin: '-40% 0px -60% 0px' });
  targets.forEach((el) => io.observe(el));
}

// Phones and tablets: the projects carousel (sections.css). Its dots follow the card in view, and a tap on
// one slides there.
function carousel(reduced: boolean) {
  const track = document.querySelector<HTMLElement>('.pj-list'), dots = [...document.querySelectorAll('.pj-dots button')];
  if (!track || !dots.length) return;
  const cards = [...track.children] as HTMLElement[];
  const show = (i: number) => dots.forEach((d, k) => (k === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && show(cards.indexOf(e.target as HTMLElement))), { root: track, threshold: 0.6 });
  cards.forEach((c) => io.observe(c));
  dots.forEach((d, i) => d.addEventListener('click', () => track.scrollTo({ left: cards[i].offsetLeft - cards[0].offsetLeft, behavior: reduced ? 'instant' : 'smooth' })));
}

// Projects: point at a row or scroll it past the middle of the drawing to show its card.
function projectCards() {
  const rows = [...document.querySelectorAll('.pj-row')];
  const cards = [...document.querySelectorAll('.pj-card')];
  if (!cards.length) return;
  let cur = 0;
  const pick = (i: number) => {
    if (i === cur || i < 0) return;
    cur = i;
    rows.forEach((r, k) => r.classList.toggle('on', k === i));
    cards.forEach((c, k) => c.classList.toggle('on', k === i));
  };
  rows.forEach((r, i) => r.addEventListener('pointerenter', () => pick(i)));
  const list = rows[0].parentElement!, stage = document.querySelector('.pj-stage')!;
  const level = () => {
    const s = stage.getBoundingClientRect();
    if (!s.height || s.bottom < 0 || s.top > innerHeight || list.matches(':hover')) return;
    const y = s.top + s.height / 2;
    const gap = (r: Element) => { const b = r.getBoundingClientRect(); return Math.max(b.top - y, y - b.bottom, 0); };
    pick(rows.reduce((best, r, k) => (gap(r) < gap(rows[best]) ? k : best), 0));
  };
  addEventListener('scroll', level, { passive: true });
  addEventListener('resize', level);
}
