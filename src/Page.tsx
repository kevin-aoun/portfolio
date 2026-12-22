// The page, static: the bar, the pinned story's panels (moved by story.ts over the 3D stage), and the sections after
// it. The live parts are islands (src/islands).
import { renderToString } from 'react-dom/server';
import { certifications, copy, person, places, quotes, type Lang } from './content';
import { islands, type IslandName } from './islands';
import { fieldMarkup } from './footer/field';
import { MARK_PATH } from './footer/mark';
import { tokenMarkup, tokenSwitch } from './tokens';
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
    <header className="bar">
      <a className="wordmark" href="#top" aria-label={`${t.name}, ${t.nav.top}`}>
        <svg className="mark" viewBox="264.6 78.6 793 983.9" aria-hidden="true"><path d={MARK_PATH} /></svg>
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

// Holds everything that moves by itself (src/lib/still.ts).
const Hold = ({ lang }: { lang: Lang }) => (
  <button className="hold" type="button" aria-label={copy[lang].nav.pause} data-pause={copy[lang].nav.pause} data-play={copy[lang].nav.play}>
    <svg viewBox="0 0 12 12" fill="currentColor" aria-hidden="true"><path className="hold-pause" d="M2.5 1.5h2.4v9H2.5zM7.1 1.5h2.4v9H7.1z" /><path className="hold-play" d="M3 1.2v9.6L10.6 6z" /></svg>
  </button>
);

// The ribbon: the marks run past for good, in the palette's ink. One group is read out; the copies only fill the loop.
function Ribbon({ lang }: { lang: Lang }) {
  const group = (hidden: boolean, key: number) => (
    <ul key={key} aria-hidden={hidden || undefined}>
      {places.map((p) => (
        <li key={p.name}>
          <span className="logo" role="img" aria-label={p.name} style={logo(p)} />
        </li>
      ))}
    </ul>
  );
  return (
    <div className="ribbon">
      <div className="ribbon-head"><p>{copy[lang].open.ribbon}</p><Hold lang={lang} /></div>
      <div className="ribbon-view" dir="ltr"><div className="ribbon-run" dir="ltr">{[0, 1, 2, 3, 4, 5].map((i) => group(i > 0, i))}</div></div>
    </div>
  );
}

// The certificates, each opening the page that verifies it where there is one.
const Badges = ({ label }: { label: string }) => (
  <ul className="badges" aria-label={label}>
    {certifications.map((c) => {
      const img = <img src={`/${c.badge}`} alt={`${c.name}, ${c.issuer}`} title={`${c.name}, ${c.issuer}`} width={56} height={56} fetchPriority="low" />;
      return <li key={c.name}>{c.href ? <a href={c.href} {...out(c.href)}>{img}</a> : img}</li>;
    })}
  </ul>
);

const logo = (p: (typeof places)[number]) => ({ '--logo': `url('/${p.logo}')`, '--ratio': p.ratio, '--size': p.size ?? 1 }) as React.CSSProperties;

// What came of it and what people there say, a card for each place, running past like the ribbon. `draft` is the local
// site: it shows where the quotes will go. The live site shows a card only once it has something true on it.
function Voices({ lang, draft }: { lang: Lang; draft: boolean }) {
  const t = copy[lang].work;
  const cards = ['Gaya', 'BMW Group', 'Lebanese American University', 'inmind.ai'].map((name) => ({ place: places.find((p) => p.name === name)!, result: t.results.find((r) => r.place === name), quote: quotes[name] }))
    .filter((c) => draft || c.result || c.quote);
  const said = draft || cards.some((c) => c.quote);
  return (
    <article className="panel work-panel" id="work" data-side="wide">
      <div className="work-head"><h2 className="ptitle" id="work-title">{said ? t.said : t.title}</h2><Hold lang={lang} /></div>
      <p className="work-note">{t.note}</p>
      {/* Once here; the loop's copies are made in the browser (src/lib/still.ts). */}
      <div className="band"><div className="band-run"><ul>
      {cards.map(({ place, result, quote }) => (
        <li key={place.name} className="voice">
          <span className="logo" role="img" aria-label={place.name} style={logo(place)} />
          {result && <p className="stat"><bdi>{result.stat}</bdi></p>}
          {result && <p className="voice-text">{result.text}</p>}
          {(quote || draft) && (
            <figure className="voice-said" data-slot-empty={!quote || undefined}>
              <blockquote>{quote ? quote[lang] : t.slot.quote(place.name)}</blockquote>
              <figcaption>{quote ? quote.who[lang] : t.slot.who}</figcaption>
            </figure>
          )}
        </li>
      ))}
      </ul></div></div>
    </article>
  );
}

