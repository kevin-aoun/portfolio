// Projects, contact and the footer, rendered to static HTML at build time (vite.config.js)
// and by the bench in dev/sections.html. Their look lives in styles/sections.css, their motion in motion.js.
import { fieldMarkup } from '../footer/field.js';
import { person, projects, idNote, think, certifications } from '../content.js';
import { tokenMarkup, tokenSwitch } from '../tokens.js';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ext = (href) => (href.startsWith('http') ? ' target="_blank" rel="noopener"' : '');
// A link out, as on Kevin's blog: Lucide's arrow-up-right, then the name.
const out = (href, label) => `<a class="ln" href="${href}"${ext(href)}><svg class="ln-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg><span>${esc(label)}</span></a>`;

// ---- Projects: a title card for each, drawn from what the project does. 480 × 300 units; colour comes from
// classes in sections.css (fa, fm, ff, ft fill in the project's token colour, muted, faint or one tone up; sa, sm, sf stroke).
const r1 = (v) => Math.round(v * 10) / 10;
const ART = {
  // Six channels of EEG, one of them in a motor-imagery burst, feeding one base model with three small
  // adapters on top: the one for this task plugged in, the other two waiting.
  HELIN() {
    let out = '';
    for (let c = 0; c < 6; c++) {
      const y0 = 58 + c * 37, burst = c === 2;
      let d = '';
      for (let x = 30; x <= 300; x += 3) {
        const a = burst ? 4 + 13 * Math.exp(-(((x - 190) / 46) ** 2)) : 5;
        const v = Math.sin(x * 0.21 + c * 1.3) * 0.6 + Math.sin(x * 0.53 + c * 2.1) * 0.3 + Math.sin(x * 0.11 + c) * 0.4;
        d += `${x === 30 ? 'M' : 'L'}${x} ${r1(y0 + v * a)}`;
      }
      out += `<path class="${burst ? 'sa' : 'sm'}" d="${d}" stroke-width="${burst ? 3 : 2}" stroke-linejoin="round"/>`;
    }
    out += '<rect class="fm" x="330" y="122" width="120" height="112" rx="12"/>';
    out += '<rect class="ff" x="338" y="66" width="30" height="36" rx="6"/><rect class="fa" x="375" y="90" width="30" height="36" rx="6"/><rect class="ff" x="412" y="66" width="30" height="36" rx="6"/>';
    return out;
  },
  // A handwritten digit goes through a small network, which sets the rotation of every gate in a fixed
  // three-qubit circuit at once.
  'Quantum state preparation'() {
    const seven = ['1111110', '0000011', '0000110', '0001100', '0011000', '0110000', '0110000'];
    let out = '';
    seven.forEach((row, y) => [...row].forEach((v, x) => { out += `<rect class="${v === '1' ? 'fa' : 'ft'}" x="${22 + x * 9}" y="${118 + y * 9}" width="8" height="8" rx="1.5"/>`; }));
    const layers = [[118, 4], [168, 5], [218, 3]].map(([x, n]) => Array.from({ length: n }, (_, k) => [x, 150 + (k - (n - 1) / 2) * 34]));
    for (let l = 0; l < 2; l++) for (const [x0, y0] of layers[l]) for (const [x1, y1] of layers[l + 1]) out += `<path class="sf" d="M${x0} ${r1(y0)}L${x1} ${r1(y1)}" stroke-width="1.5"/>`;
    for (const L of layers) for (const [x, y] of L) out += `<circle class="fm" cx="${x}" cy="${r1(y)}" r="7"/>`;
    const wires = [100, 150, 200];
    out += wires.map((y) => `<path class="sm" d="M262 ${y}H458" stroke-width="2.5"/>`).join('');
    out += layers[2].map(([x, y], k) => `<path class="sa" d="M${x + 9} ${r1(y)}C${x + 30} ${r1(y)} 262 ${wires[k]} 284 ${wires[k] - 12}" stroke-width="2" stroke-dasharray="1 6" stroke-linecap="round"/>`).join('');
    for (const gx of [298, 382]) out += wires.map((y) => `<rect class="fa" x="${gx - 13}" y="${y - 13}" width="26" height="26" rx="5"/>`).join('');
    for (const [cx, a, b] of [[340, 100, 150], [424, 150, 200]]) out += `<path class="sm" d="M${cx} ${a}V${b + 9}" stroke-width="2.5"/><circle class="fm" cx="${cx}" cy="${a}" r="5"/><circle class="sm" cx="${cx}" cy="${b}" r="9" stroke-width="2.5"/>`;
    return out;
  },
};
// A project with no drawing yet still gets a card: its initial, large.
// The live avatar is drawn live, as the orb on its own stage (src/sections/orb.js).
const art = (p, cls) => p.name === 'Live avatar' ? `<canvas class="art orb${cls}" aria-hidden="true"></canvas>` : `<svg class="art${cls}" viewBox="0 0 480 300" aria-hidden="true" focusable="false">${ART[p.name]?.() ?? `<text class="fa" x="240" y="196" text-anchor="middle" font-size="150" font-weight="600">${esc(p.name[0])}</text>`}</svg>`;
// Where a link goes, said plainly to screen readers and printed on the card without its scheme.
const where = (href) => (href.includes('github.com') ? 'on GitHub' : href.includes('arxiv.org') ? 'the paper on arXiv' : 'opens the project');

