import { useEffect, useRef, useState } from 'react';
import Autoplay from 'embla-carousel-autoplay';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '@/components/ui/carousel';
import { copy, type Lang } from '../content';
import { choose, useChoice } from '../lib/choice';

export function Offers({ lang }: { lang: Lang }) {
  const { offer: { options, aside, previous, next }, cta, nav, dir } = copy[lang];
  const slides = [...options, aside];
  const { offerPlaying, offer } = useChoice();
  const [plugins] = useState(() => [Autoplay({ delay: 6000, playOnInit: false })]);
  const [autoplay] = plugins;
  const [api, setApi] = useState<CarouselApi>();
  const [shown, setShown] = useState(0);
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [manual, setManual] = useState(false);
  const playing = offerPlaying && !offer && !hover && !focused && !manual;
  const dots = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!api) return;
    const follow = () => {
      const i = api.selectedScrollSnap();
      setShown(i);
      // Browsing is not a choice. Only the CTA commits a path to the rest of the page.
      if (!autoplay.isPlaying()) setManual(true);
    };
    api.on('select', follow);
    return () => { api.off('select', follow); };
  }, [api, autoplay]);

  useEffect(() => {
    if (api && offer) api.scrollTo(options.findIndex((o) => o.id === offer), true);
  }, [api, offer, options]);

  useEffect(() => {
    if (!api) return;
    if (!offerPlaying) setManual(false);
    const sync = () => {
      if (playing) autoplay.play();
      else autoplay.stop();
    };
    sync();
    api.on('reInit', sync);
    return () => { api.off('reInit', sync); autoplay.stop(); };
  }, [api, autoplay, offerPlaying, playing]);

  function pick(i: number, instant: boolean) {
    autoplay.stop();
    setManual(true);
    api?.scrollTo(i, instant);
  }
  const adjacent = (step: number) => (shown + step + slides.length) % slides.length;
  const selected = slides[shown].id;

  return (
    <Carousel className="offer-deck" aria-labelledby="offer-title" setApi={setApi} plugins={plugins}
      opts={{ direction: dir, loop: true, duration: 20, breakpoints: { '(prefers-reduced-motion: reduce)': { duration: 0 } } }}
      onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHover(true); }}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setFocused(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
      <div className="offer-controls" role="group" aria-labelledby="offer-title"
        onKeyDown={(e) => {
          if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
          e.preventDefault();
          const i = adjacent((e.key === 'ArrowRight') !== (dir === 'rtl') ? 1 : -1);
          (dots.current!.children[i] as HTMLButtonElement).focus({ preventScroll: true });
          pick(i, true);
        }}>
        <button type="button" aria-label={previous} onClick={(e) => pick(adjacent(-1), e.detail === 0)}><ArrowLeft /></button>
        <div ref={dots} className="offer-dots">
          {slides.map(({ topic }, i) => (
            <button key={topic} type="button" aria-label={topic} aria-current={shown === i} aria-controls="offer-slides"
              onClick={(e) => pick(i, e.detail === 0)} />
          ))}
        </div>
        <button type="button" aria-label={next} onClick={(e) => pick(adjacent(1), e.detail === 0)}><ArrowRight /></button>
      </div>
      <CarouselContent id="offer-slides" aria-live={playing ? 'off' : 'polite'}>
        {slides.map(({ topic, question, me }, i) => (
          <CarouselItem key={topic} className="offer-slide" aria-hidden={api && shown !== i}>
            <h3><q>{question}</q></h3>
            <p>{me}</p>
          </CarouselItem>
        ))}
      </CarouselContent>
      <div className="open-call">
        {selected === null ? (
          <Button type="button" variant="cta" size="cta" disabled>{nav.call}</Button>
        ) : (
          <Button asChild variant="cta" size="cta"><a href="#time" onClick={() => {
            autoplay.stop();
            choose({ offer: selected });
          }}>{cta.offer}</a></Button>
        )}
      </div>
    </Carousel>
  );
}
