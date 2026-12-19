// The flowcharts' arrows (the offer and the map): drawn from each box's layout box, so the boxes' own motion
// never bends them, between the ids in the chart's data-arrows. An arrow comes on with the box it points to.
// Phones show one box at a time, so they get none.
const phoneQ = matchMedia('(max-width: 900px), (max-width: 1000px) and (max-height: 500px)');
const NS = 'http://www.w3.org/2000/svg';

// Where `el` sits inside `flow`, by offsets: transforms (the parts' entrances) do not count.
function box(el, flow) {
  let x = 0, y = 0, n = el;
  while (n && n !== flow) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight, wide: el.hasAttribute('data-wide') };
}

// Down from a's bottom, across halfway, down into b's top. A box that spans the chart (data-wide) sends its
// arrows from near its left edge, straight down into a box under that edge.
function path(a, b, head) {
  const x1 = a.wide ? a.x + 48 : a.x + a.w / 2;
  const x2 = a.wide && (b.wide || Math.abs(b.x - a.x) < 8) ? b.x + 48 : b.x + b.w / 2;
  const y1 = a.y + a.h + 4, y2 = b.y - 4, m = (y1 + y2) / 2;
  const r = Math.min(10, Math.abs(x2 - x1) / 2), d = Math.sign(x2 - x1);
  const bend = Math.abs(x2 - x1) < 2 ? '' : `V${m - r}Q${x1} ${m} ${x1 + d * r} ${m}H${x2 - d * r}Q${x2} ${m} ${x2} ${m + r}`;
  return `M${x1} ${y1}${bend}V${y2}${head ? `M${x2 - 6} ${y2 - 7}L${x2} ${y2}L${x2 + 6} ${y2 - 7}` : ''}`;
}

export function initFlows() {
  const flows = [...document.querySelectorAll('.flow[data-arrows]')].map((flow) => ({ flow, svg: flow.querySelector('.arrows'), pairs: JSON.parse(flow.dataset.arrows) }));
  // A target counts as on with the part it belongs to (story.js switches parts on).
  const isOn = (id) => !!document.getElementById(id)?.closest('[data-step]')?.classList.contains('on');
  const states = () => flows.forEach(({ svg }) => svg.querySelectorAll('path').forEach((p) => p.classList.toggle('on', isOn(p.dataset.to))));
  const draw = () => {
    for (const { flow, svg, pairs } of flows) {
      svg.replaceChildren();
      if (phoneQ.matches) continue;
      const seen = new Set();
      for (const [a, b] of pairs) {
        const el = document.createElementNS(NS, 'path');
        // Arrows that meet at one box share one head.
        el.setAttribute('d', path(box(document.getElementById(a), flow), box(document.getElementById(b), flow), !seen.has(b)));
        el.dataset.to = b;
        seen.add(b);
        svg.append(el);
      }
    }
    states();
  };
  for (const { flow } of flows) new MutationObserver(states).observe(flow, { subtree: true, attributes: true, attributeFilter: ['class'] });
  let t = 0;
  addEventListener('resize', () => { clearTimeout(t); t = setTimeout(draw, 120); });
  document.fonts?.ready.then(draw);
  draw();
}
