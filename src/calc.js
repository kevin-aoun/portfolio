// The chip calculator: pick a model and how many people use it, and the stage shows the chips that takes.
// Every number comes from src/data/chips.json, which scripts/business-case.py writes from the same model as the
// workbook, in this order: each model, then each number of people. The first half also runs at build time.
import chips from './data/chips.json' with { type: 'json' };

export const MODELS = ['Small', 'Medium', 'Large'];
export const PEOPLE = [...new Set(chips.map((c) => c.people))];
export const START = [1, 1]; // the workbook opens on the same case
const SCALE = { L40S: 0.6, 'RTX PRO 6000': 0.75, H100: 0.9, H200: 1.1 }; // how big each is drawn: illustrative, not to scale

const usd = (n) => `$${n.toLocaleString('en-US')}`;
export const pick = (m, p) => chips[m * PEOPLE.length + p];
export const answer = (m, p) => {
  const c = pick(m, p);
  return {
    chip: `${c.gpus} × ${c.gpu}`,
    cost: `${usd(c.monthly)} a month`,
    range: `${usd(c.low)} to ${usd(c.high)} if one assumption is off`,
  };
};

// `show` hands the stage how many chips to draw and how big.
export function initCalc(show) {
  const el = document.querySelector('#chip');
  const at = (name) => Number(el.querySelector(`[name="${name}"]:checked`).value);
  const update = () => {
    const m = at('chip-model'), p = at('chip-people'), a = answer(m, p), c = pick(m, p);
    for (const k of Object.keys(a)) el.querySelector(`[data-c="${k}"]`).textContent = a[k];
    show(c.gpus, SCALE[c.gpu]);
  };
  el.addEventListener('change', update);
  update(); // a reload can restore an earlier choice
}