export const projectsSection = () => `
<section class="sec sec-projects" id="projects" data-pal="azure" aria-labelledby="projects-title">
  <div class="pj">
    <div class="pj-main">
    <h2 id="projects-title">Projects</h2>
    <p class="sec-lead">A mix of research and things I built because I wanted them to exist.</p>
    <ul class="pj-list hues">${projects.map((p, i) => `
      <li class="pj-row${i ? '' : ' on'}">
        <p class="pj-head">${p.href ? `<a class="pj-name" href="${p.href}"${ext(p.href)}>${esc(p.name)}<span class="sr-only">, ${where(p.href)}</span></a>` : `<span class="pj-name">${esc(p.name)}</span>`}<span class="pj-meta">${esc(p.kind)} · ${esc(p.lang)}</span></p>
        <p class="pj-text">${esc(p.text)}</p>
        ${art(p, ' pj-inline')}
      </li>`).join('')}
    </ul>
    </div>
    <div class="pj-dots">${projects.map((p, i) => `<button type="button" aria-label="Show ${esc(p.name)}"${i ? '' : ' aria-current="true"'}></button>`).join('')}</div>
    <div class="pj-stage hues" aria-hidden="true">${projects.map((p, i) => {
      const cls = `pj-card${i ? '' : ' on'}`, body = `${art(p, '')}<p class="pj-title">${esc(p.name)}</p>`;
      // With a repo the card opens it too, out of the tab order: the list's link is the way in for keyboards.
      return p.href
        ? `\n      <a class="${cls}" href="${p.href}"${ext(p.href)} tabindex="-1">${body}<p class="pj-repo">${esc(p.href.replace(/^https:\/\//, ''))}</p></a>`
        : `\n      <div class="${cls}">${body}</div>`;
    }).join('')}
    </div>
  </div>
</section>`;

// ---- How I think: Kevin's own words, his photo when there is one, and the certificates, small.
const badge = (c) => {
  const img = `<img src="/${c.badge}" alt="${esc(`${c.name}, ${c.issuer}`)}" width="56" height="56" loading="lazy" decoding="async">`;
  return `<li>${c.href ? `<a href="${c.href}"${ext(c.href)}>${img}</a>` : img}</li>`;
};
const issuers = certifications.map((c) => c.issuer);
const certified = `Certified by ${issuers.slice(0, -1).join(', ')} and ${issuers.at(-1)}`;
export const thinkSection = () => `
<section class="sec sec-think" id="think" data-pal="wine" aria-labelledby="think-title">
  <h2 id="think-title">${esc(think.title)}</h2>
  <div class="th">
    ${think.photo ? `<img class="th-photo" src="/${think.photo}" alt="${esc(person.name)}" loading="lazy" decoding="async">` : ''}
    <div class="th-words">
      <p class="th-line">${esc(think.line)}</p>${think.story.map((t) => `
      <p>${esc(t)}</p>`).join('')}
      <div class="th-certs"><ul class="badges" aria-label="Certifications">${certifications.map(badge).join('')}</ul><p>${esc(certified)}</p></div>
    </div>
  </div>
</section>`;

// ---- Contact: the composer reads your message the way a model does, in the story's tokenizer view.
// Before anyone types, the view shows the placeholder's tokens, faded, and the counts read 0, as OpenAI's
// tokenizer does for an empty box. These are its o200k_base tokens (js-tiktoken, the tokenizer contact.js
// loads); re-run it if SAMPLE.text changes.
const SAMPLE = {
  text: 'Hi Kevin, I’d like to talk about…',
  tokens: [{ id: 12194, t: 'Hi' }, { id: 29729, t: ' Kevin' }, { id: 11, t: ',' }, { id: 357, t: ' I' }, { id: 8471, t: '’d' }, { id: 1299, t: ' like' }, { id: 316, t: ' to' }, { id: 4595, t: ' talk' }, { id: 1078, t: ' about' }, { id: 1131, t: '…' }],
};

export const contactSection = () => `
<section class="sec sec-contact" id="contact" data-pal="rust" aria-labelledby="contact-title">
  <h2 id="contact-title">Write to me</h2>
  <p class="ct-lead">Tell me what you’re working on. You’ll see it the way a model reads it.</p>
  <div class="ct">
    <form class="composer" action="mailto:${person.email}" method="post" enctype="text/plain">
      <label for="msg">Your message</label>
      <textarea id="msg" name="message" rows="3" placeholder="${esc(SAMPLE.text)}"></textarea>
      <div class="reader sample" data-ui>
        <dl class="counts">
          <div><dt>Tokens</dt><dd data-c="tokens">0</dd></div>
          <div><dt>Characters</dt><dd data-c="chars">0</dd></div>
        </dl>
        <p class="sr-only" role="status" aria-live="polite" data-c="say"></p>
        <p class="tokview" id="msg-tokens">${tokenMarkup(SAMPLE.tokens)}</p>
        <p class="idnote">${esc(idNote)}</p>
        <div class="reader-foot">${tokenSwitch('msg-tokens')}</div>
      </div>
      <button class="btn" type="submit">Send by email</button>
      <p class="ct-sent" hidden>Didn’t open? <button type="button">Copy the message</button> and send it to ${person.email}.</p>
    </form>
    <ul class="ct-links hues">
      <li class="ct-call"><a class="btn btn-cta" href="${person.call}"${ext(person.call)}>Book a call</a></li>
      ${person.links.map((l) => `<li>${out(l.href, l.label)}</li>`).join('')}
    </ul>
  </div>
</section>`;

// The footer: a grove of Kevin's tree mark (src/footer/field.js), its one coloured tree right over the ©.
export const footer = () => `
<footer class="foot" data-pal="rust">
  ${fieldMarkup()}
  <p class="foot-line">© ${new Date().getFullYear()} ${esc(person.name)}, ${esc(person.role)} in Beirut</p>
  <p class="foot-note">I can’t help engineering everything around me, even the colour spaces on this website.</p>
</footer>`;
