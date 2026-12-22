// Fills the HTML files' <!--slot:name--> markers (vite.config.ts): the head's words and the page, per language.
import { renderToString } from 'react-dom/server';
import { copy, type Lang } from './content';
import { Page } from './Page';
import { GpuCalc } from './islands/GpuCalc';

const SITE = 'https://kevinaoun.dev';
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

export const slots: Record<string, (lang: Lang) => string> = {
  head(lang) {
    const { title, description } = copy[lang].meta, url = `${SITE}/${lang === 'en' ? '' : 'ar/'}`;
    return `<title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${url}">
  <link rel="alternate" hreflang="en" href="${SITE}/">
  <link rel="alternate" hreflang="ar" href="${SITE}/ar/">
  <link rel="alternate" hreflang="x-default" href="${SITE}/">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${url}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">`;
  },
  page: (lang) => renderToString(<Page lang={lang} />),
  gpu: () => `<div data-island="gpu">${renderToString(<GpuCalc />, { identifierPrefix: 'gpu' })}</div>`,
};
