// On the sample plan: the invented law firm's numbers, live. Every figure comes from src/data/chips.json, which
// scripts/business-case.py writes from the same model as the workbook, in this order: each model, then each number
// of people.
import { useState } from 'react';
import chips from '../data/chips.json';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

const MODELS = ['Small', 'Medium', 'Large'], PEOPLE = [...new Set(chips.map((c) => c.people))];
const usd = (n: number) => `$${n.toLocaleString('en-US')}`;

export function GpuCalc() {
  const [m, setM] = useState(1), [p, setP] = useState(1); // the workbook opens on the same case
  const c = chips[m * PEOPLE.length + p];
  const row = (id: string, label: string, list: string[], at: number, set: (n: number) => void) => (
    <div className="pick">
      <p id={id}>{label}</p>
      <ToggleGroup type="single" value={String(at)} onValueChange={(v) => v && set(Number(v))} aria-labelledby={id} className="pick-row">
        {list.map((x, i) => <ToggleGroupItem key={x} value={String(i)} className="pick-item">{x}</ToggleGroupItem>)}
      </ToggleGroup>
    </div>
  );
  return (
    <div className="calc">
      {row('gpu-model', 'Size of the AI model', MODELS, m, setM)}
      {row('gpu-people', 'People using it', PEOPLE.map((n) => n.toLocaleString('en-US')), p, setP)}
      <p className="calc-answer" role="status"><strong>{c.gpus} × {c.gpu}</strong> <span>{usd(c.monthly)} a month</span></p>
      <p className="calc-sum">{usd(c.low)} to {usd(c.high)} if one assumption is off. Rented day and night, at list prices from December 2026.</p>
    </div>
  );
}
