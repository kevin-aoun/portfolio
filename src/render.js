// Renders the content into static HTML at build time (see vite.config.js), so the page reads fully
// without JavaScript; main.js adds the 3D stage and the motion on top.
import { person, open, offer, work, chip, together } from './content.js';
import { answer, MODELS, PEOPLE, START } from './calc.js';
import { MARK_PATH } from './footer/mark.js';
export { projectsSection, thinkSection, contactSection, footer } from './sections/render.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ext = (href) => (href.startsWith('http') ? ' target="_blank" rel="noopener"' : '');

const sun = '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
const moon = '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.4 8.4 0 1 0 10.8 10.8Z"/></svg>';

export const header = () => `
<header class="bar">
  <a class="wordmark" href="#top" aria-label="${person.name}, back to the top"><svg class="mark" viewBox="264.6 78.6 793 983.9" aria-hidden="true"><path d="${MARK_PATH}"/></svg><span class="full">${person.name}</span></a>
  <nav aria-label="Sections"><a class="bar-do" href="#offer">What I do</a><a href="#projects">Projects</a><a href="#contact">Contact</a><a class="bar-call" href="${person.call}"${ext(person.call)}>Book a call</a></nav>
  <button class="theme" type="button" aria-label="Switch to light theme">${sun}${moon}</button>
</header>`;

// The panels live in the sticky stage and are moved by the scroll timeline; without JavaScript they simply stack
// and read in order. Parts marked data-step come on one after another with the scroll (story.js), those with the
// same number together.
const call = () => `<a class="btn btn-cta" href="${person.call}"${ext(person.call)}>Book a call</a>`;

const openPanel = () => `
<article class="panel open-panel" id="open" data-side="center">
  <p class="open-name">${esc(person.name)}, ${esc(person.role)}</p>
  <h1 class="open-title">${esc(open.title)}</h1>
  <p class="open-text">${esc(open.text)}</p>
  <p class="open-call"><a class="btn btn-cta open-go" href="#offer">${esc(open.go)}&nbsp;<span aria-hidden="true">&#8595;</span></a></p>
</article>`;

// The offer's icons: 12 × 12 pixels each, drawn in the palette's ink like the rest of the page.
const ICONS = {
  bill: ['..XXXXXXXX..', '..X......X..', '..X.XXXX.X..', '..X......X..', '..X.XX...X..', '..X......X..', '..X.XXXX.X..', '..X......X..', '..X...XX.X..', '..X......X..', '..X.XX.X.X..', '..XX.XX.XX..'],
  route: ['......XXXXX.', '......XXXXX.', '......XXXXX.', '......X.....', '......X.....', '...XXXX.....', '...X........', '...X........', '...XXXXX....', '.......X....', '..XXXXXX....', '..X.........'],
  hammer: ['.XXXXXXX....', 'XXXXXXXXX...', 'XXXXXXXXXX..', 'XXXXXXXXX...', '....XX......', '....XX......', '....XX......', '....XX......', '....XX......', '....XX......', '....XX......', '....XX......'],
};
const pixels = (name) => `<svg class="px" viewBox="0 0 12 12" aria-hidden="true">${ICONS[name].flatMap((r, y) => [...r].map((c, x) => (c === 'X' ? `<rect x="${x}" y="${y}" width="1" height="1"/>` : ''))).join('')}</svg>`;

// The offer as a flowchart: the three cards lead to one question, the question to three answers (flow.js draws
// the arrows between the ids in data-arrows).
const offerArrows = [...offer.options.map((_, i) => [`o${i + 1}`, 'ask']), ...offer.ends.map((e) => ['ask', `end-${e.id}`])];
const offerPanel = () => `
<article class="panel offer-panel" id="offer" data-side="center">
  <h2 class="ptitle">${esc(offer.title)}</h2>
  <div class="flow" data-arrows='${JSON.stringify(offerArrows)}'>
    <svg class="arrows" aria-hidden="true"></svg>
    <ol class="offers">${offer.options.map((o, i) => `
      <li id="o${i + 1}" data-step="${i}"><span class="offer-n" aria-hidden="true">${i + 1}</span>${pixels(o.icon)}<h3>${esc(o.you)}</h3><p>${esc(o.me)}</p></li>`).join('')}
    </ol>
    <div class="verdict">
      <p class="ask" id="ask" data-step="3">${esc(offer.ask)}</p>
      <ul class="ends" data-step="4">${offer.ends.map((e) => `
        <li id="end-${e.id}"><span>${esc(e.label)}</span>${e.text ? `<strong>${esc(e.text)}</strong>` : call()}</li>`).join('')}
      </ul>
    </div>
  </div>
</article>`;

