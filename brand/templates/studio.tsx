import { useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowLeftRight, ArrowUpDown, Download, Moon, Sun } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Toggle } from '@/components/ui/toggle';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { MARK_PATH, MARK_VIEWBOX } from '@/footer/mark';
import { colors, designs, draw, formats, type Cover } from './artwork';
import '@/styles/fonts.css';
import './studio.css';

const initial: Cover = {
  headline: 'Anatomy of a durable agent run using Temporal', topic: 'Tech', byline: 'Kevin Aoun  ·  12 min read',
  palette: 'forest', tone: 'dark', face: 'Outfit', format: 'Landscape', design: 'Echo', flip: false,
};
const palettes = Object.keys(colors) as Cover['palette'][];
function paletteName(key: Cover['palette']) {
  const palette = colors[key];
  return 'name' in palette ? palette.name : key;
}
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

function StudioTheme() {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark');
  return <Button variant="ghost" size="icon" className="studio-theme" aria-label={`Switch studio to ${dark ? 'light' : 'dark'} mode`}
    onClick={() => {
      const theme = dark ? 'light' : 'dark';
      document.documentElement.dataset.theme = theme;
      try { localStorage.setItem('studio-theme', theme); } catch { /* Session only. */ }
      setDark(!dark);
    }}>
    {dark ? <Sun/> : <Moon/>}
  </Button>;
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
    <div>
      <Label htmlFor={key}>{label}</Label>
      <Input id={key} dir="auto" value={cover[key]} maxLength={key === 'topic' ? 28 : 48}
        placeholder="Optional" onChange={e => update({ [key]: e.target.value })}/>
    </div>
  );
  return <>
    <header>
      <h1><Mark/>Post studio</h1>
      <StudioTheme/>
      <Button className="download" onClick={download} disabled={!!notice}><Download/>Download PNG</Button>
    </header>
    <main>
      <div className="workspace">
        <div className="toolbar">
          <div className="format">
            <Select value={cover.format} onValueChange={format => update({ format: format as Cover['format'] })}>
              <SelectTrigger aria-label="Format"><SelectValue/></SelectTrigger>
              <SelectContent>
                {sizes.map(s => <SelectItem value={s} key={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
            <span>{w} × {h}</span>
          </div>
          <Toggle className="flip" variant="outline" pressed={cover.flip} onPressedChange={flip => update({ flip })}><Flip/>Swap sides</Toggle>
        </div>
        <div className="proof" style={{ aspectRatio: `${w}/${h}` }}>
          <canvas ref={preview} role="img" aria-label={`${cover.design}, ${paletteName(cover.palette)} ${cover.tone}: ${cover.headline}`}/>
        </div>
        <fieldset className="picker">
          <legend>Design</legend>
          <ToggleGroup type="single" aria-label="Design" className="designs" value={cover.design}
            onValueChange={design => design && update({ design: design as Cover['design'] })}>
            {designs.map(design => <ToggleGroupItem key={design} value={design}>
              <Thumbnail cover={{ ...cover, design }}/>{design}
            </ToggleGroupItem>)}
          </ToggleGroup>
        </fieldset>
      </div>
      <div className="controls">
        <fieldset className="copy">
          <legend>Post text</legend>
          <Label htmlFor="headline">Headline</Label>
          <Textarea id="headline" dir="auto" rows={3} value={cover.headline} onChange={e => update({ headline: e.target.value })} aria-describedby="notice"/>
          <p id="notice" role="status">{notice}</p>
          {field('topic', 'Topic')}
          {field('byline', 'Byline')}
        </fieldset>
        <fieldset>
          <legend>Palette <span>{paletteName(cover.palette)}</span></legend>
          <ToggleGroup type="single" aria-label="Palette" className="swatches" spacing={1} value={cover.palette}
            onValueChange={palette => palette && update({ palette: palette as Cover['palette'] })}>
            {palettes.map(palette => {
              const choice = colors[palette];
              const [background, color] = choice[cover.tone];
              const label = paletteName(palette);
              return <ToggleGroupItem key={palette} value={palette} title={label} aria-label={label}
                className={'glass' in choice ? 'prism-swatch' : undefined} style={{ background, color }}>
                {'glass' in choice ? <>
                  <svg viewBox="0 0 100 150" preserveAspectRatio="none" aria-hidden="true">
                    {choice.glass[cover.tone].map(({ path, fill }) => <path key={path} d={path} fill={fill} stroke={fill} strokeWidth="2"/>)}
                  </svg>
                  {label}
                </> : <Mark/>}
              </ToggleGroupItem>;
            })}
          </ToggleGroup>
          <ToggleGroup type="single" aria-label="Cover tone" className="options" value={cover.tone}
            onValueChange={tone => tone && update({ tone: tone as Cover['tone'] })}>
            {['dark', 'light'].map(tone => <ToggleGroupItem key={tone} value={tone}>{tone}</ToggleGroupItem>)}
          </ToggleGroup>
        </fieldset>
        <fieldset>
          <legend>Headline type</legend>
          <ToggleGroup type="single" aria-label="Headline type" className="options faces" value={cover.face}
            onValueChange={face => face && update({ face: face as Cover['face'] })}>
            {['Outfit', 'Bitcount'].map(face => <ToggleGroupItem key={face} value={face}>{face}</ToggleGroupItem>)}
          </ToggleGroup>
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
