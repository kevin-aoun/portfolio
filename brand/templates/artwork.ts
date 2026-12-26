import { MARK_PATH } from '@/footer/mark';
import { PALETTES } from '@/palettes';

// A shared 100 × 150 window. Swatches and exports use the same pane assignments.
const panes = [
  'M0 0H38L23 40 0 56Z',
  'M38 0H100L64 30 23 40Z',
  'M100 0V58L64 30Z',
  'M0 56L23 40 53 76 0 96Z',
  'M23 40L64 30 100 58 79 83 53 76Z',
  'M53 76L79 83 43 116 0 96Z',
  'M79 83L100 58V128L43 116Z',
  'M0 96L43 116 28 150H0Z',
  'M43 116L100 128V150H28Z',
];

type Inks = [string, string, string, string];
function prismPalette(name: string, layout: number[], light: Inks, dark: Inks) {
  const paint = (inks: Inks) => panes.map((path, i) => ({ path, fill: inks[layout[i]] }));
  return {
    name, dark: ['#101012', '#faf8ef'], light: ['#faf8ef', '#101012'],
    glass: { light: paint(light), dark: paint(dark) },
  };
}

export const colors = {
  ...PALETTES,
  'prism-iris': prismPalette('Prism Iris', [1, 2, 3, 0, 1, 2, 0, 3, 1],
    ['#0B1D51', '#725CAD', '#8CCDEB', '#FFE3A9'], ['#5367A6', '#A498D1', '#8CCDEB', '#FFE3A9']),
  'prism-crimson': prismPalette('Prism Crimson', [0, 3, 2, 1, 0, 3, 1, 2, 0],
    ['#384B70', '#507687', '#FCFAEE', '#B8001F'], ['#61759B', '#8AACBC', '#FCFAEE', '#D85B67']),
};

export const formats = { Landscape: [1536, 1024], Square: [1200, 1200], Portrait: [1080, 1350] } as const;
export const designs = ['Monument', 'Weave', 'Echo', 'Split', 'Orbit', 'Signature'] as const;
export type Cover = {
  headline: string;
  topic: string;
  byline: string;
  design: typeof designs[number];
  palette: keyof typeof colors;
  tone: 'light' | 'dark';
  face: 'Outfit' | 'Bitcount';
  format: keyof typeof formats;
  flip: boolean;
};

type Pen = CanvasRenderingContext2D;
const logo = new Path2D(MARK_PATH);
const arabic = /\p{Script=Arabic}/u;

// Coordinates refer to the visible centre of the mark, not the edge of its SVG viewBox.
function mark(g: Pen, x: number, y: number, size: number, angle = 0, outline = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.scale(size / 32, size / 32);
  g.translate(-16, -16.5);
  if (outline) {
    g.lineWidth = 32 * outline / size;
    g.stroke(logo);
  } else g.fill(logo);
  g.restore();
}

function motif(g: Pen, design: Cover['design'], w: number, h: number, paper: string) {
  const d = Math.min(w, h);
  g.save();
  g.beginPath();
  g.rect(0, 0, w, h);
  g.clip();
  g.translate(w / 2, h / 2);
  switch (design) {
    case 'Monument': {
      const size = w > h ? h * 1.44 : h * 1.14;
      mark(g, w > h ? 0 : w * .13, size * .075, size);
      break;
    }
    case 'Weave': {
      const pitch = d / 4.2;
      g.rotate(-Math.PI / 8);
      const span = Math.ceil(Math.hypot(w, h) / (2 * pitch)) + 1;
      for (let j = -span; j <= span; j++) {
        for (let i = -span; i <= span; i++) {
          const x = (i + (j % 2) / 2) * pitch;
          mark(g, x, j * pitch, pitch * .91, (i + j) * Math.PI / 2, (i - j) % 3 ? 0 : pitch * .024);
        }
      }
      break;
    }
    case 'Echo': {
      const step = d * .042;
      for (let i = 10; i >= 0; i--) {
        g.globalAlpha = 1 - i * .064;
        const x = (i - 4) * step;
        g.save();
        g.translate(x, x);
        const ink = g.fillStyle;
        g.fillStyle = paper;
        mark(g, 0, 0, d * .71);
        g.fillStyle = ink;
        mark(g, 0, 0, d * .71, 0, i ? d * .006 : 0);
        g.restore();
      }
      break;
    }
    case 'Split': {
      g.fillRect(-w / 2, -h / 2, w, h);
      g.fillStyle = paper;
      mark(g, 0, 0, d * .82);
      break;
    }
    case 'Orbit': {
      for (let i = 0; i < 16; i++) {
        g.rotate(Math.PI / 8);
        mark(g, 0, -d * .4, d * .155, Math.PI);
        if (i % 2 === 0) mark(g, 0, -d * .226, d * .144, 0, d * .004);
      }
      mark(g, 0, 0, d * .17);
      break;
    }
  }
  g.restore();
}

function wrap(g: Pen, text: string, width: number) {
  const lines: string[] = [];
  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const word of paragraph.trim().split(/\s+/)) {
      const next = line ? `${line} ${word}` : word;
      if (line && g.measureText(next).width > width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    lines.push(line);
  }
  return lines;
}