// Over the finished board: each place's mark, large, with one line of what came of it.
const workPanel = () => `
<article class="panel work-panel" id="work" data-side="left">
  <h2 class="ptitle">${esc(work.title)}</h2>
  <ul class="jobs">${work.places.map((p) => `
    <li><span class="job-logo" role="img" aria-label="${esc(p.name)}" style="--logo:url('/${p.logo}');--ratio:${p.ratio}"></span><p>${esc(p.line)}</p></li>`).join('')}
  </ul>
  <p class="work-note">${esc(work.note)}</p>
</article>`;

// The chip calculator: two rows of choices and one answer (calc.js), then the sample files.
const choice = (name, legend, list, at) => `
  <fieldset class="pick"><legend>${legend}</legend><div>${list.map((x, i) => `<label><input type="radio" name="${name}" value="${i}"${i === at ? ' checked' : ''}><span>${esc(x)}</span></label>`).join('')}</div></fieldset>`;
const chipPanel = () => {
  const a = answer(...START);
  return `
<article class="panel chip-panel" id="chip" data-side="right">
  <h2 class="ptitle">${esc(chip.title)}</h2>
  <p class="ptext">${esc(chip.text)}</p>
  ${choice('chip-model', 'Size of the AI model', MODELS, START[0])}
  ${choice('chip-people', 'People using it', PEOPLE.map((n) => n.toLocaleString('en-US')), START[1])}
  <p class="chip-answer" role="status"><strong data-c="chip">${esc(a.chip)}</strong> <span data-c="cost">${esc(a.cost)}</span> <span class="chip-range" data-c="range">${esc(a.range)}</span></p>
  <p class="chip-files"><a class="btn btn-solid" href="/${chip.file}" download>${esc(chip.sheet)}</a> <a class="btn" href="${chip.planHref}">${esc(chip.plan)}</a></p>
  <p class="chip-note">${esc(chip.note)}</p>
</article>`;
};

// After the call: one map for the three offers, a row of boxes coming on with each of the robot's stages. On a wide
// screen the rows dissolve into the map's grid (story.css); on a phone each row shows on its own.
const lanes = (l) => (l ? `<span class="lanes"><span class="sr-only">${l.length > 1 ? `Offers ${l.join(' and ')}` : `Offer ${l[0]}`}: </span>${l.map((n) => `<b aria-hidden="true">${n}</b>`).join('')}</span>` : '');
const togetherPanel = () => `
<article class="panel together-panel" id="together" data-side="left">
  <h2 class="ptitle">${esc(together.title)}</h2>
  <div class="flow map" data-arrows='${JSON.stringify(together.arrows)}'>
    <svg class="arrows" aria-hidden="true"></svg>
    <ol class="boxes">${[...new Set(together.boxes.map((b) => b.at))].map((at) => `
      <li class="row" data-step="${at}">${together.boxes.filter((b) => b.at === at).map((b) => `<p class="box" id="${b.id}"${b.wide ? ' data-wide' : ''}>${lanes(b.lanes)}${esc(b.text)}${b.took ? `<span class="took">${esc(b.took)}</span>` : ''}</p>`).join('')}</li>`).join('')}
    </ol>
  </div>
  <p class="map-last" data-step="4">${esc(together.last)}</p>
</article>`;

export const story = () => `
<section class="story" id="top" data-pal="rust" aria-label="What I can do for you">
  <div class="stage">
    <canvas class="gl" aria-hidden="true"></canvas>
    <svg class="leaders" aria-hidden="true"></svg>
    <div class="tags" aria-hidden="true"></div>
    <div class="scalebar" aria-hidden="true"><i></i><span class="sb-len">100 nm</span><span class="sb-fov">Field of view 120 nm</span></div>
    <p class="scroll-hint" aria-hidden="true"><span>Scroll</span></p>
    <div class="panels">
      ${openPanel()}
      ${offerPanel()}
      ${workPanel()}
      ${chipPanel()}
      ${togetherPanel()}
    </div>
  </div>
  <div class="track" aria-hidden="true"></div>
</section>`;
