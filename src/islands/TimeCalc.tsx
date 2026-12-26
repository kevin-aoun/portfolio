import { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { copy, type Lang } from '../content';
import { choose, useChoice } from '../lib/choice';

const examples = {
  bill: { first: 1000, second: 12, firstMax: 999999, secondMax: 60, step: 100 },
  plan: { first: 3, second: 6, firstMax: 100, secondMax: 104, step: 1 },
  build: { first: 3, second: 5, firstMax: 100, secondMax: 40, step: 1 },
};
const format = new Intl.NumberFormat('en-US');

// Keep a single row even for a large team. The input carries the exact count for assistive tech.
function Crew({ people }: { people: number }) {
  const shown = Math.min(people, 8);
  return (
    <div className="cost-crew" aria-hidden="true">
      {Array.from({ length: shown }, (_, i) => (
        <svg key={i} viewBox="0 0 12 12" fill="currentColor">
          <path d="M4 0h4v4H4zM2 5h8v4H8v3H7V9H5v3H4V9H2z" />
        </svg>
      ))}
      {people > shown && <bdi dir="ltr">+{people - shown}</bdi>}
    </div>
  );
}

type FieldProps = { lang: Lang; label: string; value: number; max: number; step: number; change: (n: number) => void };

function Quantity({ lang, label, value, max, step, change }: FieldProps) {
  const { less, more } = copy[lang].time;
  // Allow an empty field while replacing a number without committing invalid input to the booking.
  const [editing, setEditing] = useState<string | null>(null);
  const adjust = (delta: number) => change(Math.min(max, Math.max(1, value + delta)));
  return (
    <div className="quantity">
      <span>{label}</span>
      <div className="quantity-controls">
        <button type="button" disabled={value <= 1} aria-label={`${less}: ${label}`} onClick={() => adjust(-step)}><Minus /></button>
        <input dir="ltr" type="text" inputMode="numeric" role="spinbutton" aria-label={label} aria-valuemin={1} aria-valuemax={max} aria-valuenow={value}
          value={editing ?? value} onFocus={(e) => e.target.select()} onBlur={() => setEditing(null)}
          onChange={(e) => {
            const digits = e.target.value.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));
            if (!/^\d*$/.test(digits) || Number(digits) > max) return;
            setEditing(digits);
            if (Number(digits) > 0) change(Number(digits));
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur();
            if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
            e.preventDefault();
            setEditing(null);
            adjust(e.key === 'ArrowUp' ? step : -step);
          }} />
        <button type="button" disabled={value >= max} aria-label={`${more}: ${label}`} onClick={() => adjust(step)}><Plus /></button>
      </div>
    </div>
  );
}

export function TimeCalc({ lang }: { lang: Lang }) {
  const { offer, estimate } = useChoice();
  const path = offer ?? 'build', t = copy[lang].time, topic = t[path];
  const example = examples[path];
  const { first, second } = estimate ?? example;
  const total = first * second * (path === 'build' ? 48 : 1);
  return (
    <div className="cost" data-path={path}>
      <div role="status" aria-atomic="true">
        <h2 className="cost-result"><bdi dir="ltr">{path === 'bill' && '$'}{format.format(total)}</bdi>{path !== 'bill' && <> <span>{topic.unit(total)}</span></>}</h2>
        <p className="cost-context">{topic.context} <mark>{topic.urgency}</mark></p>
      </div>
      {path === 'build' && <Crew people={first} />}
      <div className="cost-inputs" key={path}>
        <Quantity lang={lang} label={topic.first} value={first} max={example.firstMax} step={example.step}
          change={(n) => choose({ estimate: { first: n, second } })} />
        <Quantity lang={lang} label={topic.second} value={second} max={example.secondMax} step={1}
          change={(n) => choose({ estimate: { first, second: n } })} />
      </div>
      <p className="cost-example" data-edited={!!estimate}>{t.example}</p>
      <div className="open-call"><Button asChild variant="cta" size="cta"><a href="#contact">{topic.action}</a></Button></div>
      <a className="cost-change" href="#offer">{t.change}</a>
    </div>
  );
}
