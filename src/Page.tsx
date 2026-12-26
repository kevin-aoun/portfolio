// The page, static: the bar, the pinned story's panels (moved by story.ts over the 3D stage), and the sections after
// it. The live parts are islands (src/islands).
import { renderToString } from 'react-dom/server';
import { certifications, copy, person, places, type Lang } from './content';
import { islands, type IslandName } from './islands';
import { fieldMarkup } from './footer/field';
import { MARK_PATH, MARK_VIEWBOX } from './footer/mark';
import { Projects } from './sections/Projects';
import { Button } from '@/components/ui/button';

const html = (s: string) => ({ dangerouslySetInnerHTML: { __html: s } });
const out = (href: string) => (href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {});

function Island({ name, lang }: { name: IslandName; lang: Lang }) {
  const Part = islands[name];
  return <div data-island={name} {...html(renderToString(<Part lang={lang} />, { identifierPrefix: name }))} />;
}
const Cta = ({ lang, at }: { lang: Lang; at: 'open' | 'faq' }) => <Button asChild variant="cta" size="cta"><a href="#contact">{copy[lang].cta[at]}</a></Button>;

function Header({ lang }: { lang: Lang }) {
  const t = copy[lang];
  const ray = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, 'aria-hidden': true } as const;
  return (
    <header className="bar" data-opening="">
      <a className="wordmark" href="#top" aria-label={`${t.name}, ${t.nav.top}`}>
        <svg className="mark" viewBox={MARK_VIEWBOX} aria-hidden="true"><path d={MARK_PATH} /></svg>
      </a>
      <nav aria-label={t.nav.label}>
        <a className="bar-wide" href="#offer">{t.nav.offer}</a><a className="bar-wide" href="#work">{t.nav.work}</a><a className="bar-wide" href="#faq">{t.nav.faq}</a>
        <a className="bar-call" href="#contact">{t.nav.call}</a>
      </nav>
      {lang === 'en' ? <a className="lang" href="/ar/" lang="ar" hrefLang="ar">عربي</a> : <a className="lang" href="/" lang="en" hrefLang="en" dir="ltr">English</a>}
      <button className="theme" type="button" aria-label={t.nav.toLight} data-light={t.nav.toLight} data-dark={t.nav.toDark}>
        <svg className="sun" {...ray} strokeLinecap="round"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" /></svg>
        <svg className="moon" {...ray} strokeLinejoin="round"><path d="M20.2 14.6A8.4 8.4 0 0 1 9.4 3.8a8.4 8.4 0 1 0 10.8 10.8Z" /></svg>
      </button>
    </header>
  );
}

const logo = (p: (typeof places)[number]) => ({ '--logo': `url('/${p.logo}')`, '--ratio': p.ratio, '--size': p.size ?? 1 }) as React.CSSProperties;

function Results({ lang }: { lang: Lang }) {
  const t = copy[lang].work;
  return (
    <article className="panel work-panel" id="work" data-side="wide" aria-labelledby="work-title">
      <header>
        <h2 id="work-title">{t.title}</h2>
        <p>{t.subtitle}</p>
      </header>
      <div className="results-viewport" tabIndex={0} role="region" aria-labelledby="work-title">
        <ul className="results">
          {t.results.map(({ place, stat, text }) => (
            <li key={place}>
              <span className="logo" role="img" aria-label={place} style={logo(places.find((p) => p.name === place)!)} />
              <h3>{stat}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

function Story({ lang }: { lang: Lang }) {
  const t = copy[lang];
  return (
    <section className="story" id="top" data-pal="rust" aria-label={t.name}>
      <div className="stage">
        <canvas className="ascii" aria-hidden="true" />
        <canvas className="gl" aria-hidden="true" />
        <div className="panels">
          <article className="panel open-panel live" id="open" data-side="wide">
            <div className="open-words">
              <h1 className="open-title"><span className="open-setup">{t.open.setup}</span> {t.open.title}</h1>
              <div className="open-support">
                <p className="open-text">{t.open.text}</p>
                <div className="open-credentials" role="group" aria-label={t.open.credentials}>
                  {certifications.map(({ badge, name }) => <img key={badge} src={`/${badge}`} width="72" height="72" alt={name} />)}
                </div>
                <p className="open-call"><Cta lang={lang} at="open" /></p>
              </div>
            </div>
          </article>
          <article className="panel offer-panel" id="offer" data-side="wide">
            <h2 className="offer-intro" id="offer-title"><span>{t.offer.intro}</span></h2>
            <Island name="offers" lang={lang} />
          </article>
          <article className="panel time-panel" id="time" data-side="wide">
            <p className="cost-intro" aria-hidden="true"><span>{t.time.intro}</span></p>
            <Island name="time" lang={lang} />
          </article>
          <div className="process-intro" aria-hidden="true"><p>{t.process.intro}</p></div>
          <article className="panel process-panel" id="process" data-side="start">
            <h2 className="ptitle">{t.process.title}</h2>
            <p className="process-note">{t.process.note}</p>
            <Island name="process" lang={lang} />
          </article>
          <Results lang={lang} />
        </div>
      </div>
      <div className="track" aria-hidden="true" />
    </section>
  );
}

const FaqSection = ({ lang }: { lang: Lang }) => (
  <section className="sec sec-faq" id="faq" data-pal="wine" aria-labelledby="faq-title">
    <div className="split">
      <div className="split-head"><h2 id="faq-title">{copy[lang].faq.title}</h2><Cta lang={lang} at="faq" /></div>
      <Island name="faq" lang={lang} />
    </div>
  </section>
);

function Contact({ lang }: { lang: Lang }) {
  return (
    <section className="sec sec-contact" id="contact" data-pal="ice" aria-labelledby="contact-title">
      <Island name="booking" lang={lang} />
    </section>
  );
}

export function Footer({ lang }: { lang: Lang }) {
  const t = copy[lang].footer;
  return (
    <footer id="footer" className="foot" data-pal="ice">
      <div className="foot-links">
        <nav aria-label={t.profiles}>
          {person.links.map(({ label, href }) => (
            <a key={href} href={href} {...out(href)} lang="en" dir="ltr">{label}</a>
          ))}
        </nav>
      </div>
      <div {...html(fieldMarkup())} />
      <p className="foot-line">© {new Date().getFullYear()} {t.line}</p>
      <p className="foot-note">{t.note}</p>
    </footer>
  );
}

export function Page({ lang }: { lang: Lang }) {
  const t = copy[lang];
  return (
    <>
      <a className="skip" href="#projects">{t.nav.skip}</a>
      <Header lang={lang} />
      <main>
        <Story lang={lang} />
        <Projects lang={lang} />
        <div className="sec faq-intro" data-pal="wine"><p>{t.faq.intro}</p></div>
        <FaqSection lang={lang} />
        <Contact lang={lang} />
      </main>
      <Footer lang={lang} />
    </>
  );
}
