// The page's colours: Kevin's own two-colour templates (templates/, kept out of the repo), a ground and an
// ink each, sampled from the images. Every part of the page is a block in one of them, chosen for what it
// says: yellow for the opening, blue for the offer and the projects (trust), red for the results and the questions,
// green for the calculator (patience, a garden), pink for the way he works with people, and ice, the clearest of them,
// for the calendar and the end.
// Each palette is a pair of colours with two sides: in the dark theme its dark colour is the ground and its
// light one the ink; in the light theme the other way round. Where Kevin made both sides as templates
// (rust and amber, forest and sage, aubergine and pink) each theme takes its own template; the rest swap.
// The section blocks carry their palette in their markup (data-pal, sections/render.js).

export type PaletteName = 'rust' | 'azure' | 'wine' | 'aubergine' | 'forest' | 'ice';
export const PALETTES: Record<PaletteName, { dark: [string, string]; light: [string, string] }> = {
  rust: { dark: ['#8a2b12', '#ffc856'], light: ['#ebb53d', '#842300'] }, // yellow
  azure: { dark: ['#0b1d4f', '#a9d4ff'], light: ['#a9d4ff', '#0b1d4f'] }, // blue: Kevin's navy, with a light azure for its cyan
  wine: { dark: ['#6e0a30', '#ffa0c9'], light: ['#ffa0c9', '#6e0a30'] }, // red
  aubergine: { dark: ['#200937', '#f090d1'], light: ['#fbc4d9', '#2e0056'] }, // pink
  forest: { dark: ['#173324', '#bfe099'], light: ['#afcd87', '#041b06'] }, // green
  ice: { dark: ['#044169', '#dde9f5'], light: ['#dde9f5', '#044169'] }, // the calendar, and the end
};

const root = document.documentElement;
export const palettes = {
  // Each story beat's palette, by its hold's key; the opening takes the first one's.
  story: { open: 'rust', offer: 'azure', board: 'wine', chip: 'forest', arm: 'aubergine' } as Record<string, PaletteName>,
  // A palette's [ground, ink] in the theme now showing.
  colours: (name: PaletteName): [string, string] => PALETTES[name]?.[root.dataset.theme === 'light' ? 'light' : 'dark'],
};

// Lays the templates' paper grain over every block (sections.css): a tile of noise around mid grey,
// overlaid. The 3D stage makes the same grain on its ground.
export function initPalettes() {
  const c = document.createElement('canvas'), S = 256;
  c.width = c.height = S;
  const g = c.getContext('2d')!, d = g.createImageData(S, S);
  for (let i = 0; i < d.data.length; i += 4) {
    const v = 128 + ((Math.random() + Math.random() + Math.random()) / 3 - 0.5) * 2 * 40;
    d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  root.style.setProperty('--grain', `url(${c.toDataURL()})`);
}

// The page's own edges take the colours of the block in the middle of the screen: the scrollbar (the ink on the
// ground), the browser's bar on phones (theme-color), and the root behind an overscroll. Returns its repaint,
// for a theme change.
export function followBlocks() {
  const blocks = [...document.querySelectorAll<HTMLElement>('.story, .sec, .foot')], meta = document.querySelector('meta[name="theme-color"]');
  let last = '';
  // On phones the bar lies flat across the top (base.css), so there the edges follow the block under it, and so does it.
  const phone = matchMedia('(max-width: 900px)'), bar = document.querySelector<HTMLElement>('.bar');
  const paint = () => {
    const at = phone.matches ? 28 : innerHeight / 2;
    const el = blocks.find((b) => { const r = b.getBoundingClientRect(); return r.top <= at && r.bottom > at; }) ?? blocks[0];
    if (bar) { if (phone.matches) bar.dataset.pal = el.dataset.pal; else delete bar.dataset.pal; }
    const [ground, ink] = palettes.colours(el.dataset.pal as PaletteName) ?? [], key = ground + ink;
    if (!ground || key === last) return;
    last = key;
    root.style.setProperty('scrollbar-color', `color-mix(in oklab, ${ink} 60%, ${ground}) ${ground}`);
    root.style.backgroundColor = ground;
    meta?.setAttribute('content', ground);
  };
  addEventListener('scroll', paint, { passive: true });
  addEventListener('resize', paint);
  // The story changes palette between beats as it eases to the scroll, after the scroll events have stopped.
  new MutationObserver(paint).observe(blocks[0], { attributes: true, attributeFilter: ['data-pal'] });
  paint();
  return () => { last = ''; paint(); };
}
