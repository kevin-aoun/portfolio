import { Fragment } from 'react';
import { copy, type Lang } from '../content';
import { useChoice } from '../lib/choice';
import { Button } from '@/components/ui/button';

export function Process({ lang }: { lang: Lang }) {
  const { process: { steps }, cta } = copy[lang];
  const { stage } = useChoice();
  const current = Math.min(steps.length - 1, Math.floor(stage * steps.length));
  return (
    <div className="process">
      <div className="flow" aria-hidden="true">
        {steps.map(({ title }, i) => (
          <Fragment key={title}>
            {i > 0 && <svg viewBox="0 0 60 16" data-on={i <= current}>
              <path d="M1 8H58m-7-7 7 7-7 7" />
              <path d="M1 8H58m-7-7 7 7-7 7" pathLength="1" />
            </svg>}
            <span data-on={i <= current} data-now={i === current}>{String(i + 1).padStart(2, '0')}</span>
          </Fragment>
        ))}
      </div>
      <ol className="steps">
        {steps.map((s, i) => (
          <li key={s.title} data-on={i <= current} data-now={i === current} aria-current={i === current ? 'step' : undefined}>
            <p className="step-title">{s.title}</p>
            <p className="step-text">{s.text}</p>
          </li>
        ))}
      </ol>
      <Button asChild variant="cta" size="cta"><a href="#contact">{cta.process}</a></Button>
    </div>
  );
}
