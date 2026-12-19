// Renders the content into static HTML at build time (see vite.config.js), so the page reads fully
// without JavaScript; main.js adds the 3D stage and the motion on top.
import { person, open, offer, places, certifications, beats, chip, steps } from './content.js';
import { answer, MODELS, PEOPLE, START } from './calc.js';
import { MARK_PATH } from './footer/mark.js';
export { projectsSection, contactSection, footer } from './sections/render.js';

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

// One panel per beat. The panels live in the sticky stage and are moved by the scroll timeline;
// without JavaScript they simply stack and read in order.
const beatPanel = (b) => `
<article class="panel beat-panel" id="beat-${b.id}" data-side="${b.side}">
  <h2 class="ptitle">${esc(b.title)}</h2>
  <p class="ptext">${esc(b.text)}</p>
</article>`;

const call = () => `<a class="btn btn-cta" href="${person.call}"${ext(person.call)}>Book a call</a>`;

const openPanel = () => `
<article class="panel open-panel" id="open" data-side="center">
  <p class="open-name">${esc(person.name)}, ${esc(person.role)}</p>
  <h1 class="open-title">${esc(open.title)}</h1>
  <p class="open-text">${esc(open.text)}</p>
  <p class="open-call">${call()}</p>
</article>`;

// The parts marked data-step come on one after another with the scroll (story.js).
const badge = (c) => {
  const img = `<img src="${c.badge}" alt="${esc(`${c.name}, ${c.issuer}`)}" width="56" height="56" decoding="async">`;
  return `<li>${c.href ? `<a href="${c.href}"${ext(c.href)}>${img}</a>` : img}</li>`;
};
const offerPanel = () => `
<article class="panel offer-panel" id="offer" data-side="center">
  <h2 class="ptitle">${esc(offer.title)}</h2>
  <ol class="offers">${offer.options.map((o) => `
    <li data-step><strong>${esc(o.you)}</strong> <span>${esc(o.me)}</span></li>`).join('')}
  </ol>
  <div class="offer-foot">
  <div class="offer-act" data-step>
    <p class="offer-call"><span>${esc(offer.cta)}</span> ${call()}</p>
    <p class="offer-no"><strong>${esc(offer.no)}</strong> ${esc(offer.look)}</p>
  </div>
  <div class="proof" data-step>
    <p class="proof-label" id="places">${esc(offer.places)}</p>
    <ul class="places" aria-labelledby="places">${places.map((p) => `<li role="img" aria-label="${esc(p.name)}" style="--logo:url('/${p.logo}');--ratio:${p.ratio}"></li>`).join('')}</ul>
    <ul class="badges" aria-label="Certifications">${certifications.map(badge).join('')}</ul>
  </div>
  </div>
</article>`;

// The chip calculator: two rows of choices and one answer (calc.js), then the whole workbook.
const choice = (name, legend, list, at) => `
  <fieldset class="pick"><legend>${legend}</legend><div>${list.map((x, i) => `<label><input type="radio" name="${name}" value="${i}"${i === at ? ' checked' : ''}><span>${esc(x)}</span></label>`).join('')}</div></fieldset>`;
const chipPanel = () => {
  const a = answer(...START);
  return `
<article class="panel chip-panel" id="chip" data-side="right">
  <h2 class="ptitle">${esc(chip.title)}</h2>
  ${choice('chip-model', 'AI model', MODELS, START[0])}
  ${choice('chip-people', 'People using it', PEOPLE.map((n) => n.toLocaleString('en-US')), START[1])}
  <p class="chip-answer" role="status"><strong data-c="chip">${esc(a.chip)}</strong> <span data-c="cost">${esc(a.cost)}</span> <span class="chip-range" data-c="range">${esc(a.range)}</span></p>
  <p class="chip-file"><a class="btn" href="/${chip.file}" download>Get the full Excel</a></p>
  <p class="chip-note">${esc(chip.note)}</p>
</article>`;
};

const stepsPanel = () => `
<article class="panel steps-panel" id="steps" data-side="left">
  <h2 class="ptitle">${esc(steps.title)}</h2>
  <ol class="steps">${steps.list.map((s) => `
    <li data-step><strong>${esc(s.name)}</strong> <span>${esc(s.text)}</span></li>`).join('')}
  </ol>
  <div class="steps-end" data-step><p>${esc(steps.last)}</p>${call()}</div>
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
      ${beats.map(beatPanel).join('')}
      ${chipPanel()}
      ${stepsPanel()}
    </div>
  </div>
  <div class="track" aria-hidden="true"></div>
</section>`;
