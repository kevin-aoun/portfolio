// One pause button for everything that moves by itself: the logos, the results, the 3D and the orb. The choice is
// remembered. What the scroll or a hand moves still moves. With reduced motion nothing runs, so there is no button.
const KEY = 'still', root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const heard = new Set<(still: boolean) => void>();
let still = reduced;
if (!still) try { still = localStorage.getItem(KEY) === '1'; } catch { /* storage blocked: it runs */ }
root.toggleAttribute('data-still', still);

export const isStill = () => still;
export const onStill = (f: (still: boolean) => void) => { heard.add(f); };

type Loop = { view: HTMLElement; run: HTMLElement; copies: number };

export function initStill() {
  // The band is in the page once; its loop needs copies beside it, made here and only where it runs.
  const band = document.querySelector<HTMLElement>('.band'), bandRun = band?.querySelector<HTMLElement>('.band-run');
  if (bandRun && !reduced) {
    const list = bandRun.firstElementChild!;
    for (let i = 0; i < 2; i++) { const copy = list.cloneNode(true) as HTMLElement; copy.setAttribute('aria-hidden', 'true'); bandRun.append(copy); }
    bandRun.classList.add('loops');
  }
  const loops: Loop[] = [['.ribbon-view', '.ribbon-run', 6], ['.band', '.band-run', 3]]
    .map(([v, r, copies]) => ({ view: document.querySelector<HTMLElement>(v as string)!, run: document.querySelector<HTMLElement>(r as string)!, copies: copies as number })).filter((l) => l.view && l.run);
  const moving = (l: Loop) => l.run.getAnimations()[0];
  const shift = (l: Loop) => new DOMMatrix(getComputedStyle(l.run).transform).m41;

  // At rest a strip is scrolled by hand, from where it stopped; it needs a name and a tab stop then.
  const rest = (l: Loop, on: boolean) => {
    if (l.view.matches('.band')) {
      if (on) { l.view.tabIndex = 0; l.view.setAttribute('role', 'region'); l.view.setAttribute('aria-labelledby', 'work-title'); }
      else for (const a of ['tabindex', 'role', 'aria-labelledby']) l.view.removeAttribute(a);
    }
  };
  const set = (next: boolean) => {
    const from = loops.map((l) => (next ? shift(l) : l.view.scrollLeft));
    root.toggleAttribute('data-still', next);
    loops.forEach((l, i) => {
      rest(l, next);
      if (next) { l.view.scrollLeft = -from[i]; return; }
      l.view.scrollLeft = 0;
      const a = moving(l), one = l.run.scrollWidth / l.copies, ms = Number(a?.effect?.getComputedTiming().duration ?? 0);
      if (a && one) a.currentTime = ((Math.abs(from[i]) % one) / one) * ms;
    });
  };
  loops.forEach((l) => rest(l, still));

  const buttons = [...document.querySelectorAll<HTMLElement>('.hold')];
  const name = () => buttons.forEach((b) => b.setAttribute('aria-label', (still ? b.dataset.play : b.dataset.pause) ?? ''));
  name();
  buttons.forEach((b) => b.addEventListener('click', () => {
    still = !still;
    try { if (still) localStorage.setItem(KEY, '1'); else localStorage.removeItem(KEY); } catch { /* it holds for this visit */ }
    set(still);
    name();
    heard.forEach((f) => f(still));
  }));
}
