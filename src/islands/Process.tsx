// How a project usually goes, told one step at a time with the scroll while the robot beside it is put together: a
// flowchart on wide screens, a line of steps on phones (the newest open, the rest only named). Screen readers and
// pages without JavaScript get the list everywhere.
import { useEffect, useRef, useState, type ComponentType } from 'react';
import { copy, type Lang, type OfferId } from '../content';
import { choose, useChoice } from '../lib/choice';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type Flowchart from './ProcessFlow';

const H = 124; // a step's height in the flowchart

export function Process({ lang }: { lang: Lang }) {
  const t = copy[lang].process, rtl = copy[lang].dir === 'rtl';
  const { offer, stage } = useChoice();
  const tab: OfferId = offer ?? 'build', steps = t.paths[tab];
  const reached = Math.min(steps.length - 1, Math.floor(stage * steps.length)); // the newest step at this point of the scroll
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 720, gapY: 48 });
  const [Flow, setFlow] = useState<ComponentType<React.ComponentProps<typeof Flowchart>> | null>(null);
  useEffect(() => {
    let asked = false;
    // The box has no width on a phone, where it is not shown, so phones never load React Flow.
    const ro = new ResizeObserver(([e]) => {
      const width = Math.floor(e.contentRect.width);
      if (!width) return;
      setSize({ width, gapY: innerHeight <= 800 ? 34 : 48 });
      if (!asked) { asked = true; import('./ProcessFlow').then((m) => setFlow(() => m.default)); }
    });
    ro.observe(box.current!);
    return () => ro.disconnect();
  }, []);
  const height = Math.ceil(steps.length / 2) * (H + size.gapY) - size.gapY;

  return (
    <Tabs className="process block" value={tab} onValueChange={(v) => choose({ offer: v as OfferId })} dir={rtl ? 'rtl' : 'ltr'}>
        <TabsList className="tabs" aria-label={t.pick}>
          {(Object.keys(t.tabs) as OfferId[]).map((id) => <TabsTrigger key={id} value={id} className="tab">{t.tabs[id]}</TabsTrigger>)}
        </TabsList>
      <TabsContent value={tab}>
      <div ref={box} className="flow" dir="ltr" aria-hidden="true" style={{ height }}>
        {Flow && <Flow key={tab} steps={steps} reached={reached} rtl={rtl} height={height} H={H} {...size} />}
      </div>
      <ol className="steps">
        {steps.map((s, i) => <li key={s.title} data-on={i <= reached} data-now={i === reached}><p className="step-title">{s.title}</p><p className="step-text">{s.text}</p></li>)}
      </ol>
      </TabsContent>
      <Button asChild variant="cta" size="cta"><a href="#contact">{copy[lang].cta.process}</a></Button>
    </Tabs>
  );
}
