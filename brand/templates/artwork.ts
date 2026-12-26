import { MARK_PATH } from '@/footer/mark';
import { PALETTES } from '@/palettes';

// The original black cover is the only one with more than two inks.
export const colors = {
  ...PALETTES,
  prism: { dark: ['#101012', '#faf8ef'], light: ['#faf8ef', '#101012'] },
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

function prism(g: Pen, tone: Cover['tone'], unit: number) {
  const inks = [PALETTES.rust, PALETTES.wine, PALETTES.aubergine, PALETTES.azure, PALETTES.forest];
  const tile = document.createElement('canvas');
  tile.width = Math.round(unit / 8) * inks.length;
  tile.height = 1;
  const pen = tile.getContext('2d')!;
  inks.forEach((pair, i) => {
    pen.fillStyle = pair[tone][1];
    pen.fillRect(i * tile.width / inks.length, 0, tile.width / inks.length, 1);
  });
  const pattern = g.createPattern(tile, 'repeat')!;
  pattern.setTransform(new DOMMatrix().rotate(35));
  return pattern;
}

// The same drawing powers the design picker, live preview and full-size download.
export function draw(canvas: HTMLCanvasElement, cover: Cover, thumbnail = false) {
  const [w, h] = formats[cover.format];
  const [paper, ink] = colors[cover.palette][cover.tone];
  const g = canvas.getContext('2d')!;
  const scale = thumbnail ? 216 / w : 1;
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  g.scale(scale, scale);
  g.fillStyle = paper;
  g.fillRect(0, 0, w, h);
  const unit = Math.min(w, h);
  g.strokeStyle = g.fillStyle = cover.palette === 'prism' ? prism(g, cover.tone, unit) : ink;
  const solo = cover.design === 'Signature';
  const horizontal = w > h;
  const artW = solo ? 0 : horizontal ? w * .44 : w;
  const artH = solo ? 0 : horizontal ? h : h * .45;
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
