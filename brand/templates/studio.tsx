import { useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowLeftRight, ArrowUpDown, Download } from 'lucide-react';
import { MARK_PATH, MARK_VIEWBOX } from '@/footer/mark';
import { colors, designs, draw, formats, type Cover } from './artwork';
import '@/styles/fonts.css';
import './studio.css';

const initial: Cover = {
  headline: 'Anatomy of a durable agent run using Temporal', topic: 'Tech', byline: 'Kevin Aoun  ·  12 min read',
  palette: 'forest', tone: 'dark', face: 'Outfit', format: 'Landscape', design: 'Echo', flip: false,
};
const palettes = Object.keys(colors) as Cover['palette'][];
const sizes = Object.keys(formats) as Cover['format'][];
const fonts = ['500 48px Title', '500 48px Text', '500 48px "Text Arabic"'];

function Mark() {
  return <svg viewBox={MARK_VIEWBOX} aria-hidden="true"><path fill="currentColor" d={MARK_PATH}/></svg>;
}

function Thumbnail({ cover }: { cover: Cover }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => { draw(ref.current!, cover, true); }, [cover]);
  return <canvas ref={ref} aria-hidden="true"/>;
}

function Studio() {
  const [cover, set] = useState(initial);
  const [notice, notify] = useState('');
  const preview = useRef<HTMLCanvasElement>(null);
  const [w, h] = formats[cover.format];
  const Flip = w > h && cover.design !== 'Signature' ? ArrowLeftRight : ArrowUpDown;
  const update = (changes: Partial<Cover>) => set({ ...cover, ...changes });
  useLayoutEffect(() => {
    const size = draw(preview.current!, cover);
    notify(!cover.headline.trim() ? 'Enter a headline to export.' : size < .03 ? 'Shorten the headline or remove a line break to keep it legible.' : '');
  }, [cover]);

  function download() {
    // Start the download inside the click, even when the browser defers canvas encoding.
    const link = document.createElement('a');
    link.href = preview.current!.toDataURL('image/png');
    link.download = `kevin-aoun-${cover.design.toLowerCase()}-${cover.palette}-${cover.tone}-${w}x${h}.png`;
    link.click();
  }

  const field = (key: 'topic' | 'byline', label: string) => (
    <label>{label}<input dir="auto" value={cover[key]} maxLength={key === 'topic' ? 28 : 48}
      placeholder="Optional" onChange={e => update({ [key]: e.target.value })}/></label>
  );
  return <>
    <header>
      <h1><Mark/>Post studio</h1>
      <button className="download" onClick={download} disabled={!!notice}><Download size={17}/>Download PNG</button>
    </header>
    <main>
      <div className="workspace">
        <div className="toolbar">
          <label className="format">
            <select aria-label="Format" value={cover.format} onChange={e => update({ format: e.target.value as Cover['format'] })}>
              {sizes.map(s => <option key={s}>{s}</option>)}
            </select>
            <span>{w} × {h}</span>
          </label>
          <button className="flip" aria-pressed={cover.flip} onClick={() => update({ flip: !cover.flip })}><Flip size={16}/>Swap sides</button>
        </div>
        <div className="proof" style={{ aspectRatio: `${w}/${h}` }}>
          <canvas ref={preview} role="img" aria-label={`${cover.design}, ${cover.palette} ${cover.tone}: ${cover.headline}`}/>
        </div>
        <fieldset className="picker">
          <legend>Design</legend>
          <div className="designs">
            {designs.map(design => <button key={design} aria-pressed={design === cover.design} onClick={() => update({ design })}>
              <Thumbnail cover={{ ...cover, design }}/>{design}
            </button>)}
          </div>
        </fieldset>
      </div>
      <div className="controls">
        <fieldset className="copy">
          <legend>Post text</legend>
          <label>Headline<textarea dir="auto" rows={3} value={cover.headline} onChange={e => update({ headline: e.target.value })} aria-describedby="notice"/></label>
          <p id="notice" role="status">{notice}</p>
          {field('topic', 'Topic')}
          {field('byline', 'Byline')}
        </fieldset>
        <fieldset>
          <legend>Palette <span>{cover.palette}</span></legend>
          <div className="swatches">
            {palettes.map(palette => {
              const [background, color] = colors[palette][cover.tone];
              return <button key={palette} title={palette} aria-label={palette} aria-pressed={palette === cover.palette}
                style={{ background, color }} onClick={() => update({ palette })}><Mark/></button>;
            })}
          </div>
          <div className="options">
            {(['dark', 'light'] as const).map(tone => <button key={tone} aria-pressed={tone === cover.tone} onClick={() => update({ tone })}>{tone}</button>)}
          </div>
        </fieldset>
        <fieldset>
          <legend>Headline type</legend>
          <div className="options faces">
            {(['Outfit', 'Bitcount'] as const).map(face => <button key={face} aria-pressed={face === cover.face} onClick={() => update({ face })}>{face}</button>)}
          </div>
        </fieldset>
      </div>
    </main>
  </>;
}

// Wait for the actual export fonts rather than measuring with system fallbacks.
const root = createRoot(document.getElementById('studio')!);
root.render(<p role="status">Loading typefaces…</p>);
Promise.all(fonts.map(font => document.fonts.load(font, 'Kevin ع'))).then(
  () => root.render(<Studio/>),
  () => root.render(<p role="alert">Couldn’t load the portfolio fonts. Reload the page to try again.</p>),
);
