// The offer as a flowchart: three situations in the buyer's words with what Kevin does about each, and dotted arrows
// that run from them down to the two answers. Picking a card opens its path in "How a project usually goes" and goes
// into the booking's note. Its parts come on one by one (data-step, story.ts). On phones the cards are a
// carousel, one filling the screen with the other two at its edges: the scroll turns it, and so does a swipe.
import { useEffect, useRef, useState } from 'react';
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

function Arrows() {
  const el = useRef<SVGSVGElement>(null), [{ w, h }, setSize] = useState({ w: 1280, h: 128 });
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => { const { width, height } = e.contentRect; if (width && height) setSize({ w: width, h: height }); });
    ro.observe(el.current!);
    return () => ro.disconnect();
  }, []);
  const top = 12, tip = h - 8, mid = w / 2, phone = w < 700, y = phone ? top + (tip - top) * 0.36 : h * 0.42;
  // On a wide screen every stem and arrow is a sixth of the width from the next; on a phone the cards are a column.
  const [yes, no] = phone ? [w / 4, (3 * w) / 4] : [w / 3, (2 * w) / 3];
  return (
    <svg ref={el} className="links" aria-hidden="true">
      {phone ? <>
        <Dots points={[[mid, top], [mid, y]]} />
        <Dots points={[[mid - DOT, y], [yes, y], [yes, tip - 6]]} />
        <Dots points={[[mid + DOT, y], [no, y], [no, tip - 6]]} />
      </> : <>
        <Dots points={[[w / 6, top], [w / 6, y], [yes, y], [yes, tip - 6]]} />
        <Dots points={[[(5 * w) / 6, top], [(5 * w) / 6, y], [no, y], [no, tip - 6]]} />
        <Dots points={[[mid, top], [mid, y]]} />
        <Dots points={[[mid - DOT, y], [yes + DOT, y]]} />
        <Dots points={[[mid + DOT, y], [no - DOT, y]]} />
      </>}
      <Head x={yes} y={tip} /><Head x={no} y={tip} />
    </svg>
  );
}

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
              <button type="button" className="offer" aria-pressed={offer === o.id} onClick={() => (matchMedia(PHONE).matches && shown !== i ? api?.scrollTo(i) : choose({ offer: offer === o.id ? null : o.id }))}>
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
        <Arrows />
        <div className="verdict">
          <div className="answer answer-yes">
            <p className="verdict-say">{t.offer.yes}</p>
            <Button asChild variant="cta" size="cta"><a href="#contact">{t.cta.offer}</a></Button>
          </div>
          <div className="answer">
            <p className="verdict-say">{t.offer.no}</p>
            <p>{t.offer.noText}</p>
          </div>
        </div>
      </div>
    </>
  );
}
