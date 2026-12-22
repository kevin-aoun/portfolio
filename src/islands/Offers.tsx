// The offer as a flowchart: three situations in the buyer's words with what Kevin does about each; dotted lines
// bring all three to one question, and that one splits into yes and no. Picking a card opens its path in "How a project usually goes" and goes
// into the booking's note. Its parts come on one by one (data-step, story.ts). On phones the cards are a
// carousel, one filling the screen with the other two at its edges: the scroll turns it, and so does a swipe.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { copy, type Lang } from '../content';
import { choose, useChoice } from '../lib/choice';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '@/components/ui/carousel';
import { Pixels } from '../sections/Pixels';

const DOT = 14; // from one dot to the next, px
type Point = [number, number];

// A line of dots through the points, its corners rounded. pathLength makes the dots fit it exactly, so they meet
// cleanly where lines join; they flow along it (story.css).
function Dots({ points }: { points: Point[] }) {
  const r = 18;
  let d = `M${points[0]}`, length = 0;
  points.slice(1).forEach(([x, y], i) => {
    const [px, py] = points[i], next = points[i + 2], run = Math.hypot(x - px, y - py);
    length += run;
    if (!next) { d += `L${x} ${y}`; return; }
    const k = Math.min(r, run / 2, Math.hypot(next[0] - x, next[1] - y) / 2);
    d += `L${x - Math.sign(x - px) * k} ${y - Math.sign(y - py) * k}Q${x} ${y} ${x + Math.sign(next[0] - x) * k} ${y + Math.sign(next[1] - y) * k}`;
    length -= 0.43 * k; // a rounded corner is a little shorter than a square one
  });
  return <path d={d} pathLength={Math.max(1, Math.round(length / DOT)) * DOT} strokeDasharray={`0 ${DOT}`} />;
}
// The head: five dots in a V, its tip at (x, y).
const Head = ({ x, y }: { x: number; y: number }) => <g>{[-2, -1, 0, 1, 2].map((i) => <circle key={i} cx={x + i * 10} cy={y - Math.abs(i) * 10} r="4.5" />)}</g>;

// A drawing that knows its size on screen, so the dots keep theirs.
function Lines({ className, draw }: { className: string; draw: (w: number, h: number) => ReactNode }) {
  const el = useRef<SVGSVGElement>(null), [{ w, h }, setSize] = useState({ w: 1280, h: 84 });
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => { const { width, height } = e.contentRect; if (width && height) setSize({ w: width, h: height }); });
    ro.observe(el.current!);
    return () => ro.disconnect();
  }, []);
  return <svg ref={el} className={`links ${className}`} aria-hidden="true">{draw(w, h)}</svg>;
}
// All three cards to one point. On a phone they are a carousel, so a single line comes down from it.
const join = (w: number, h: number) => {
  const mid = w / 2, tip = h - 8, y = h * 0.42;
  return <>
    {w >= 700 && <>
      <Dots points={[[w / 6, 10], [w / 6, y], [mid - DOT, y]]} />
      <Dots points={[[(5 * w) / 6, 10], [(5 * w) / 6, y], [mid + DOT, y]]} />
    </>}
    <Dots points={[[mid, 10], [mid, tip - 6]]} />
    <Head x={mid} y={tip} />
  </>;
};
// The question to its two answers.
const fork = (w: number, h: number) => {
  const mid = w / 2, tip = h - 8, y = h * 0.36, [yes, no] = w >= 700 ? [w / 3, (2 * w) / 3] : [w / 4, (3 * w) / 4];
  return <>
    <Dots points={[[mid, 8], [mid, y]]} />
    <Dots points={[[mid - DOT, y], [yes, y], [yes, tip - 6]]} />
    <Dots points={[[mid + DOT, y], [no, y], [no, tip - 6]]} />
    <Head x={yes} y={tip} /><Head x={no} y={tip} />
  </>;
};

const PHONE = '(max-width: 900px)';

export function Offers({ lang }: { lang: Lang }) {
  const t = copy[lang], { offer, card } = useChoice();
  const [api, setApi] = useState<CarouselApi>(), [shown, setShown] = useState(0);
  useEffect(() => {
    if (!api) return;
    const seen = () => setShown(api.selectedScrollSnap());
    api.on('select', seen);
    return () => { api.off('select', seen); };
  }, [api]);
  useEffect(() => { api?.scrollTo(card); }, [api, card]); // the story has reached this card
  return (
    <>
      <Carousel className="cards" aria-label={t.offer.title} setApi={setApi} opts={{ active: false, loop: true, align: 'center', direction: t.dir, breakpoints: { [PHONE]: { active: true } } }}>
        <CarouselContent className="offers">
          {t.offer.options.map((o, i) => (
            <CarouselItem key={o.id} className="offer-slot" data-step={i} data-shown={shown === i}>
              {/* A card at the edge comes to the middle first; the one in the middle is picked. */}
              <button type="button" className="offer" aria-pressed={offer === o.id}
                onFocus={(e) => { if (e.target.matches(':focus-visible')) api?.scrollTo(i); }}
                onClick={(e) => {
                  // detail 0: a press from the keyboard or a screen reader, which picks the card wherever it is.
                  if (e.detail > 0 && matchMedia(PHONE).matches && shown !== i) { api?.scrollTo(i); return; }
                  api?.scrollTo(i);
                  choose({ offer: offer === o.id ? null : o.id });
                }}>
                <Pixels name={o.icon} />
                <span className="offer-you">{o.you}</span>
                <span className="offer-me">{o.me}</span>
              </button>
            </CarouselItem>
          ))}
        </CarouselContent>
        <div className="card-dots" aria-hidden="true">{t.offer.options.map((o, i) => <i key={o.id} data-shown={shown === i} />)}</div>
      </Carousel>
      <div className="answers" data-step={3}>
        <Lines className="join" draw={join} />
        <p className="ask">{t.offer.ask}</p>
        <Lines className="split-lines" draw={fork} />
        <div className="verdict">
          <div className="answer answer-yes">
            <p className="verdict-say">{t.offer.yes}</p>
            <Button asChild variant="cta" size="cta"><a href="#contact">{t.cta.offer}</a></Button>
          </div>
          <div className="answer">
            <p className="verdict-say">{t.offer.no}</p>
            <p>{t.offer.noText}</p>
            <p className="answer-then">{t.offer.noThen}</p>
          </div>
        </div>
      </div>
    </>
  );
}
