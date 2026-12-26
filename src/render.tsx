// Fills the HTML files' <!--slot:name--> markers (vite.config.ts): the head's words and the page, per language.
import { renderToStaticMarkup, renderToString } from 'react-dom/server';
import { about, certifications, copy, person, type Lang, type OfferId } from './content';
import { About } from './about';
import { Footer, Page } from './Page';

const SITE = 'https://kevinaoun.dev';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

// Structured data (schema.org): who Kevin is, for search engines. Only what the pages themselves say. No ratings,
// prices or street address, and the places he worked are not named as clients or employers.
const KEVIN = `${SITE}/#kevin`;
const jsonLd = (...graph: object[]) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`;
const kevin = (lang: Lang) => ({
  '@type': 'Person', '@id': KEVIN,
  name: copy[lang].name, alternateName: copy[lang === 'en' ? 'ar' : 'en'].name,
  url: `${SITE}/`, jobTitle: lang === 'en' ? 'AI engineer' : 'مهندس AI', email: person.email,
  workLocation: { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: 'Beirut', addressCountry: 'LB' } },
  sameAs: person.links.map((l) => l.href).filter((h) => h.startsWith('http')),
  hasCredential: certifications.map((c) => ({ '@type': 'EducationalOccupationalCredential', name: c.name, credentialCategory: 'certification', recognizedBy: { '@type': 'Organization', name: c.issuer } })),
});
// Google reads a site's name from the home page only.
const site = { '@type': 'WebSite', '@id': `${SITE}/#site`, url: `${SITE}/`, name: copy.en.name, alternateName: copy.ar.name, publisher: { '@id': KEVIN } };
const profile = () => [
  { '@type': 'ProfilePage', '@id': `${SITE}/about/`, url: `${SITE}/about/`, name: about.title, inLanguage: 'en', mainEntity: { ...kevin('en'), description: about.intro } },
  ...(Object.keys(about.does.list) as OfferId[]).map((id) => ({ '@type': 'Service', name: about.does.list[id].name, description: about.does.list[id].text, provider: { '@id': KEVIN } })),
  { '@type': 'ScholarlyArticle', name: about.research.paper, headline: about.research.paper, datePublished: about.research.date, author: about.research.by.map((name, i) => (i ? { '@type': 'Person', name } : { '@id': KEVIN })) },
];

function meta(lang: Lang, title: string, description: string, url: string, alternates = '') {
  const { name, open } = copy[lang];
  const preview = `${SITE}/${lang === 'ar' ? 'og-ar' : 'og'}.jpg`;
  const alt = esc(`${name}: ${open.title} ${open.text}`);
  return `<title>${esc(title)}</title>
  <meta name="author" content="${esc(name)}">
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${url}">${alternates}
  <meta property="og:type" content="website">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:site_name" content="${esc(name)}">
  <meta property="og:locale" content="${lang === 'ar' ? 'ar_LB' : 'en_US'}">
  <meta property="og:image" content="${preview}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${alt}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${preview}">
  <meta name="twitter:image:alt" content="${alt}">`;
}

export const slots: Record<string, (lang: Lang) => string> = {
  head(lang) {
    const { title, description } = copy[lang].meta;
    return `${meta(lang, title, description, `${SITE}/${lang === 'en' ? '' : 'ar/'}`, `
  <link rel="alternate" hreflang="en" href="${SITE}/">
  <link rel="alternate" hreflang="ar" href="${SITE}/ar/">
  <link rel="alternate" hreflang="x-default" href="${SITE}/">`)}
  ${jsonLd(...(lang === 'en' ? [site] : []), kevin(lang))}`;
  },
  page: (lang) => renderToString(<Page lang={lang} />),
  footer: (lang) => renderToStaticMarkup(<Footer lang={lang} />),
  aboutHead: () => `${meta('en', about.title, about.description, `${SITE}/about/`)}
  ${jsonLd(...profile())}`,
  about: () => renderToStaticMarkup(<About />),
};
