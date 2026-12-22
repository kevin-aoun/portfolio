// The about page (about/index.html), written to static HTML at build time: no script runs on it.
import { about, certifications, copy, person, places, projectLinks, type OfferId } from './content';

const en = copy.en;
const worked = ['Gaya', 'BMW Group', 'inmind.ai'].filter((n) => places.some((p) => p.name === n));

export function About() {
  const helin = en.projects.list.find((p) => p.id === 'helin')!;
  return (
    <main className="plan about-facts">
      <p className="plan-back"><a href="/">{en.name}</a></p>
      <h1>{about.heading}</h1>
      <p className="about-lead">{about.intro}</p>
      <p className="about-lead">{about.background} {about.arabic} <bdi lang="ar">{about.arabicName}</bdi>.</p>

      <h2>{about.does.title}</h2>
      <ul className="about-list">
        {(Object.keys(about.does.list) as OfferId[]).map((id) => <li key={id}><strong>{about.does.list[id].name}</strong>{about.does.list[id].text}</li>)}
      </ul>

      <h2>{about.worked.title}</h2>
      <p>{about.worked.text}</p>
      <ul className="about-list">
        {en.work.results.filter((r) => worked.includes(r.place)).map((r) => <li key={r.place}><strong>{r.stat}</strong>{r.text}</li>)}
      </ul>

      <h2>{about.research.title}</h2>
      <ul className="about-list">
        <li><a href={projectLinks.quantum}>{about.research.paper}</a>, {about.research.where}</li>
        <li><a href={projectLinks.helin}>{helin.name}</a>, on GitHub. {helin.text}</li>
      </ul>

      <h2>{about.certified}</h2>
      <ul>
        {certifications.map((c) => <li key={c.name}>{c.href ? <a href={c.href}>{c.name}</a> : c.name}, {c.issuer}</li>)}
      </ul>

      <h2>{about.reach.title}</h2>
      <p>{about.reach.text} <a href={`mailto:${person.email}`}>{person.email}</a>.</p>
      <ul className="about-links">
        {person.links.filter((l) => l.href.startsWith('http')).map((l) => <li key={l.label}><a href={l.href} rel="me">{l.label}</a></li>)}
      </ul>
      <p className="plan-end"><a className="btn btn-cta" href="/#contact">{en.nav.call}</a> <a className="btn" href="/">{about.reach.back}</a></p>
    </main>
  );
}
