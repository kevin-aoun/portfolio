// The projects (a drawing for each, beside the list on a wide screen, in a swiped carousel on phones). Their motion is in motion.ts, their look in styles/sections.css.
import { copy, projectLinks, type Lang, type ProjectId } from '../content';

// Drawn from what each project does. 480 × 300 units; colour comes from classes in sections.css (fa, fm, ff, ft fill
// in the project's token colour, muted, faint or one tone up; sa, sm, sf stroke).
const r1 = (v: number) => Math.round(v * 10) / 10;
const ART: Partial<Record<ProjectId, () => string>> = {
  // Six channels of EEG, one of them in a motor-imagery burst, feeding one base model with three small
  // adapters on top: the one for this task plugged in, the other two waiting.
  helin() {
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
  quantum() {
    const seven = ['1111110', '0000011', '0000110', '0001100', '0011000', '0110000', '0110000'];
    let out = '';
    seven.forEach((row, y) => [...row].forEach((v, x) => { out += `<rect class="${v === '1' ? 'fa' : 'ft'}" x="${22 + x * 9}" y="${118 + y * 9}" width="8" height="8" rx="1.5"/>`; }));
    const layers = [[118, 4], [168, 5], [218, 3]].map(([x, n]) => Array.from({ length: n }, (_, k): [number, number] => [x, 150 + (k - (n - 1) / 2) * 34]));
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

// The live avatar is drawn live, as the orb on its own stage (orb.ts).
function Art({ id, inline = false }: { id: ProjectId; inline?: boolean }) {
  const cls = inline ? ' pj-inline' : '';
  if (id === 'avatar') return <canvas className={`art orb${cls}`} aria-hidden="true" />;
  return <svg className={`art${cls}`} viewBox="0 0 480 300" aria-hidden="true" focusable="false" dangerouslySetInnerHTML={{ __html: ART[id]?.() ?? '' }} />;
}

export function Projects({ lang }: { lang: Lang }) {
  const t = copy[lang].projects;
  const where = (href: string) => (href.includes('github.com') ? t.where.github : href.includes('arxiv.org') ? t.where.arxiv : t.where.other);
  const out = { target: '_blank', rel: 'noopener' };
  return (
    <section className="sec sec-projects" id="projects" data-pal="azure" aria-labelledby="projects-title">
      <div className="pj">
        <div className="pj-main">
          <h2 id="projects-title">{t.title}</h2>
          <ul className="pj-list hues">
            {t.list.map((p, i) => {
              const href = projectLinks[p.id];
              return (
                <li key={p.id} className={`pj-row${i ? '' : ' on'}`}>
                  <p className="pj-head">
                    {href ? <a className="pj-name" href={href} {...out}>{p.name}<span className="sr-only">, {where(href)}</span></a> : <span className="pj-name">{p.name}</span>}
                    <span className="pj-meta">{p.kind}</span>
                  </p>
                  <p className="pj-text">{p.text}</p>
                  <Art id={p.id} inline />
                </li>
              );
            })}
          </ul>
        </div>
        <div className="pj-dots">
          {t.list.map((p, i) => <button key={p.id} type="button" aria-label={`${t.show} ${p.name}`} aria-current={i ? undefined : 'true'} />)}
        </div>
        <div className="pj-stage hues" aria-hidden="true">
          {t.list.map((p, i) => {
            const href = projectLinks[p.id], cls = `pj-card${i ? '' : ' on'}`;
            const body = <><Art id={p.id} /><p className="pj-title">{p.name}</p></>;
            // With a repo the card opens it too, out of the tab order: the list's link is the way in for keyboards.
            return href ? <a key={p.id} className={cls} href={href} {...out} tabIndex={-1}>{body}<p className="pj-repo" dir="ltr">{href.replace(/^https:\/\//, '')}</p></a> : <div key={p.id} className={cls}>{body}</div>;
          })}
        </div>
      </div>
    </section>
  );
}
