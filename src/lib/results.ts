import EmblaCarousel from 'embla-carousel';
import AutoScroll from 'embla-carousel-auto-scroll';
import { isStill, onStill } from './still';

export function initResults(panel: HTMLElement, rtl: boolean, reduced: boolean) {
  const viewport = panel.querySelector<HTMLElement>('.results-viewport')!;
  const track = viewport.firstElementChild!;
  // Wide screens show more than three cards. Only announce each result once.
  for (const item of [...track.children]) {
    const duplicate = item.cloneNode(true) as HTMLElement;
    duplicate.setAttribute('aria-hidden', 'true');
    track.append(duplicate);
  }

  const scroll = AutoScroll({ playOnInit: false, speed: 0.35, startDelay: 0 });
  const carousel = EmblaCarousel(viewport, {
    direction: rtl ? 'rtl' : 'ltr', loop: true, align: 'center', duration: reduced ? 0 : 22,
  }, [scroll]);
  let visible = false, inView = false, dragging = false;
  const sync = () => {
    if (visible && inView && !dragging && !isStill()) scroll.play();
    else scroll.stop();
  };
  // Results remain the last active story panel while the reader moves on to Projects.
  new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); }).observe(viewport);
  onStill(sync);
  carousel.on('reInit', sync);
  carousel.on('pointerDown', () => { dragging = true; sync(); });
  carousel.on('pointerUp', () => { dragging = false; sync(); });
  carousel.on('settle', sync);
  viewport.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    scroll.stop();
    if ((e.key === 'ArrowRight') !== rtl) carousel.scrollNext();
    else carousel.scrollPrev();
  });
  return (on: boolean) => { visible = on; sync(); };
}
