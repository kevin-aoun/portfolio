// The hated task, felt rather than counted: tap the people stuck with it, drag how much of their week it eats, and
// watch it eat a year, week by week, until a date. The year is 48 work weeks of 40 hours, four to a month. It says
// what the task takes, never how much of it AI would save.
import { copy, type Lang } from '../content';
import { choose, useChoice } from '../lib/choice';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Pixels } from '../sections/Pixels';

const CREW = [1, 2, 3, 4, 5, 6, 7, 8];

export function TimeCalc({ lang }: { lang: Lang }) {
  const t = copy[lang].time, dir = copy[lang].dir, { people, hours, counted } = useChoice();
  const weeks = Math.max(1, Math.round((people * hours * 48) / 40));
  return (
    <div className="calc">
      <div className="ask-row">
        <p id="calc-who">{t.people}</p>
        <ToggleGroup type="single" dir={dir} value={String(people)} onValueChange={(v) => v && choose({ people: Number(v), counted: true })} aria-labelledby="calc-who" className="crew">
          {CREW.map((n) => <ToggleGroupItem key={n} value={String(n)} className="mate" data-in={n <= people} aria-label={String(n)}><Pixels name="person" /></ToggleGroupItem>)}
        </ToggleGroup>
      </div>
      <div className="ask-row">
        <p>{t.hours} <span className="ask-now">{t.each(hours)}</span></p>
        <Slider dir={dir} min={1} max={20} step={1} value={[hours]} onValueChange={([h]) => choose({ hours: h, counted: true })} aria-label={t.hours} aria-valuetext={t.each(hours)} className="bite" />
      </div>
      {/* The weeks are crossed off one after another as the screen comes up, then follow the hand. */}
      <div className="year" data-live={counted} aria-hidden="true">
        {t.months.map((m, i) => (
          <div key={m}>
            {[0, 1, 2, 3].map((k) => <i key={k} data-gone={i * 4 + k < weeks} style={{ '--i': i * 4 + k } as React.CSSProperties} />)}
            <span>{t.short[i]}</span>
          </div>
        ))}
      </div>
      <div role="status">
        <p className="gone">{t.gone(weeks)}</p>
        <p className="gone-note">{t.again} <span className="wide">{t.note(weeks)}</span></p>
      </div>
      <Button asChild variant="cta" size="cta"><a href="#contact">{copy[lang].cta.time}</a></Button>
    </div>
  );
}