// Keep explicit line breaks. Never cut off an unbreakable word to make a layout fit.
function headline(g: Pen, text: string, face: Cover['face'], x: number, y: number, w: number, h: number) {
  const rtl = arabic.test(text);
  const family = face === 'Bitcount' ? 'Title, Text' : 'Text';
  const leading = rtl ? 1.35 : 1.04;
  let lo = 1, hi = Math.floor(Math.min(w * .25, h * .58));
  const set = (size: number) => {
    g.font = `500 ${size}px ${family}, "Text Arabic", sans-serif`;
    g.letterSpacing = rtl ? '0px' : `${-size * .028}px`;
  };
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    set(mid);
    const lines = wrap(g, text, w);
    if (lines.length * mid * leading <= h && lines.every(line => g.measureText(line).width <= w)) lo = mid;
    else hi = mid - 1;
  }
  set(lo);
  const lines = wrap(g, text, w);
  const first = y + (h - (lines.length - 1) * lo * leading) / 2;
  g.direction = rtl ? 'rtl' : 'ltr';
  for (const [i, line] of lines.entries()) g.fillText(line, x, first + i * lo * leading);
  return lo;
}

type Glass = { path: string; fill: string }[];
const patterns = new WeakMap<Glass, CanvasPattern>();
function prism(g: Pen, glass: Glass, frame: DOMMatrix) {
  const resolution = 9;
  let pattern = patterns.get(glass);
  if (!pattern) {
    const tile = document.createElement('canvas');
    tile.width = 100 * resolution;
    tile.height = 150 * resolution;
    const pen = tile.getContext('2d')!;
    pen.scale(resolution, resolution);
    // Overlap adjacent fills by one pixel so antialiasing can't expose the paper.
    pen.lineWidth = 2 / resolution;
    pen.lineJoin = 'round';
    for (const { path, fill } of glass) {
      const pane = new Path2D(path);
      pen.strokeStyle = pen.fillStyle = fill;
      pen.fill(pane);
      pen.stroke(pane);
    }
    pattern = g.createPattern(tile, 'no-repeat')!;
    patterns.set(glass, pattern);
  }
  pattern.setTransform(frame.translateSelf(-.5, -.5).scaleSelf(1 / (100 * resolution), 1 / (150 * resolution)));
  return pattern;
}

// The same drawing powers the design picker, live preview and full-size download.
export function draw(canvas: HTMLCanvasElement, cover: Cover, thumbnail = false) {
  const [w, h] = formats[cover.format];
  const palette = colors[cover.palette];
  const [paper, ink] = palette[cover.tone];
  const g = canvas.getContext('2d')!;
  const scale = thumbnail ? 216 / w : 1;
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  g.scale(scale, scale);
  g.fillStyle = paper;
  g.fillRect(0, 0, w, h);
  const unit = Math.min(w, h);
  const solo = cover.design === 'Signature';
  const horizontal = w > h;
  const artW = solo ? 0 : horizontal ? w * .44 : w;
  const artH = solo ? 0 : horizontal ? h : h * .45;
  g.strokeStyle = g.fillStyle = ink;
  if ('glass' in palette) {
    // Turn the whole window for wide panels. Other motifs use the mark's local coordinates.
    const frame = new DOMMatrix();
    if (cover.design === 'Split') frame.scaleSelf(artW, artH).rotateSelf(artW > artH ? 90 : 0);
    else frame.translateSelf(16, 16.5).scaleSelf(36, 36);
    g.strokeStyle = g.fillStyle = prism(g, palette.glass[cover.tone], frame);
  }
  const textW = horizontal ? w - artW : w;
  const textH = horizontal ? h : h - artH;
  if (!solo) {
    g.save();
    if (!cover.flip) g.translate(w - artW, h - artH);
    motif(g, cover.design, artW, artH, paper);
    g.restore();
    if (cover.flip) g.translate(w - textW, h - textH);
  }
  const inset = unit * .075;
  const width = textW - 2 * inset;
  const rtl = arabic.test(cover.headline);
  const anchor = rtl ? textW - inset : inset;
  const top = Math.min(inset * 1.4, textH * .14);
  const label = (text: string, y: number, size: number, room: number) => {
    g.direction = arabic.test(text) ? 'rtl' : 'ltr';
    g.font = `500 ${size}px Text, "Text Arabic", sans-serif`;
    g.fillText(text.trim(), anchor, y, room);
  };
  g.textBaseline = 'middle';
  g.textAlign = rtl ? 'right' : 'left';
  const logoY = cover.flip ? textH - top : top;
  if (solo) mark(g, rtl ? inset + unit * .054 : textW - inset - unit * .054, logoY, unit * .115);
  g.fillStyle = ink;
  label(cover.topic, top, unit * .032, width - (solo && !cover.flip ? unit * .15 : 0));
  label(cover.byline, textH - top, unit * .034, width - (solo && cover.flip ? unit * .15 : 0));
  const start = cover.topic.trim() || (solo && !cover.flip) ? top * 1.9 : inset;
  const end = cover.byline.trim() || (solo && cover.flip) ? top * 1.9 : inset;
  return headline(g, cover.headline.trim(), cover.face, anchor, start, width, textH - start - end) / unit;
}