function Story({ lang, draft }: { lang: Lang; draft: boolean }) {
  const t = copy[lang];
  return (
    <section className="story" id="top" data-pal="rust" aria-label={t.name}>
      <div className="stage">
        <canvas className="gl" aria-hidden="true" />
        <div className="scalebar" aria-hidden="true" dir="ltr"><i /><span className="sb-len">100 nm</span><span className="sb-fov">Field of view 120 nm</span></div>
        <div className="panels">
          <article className="panel open-panel" id="open" data-side="start">
            <div className="open-words">
              <h1 className="open-title">{t.open.title}</h1>
              <p className="open-text">{t.open.text}</p>
              <p className="open-call"><Cta lang={lang} at="open" /></p>
              <p className="open-calm">{t.open.calm}</p>
            </div>
            <Ribbon lang={lang} />
            <Badges label={t.open.certified} />
          </article>
          <article className="panel offer-panel" id="offer" data-side="wide">
            <h2 className="ptitle">{t.offer.title}</h2>
            <Island name="offers" lang={lang} />
          </article>
          <Voices lang={lang} draft={draft} />
          <article className="panel time-panel" id="time" data-side="end">
            <h2 className="ptitle">{t.time.title}</h2>
            <p className="ptext">{t.time.text}</p>
            <Island name="time" lang={lang} />
          </article>
          <article className="panel process-panel" id="process" data-side="start">
            <h2 className="ptitle">{t.process.title}</h2>
            <p className="process-note">{t.process.note} <a className="wide" href="/sample-plan/" hrefLang="en">{t.process.plan}</a></p>
            <Island name="process" lang={lang} />
          </article>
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
  const t = copy[lang].contact;
  return (
    <section className="sec sec-contact" id="contact" data-pal="ice" aria-labelledby="contact-title">
      <div className="split">
        <div className="split-head"><h2 id="contact-title">{t.title}</h2><p className="lead">{t.text}</p></div>
        <Island name="booking" lang={lang} />
      </div>
      <div className="split split-mail">
        <div className="split-head">
          <h3>{t.mail}</h3>
          <p>{t.mailText} <span className="wide">{t.mailTokens}</span></p>
          <ul className="ct-links">
            {person.links.map((l) => (
              <li key={l.label}>
                <a className="ln" href={l.href} {...out(l.href)}>
                  <svg className="ln-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 7h10v10" /><path d="M7 17 17 7" /></svg><span lang="en">{l.label}</span>
                </a>
              </li>
            ))}
            <li><a className="ln" href="/about/" hrefLang="en"><svg className="ln-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 7h10v10" /><path d="M7 17 17 7" /></svg><span lang="en">About</span></a></li>
          </ul>
        </div>
        <form className="composer" action={`mailto:${person.email}`} method="post" encType="text/plain">
          <label htmlFor="msg">{t.label}</label>
          <textarea id="msg" name="message" rows={3} dir="auto" aria-label={t.label} placeholder={t.sample.map((x) => x.t).join('')} />
          <div className="reader sample" data-ui>
            <p className="tokview" id="msg-tokens" dir="auto" {...html(tokenMarkup(t.sample))} />
            <p className="idnote">{t.idNote}</p>
            <div className="reader-foot">
              <div {...html(tokenSwitch('msg-tokens', t.view, t.asText, t.asIds))} />
              <dl className="counts">
                <div><dt>{t.tokens}</dt><dd data-c="tokens">0</dd></div>
                <div><dt>{t.chars}</dt><dd data-c="chars">0</dd></div>
              </dl>
            </div>
            <p className="sr-only" role="status" aria-live="polite" data-c="say" />
          </div>
          <button className="btn" type="submit">{t.send}</button>
          <p className="ct-sent" hidden>{t.unsent} <button type="button">{t.copy}</button> {t.sendTo} <bdi>{person.email}</bdi></p>
        </form>
      </div>
    </section>
  );
}

export function Page({ lang, draft = false }: { lang: Lang; draft?: boolean }) {
  const t = copy[lang];
  return (
    <>
      <a className="skip" href="#projects">{t.nav.skip}</a>
      <Header lang={lang} />
      <main>
        <Story lang={lang} draft={draft} />
        <Projects lang={lang} />
        <FaqSection lang={lang} />
        <Contact lang={lang} />
      </main>
      <footer className="foot" data-pal="ice">
        <div {...html(fieldMarkup())} />
        <p className="foot-line">© {new Date().getFullYear()} {t.footer.line}</p>
        <p className="foot-note">{t.footer.note}</p>
      </footer>
    </>
  );
}
