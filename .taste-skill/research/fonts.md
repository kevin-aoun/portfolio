> **What the site uses now (Kevin's call, 2026-12-22).** He found the serif below unmemorable and crowded. English main titles are Bitcount Grid Double, everything else in English is Outfit at regular weight, Arabic titles are Jomhuria, Arabic text is IBM Plex Sans Arabic. The evidence below still stands: no font is proven to convert.

# Fonts for kevinaoun.dev

## Recommendation

| Role | Font | Weight |
|---|---|---|
| English headline | **Newsreader** (optical size on) | 500 |
| English text | **Instrument Sans** | 400, 600 for emphasis |
| Arabic headline | **Alyamama** | 650 |
| Arabic text | **IBM Plex Sans Arabic** | 400, 600 for emphasis |

See `specimens/1-newsreader-alyamama-1440.png` and `-390.png`.

**No font is proven to convert.** I found no published test showing that a particular typeface gets more calls booked. This pairing is a design choice, supported by weak evidence that serifs can lend some authority and by what credible firms use now.

Why this one:
- **Newsreader** is sharp and confident at 76 px and still sturdy at 40 px. It reads as an edited publication, not a software template.
- **Alyamama** is the best match I saw. Its cut, pen-like strokes and diamond dots echo Newsreader's sharp serifs, yet it looks modern, not religious or bookish.
- **IBM Plex Sans Arabic** is calm at 18-21 px, and 3 of the 14 Arabic sites I could read already use it (Thmanyah, Tamara, Foodics).
- It is the lightest Arabic set of the three below.

### Runners-up
1. **Source Serif 4 500 + Source Sans 3 / Markazi Text 600 + Noto Sans Arabic** (`specimens/2-*`). The safest and quietest. Y Combinator uses Source Serif 4 for headings. Less memorable, and Noto Sans Arabic is 162 KB; Plex Arabic could replace it, though I did not render that mix.
2. **Literata 500 + Hanken Grotesk / Noto Naskh Arabic 650 + Vazirmatn** (`specimens/4-*`). Warmer and more literary. The Arabic headline is the most traditional and needs the most line height.

Also rendered: **Fraunces + Figtree / El Messiri + Rubik** (`specimens/3-*`). It holds up, but its soft, playful tone suits a consumer brand better than written prices and dates.
Dropped after viewing (`dropped/`): **Gelasio / Beiruti**, whose rounded signage strokes clash with the serif, and **Hedvig / Amiri**, whose lines collided at line-height 1.3 and which looks like a book.

## Packages and sizes

All are SIL Open Font License 1.1: free for commercial use and self-hosting. Sizes are the woff2 files on disk.

| Pair | Package (version) | File in `files/` | Axes / weights | KB |
|---|---|---|---|---|
| **1** | `@fontsource-variable/newsreader` 5.3.1 | `newsreader-latin-opsz-normal` | wght 200-800, opsz 6-72 | 129 |
| **1** | `@fontsource-variable/instrument-sans` 5.3.1 | `instrument-sans-latin-wght-normal` | wght | 29 |
| **1** | `@fontsource-variable/alyamama` 5.3.1 | `alyamama-arabic-wght-normal` | wght 300-900 | 28 |
| **1** | `@fontsource/ibm-plex-sans-arabic` 5.3.1 | `ibm-plex-sans-arabic-arabic-400-normal`, `-600-normal` | static only | 42 + 45 |
| 2 | `@fontsource-variable/source-serif-4` 5.3.2 | `source-serif-4-latin-opsz-normal` | wght, opsz | 119 |
| 2 | `@fontsource-variable/source-sans-3` 5.3.2 | `source-sans-3-latin-wght-normal` | wght | 28 |
| 2 | `@fontsource-variable/markazi-text` 5.3.1 | `markazi-text-arabic-wght-normal` | wght | 40 |
| 2 | `@fontsource-variable/noto-sans-arabic` 5.3.1 | `noto-sans-arabic-arabic-wght-normal` | wght | 162 |
| 3 | `@fontsource-variable/literata` 5.3.1 | `literata-latin-opsz-normal` | wght, opsz | 108 |
| 3 | `@fontsource-variable/hanken-grotesk` 5.3.1 | `hanken-grotesk-latin-wght-normal` | wght | 34 |
| 3 | `@fontsource-variable/noto-naskh-arabic` 5.3.1 | `noto-naskh-arabic-arabic-wght-normal` | wght | 92 |
| 3 | `@fontsource-variable/vazirmatn` 5.3.1 | `vazirmatn-arabic-wght-normal` | wght | 45 |

**Shrink the headline font.** Newsreader is heavy for the first thing on the page.
- I pinned its optical size to 72 and kept weights 400-600: **129 KB becomes 38 KB** (`slim/newsreader-latin-opsz72-w400-600.woff2`).
- At 76 px it looks the same as the full file. At 40 px it is slightly finer and wider (`slim/test.png`). Use it for headlines only.
- The English page then loads about 67 KB. The Arabic page adds about 70 KB, or 115 KB with weight 600.
- Avoid the ready-made 57 KB `wght` file: it loses the display cut and looks plainer.

## CSS

Write the `@font-face` rules by hand instead of importing Fontsource's CSS, because `size-adjust` has to sit on the Arabic faces. That scales only the Arabic letters, so "AI" in an Arabic line keeps its normal size.

```css
@font-face { font-family: "Head"; src: url("./newsreader-latin-opsz72-w400-600.woff2") format("woff2");
  font-weight: 400 600; font-display: swap; }
@font-face { font-family: "Text"; src: url("@fontsource-variable/instrument-sans/files/instrument-sans-latin-wght-normal.woff2") format("woff2");
  font-weight: 400 700; font-display: swap; }
@font-face { font-family: "Head Arabic"; src: url("@fontsource-variable/alyamama/files/alyamama-arabic-wght-normal.woff2") format("woff2");
  font-weight: 300 900; font-display: swap; size-adjust: 104%;
  unicode-range: U+0600-06FF, U+0750-077F, U+08A0-08FF, U+200C-200F, U+FB50-FDFF, U+FE70-FEFC; }
@font-face { font-family: "Text Arabic"; src: url("@fontsource/ibm-plex-sans-arabic/files/ibm-plex-sans-arabic-arabic-400-normal.woff2") format("woff2");
  font-weight: 400; font-display: swap; size-adjust: 104%;
  unicode-range: U+0600-06FF, U+0750-077F, U+08A0-08FF, U+200C-200F, U+FB50-FDFF, U+FE70-FEFC; }
/* repeat the last rule with the 600 file */
```

| Setting | English | Arabic |
|---|---|---|
| Headline stack | `"Head", Georgia, serif` | `"Head", "Head Arabic", serif` |
| Text stack | `"Text", system-ui, sans-serif` | `"Text", "Text Arabic", system-ui, sans-serif` |
| Headline weight | 500 | 650 |
| Headline line-height | 1.06 | **1.42** |
| Headline letter-spacing | -0.018em | **0, always** |
| Text line-height | 1.5 | **1.75** |
| Text letter-spacing | 0 | **0, always** |
| Headline size | 40 px phone to 76 px desktop | same value; `size-adjust` does the matching |
| Text size | 18 to 21 px | same value |

`size-adjust` for the runners-up: Markazi 124%, Noto Sans Arabic 100%, Noto Naskh 112% (line-height 1.5), Vazirmatn 105%.

The current site sets `letter-spacing` through `--display-tracking` and in a few fixed rules. All of them must be reset to 0 under `[lang="ar"]`.

### Arabic details
- **Digits: use Western (2026, 12,500).** Five Beirut news sites I loaded (An-Nahar, Daraj, Megaphone, Al-Modon, Al-Akhbar) showed only Western digits on their home pages.
- **Do not format numbers with `ar-LB`.** In Node 24, `ar-LB` prints ١٢٬٥٠٠, and `ar-LB-u-nu-latn` prints `12.500`, which can be read as twelve and a half. Plain `ar` prints `12,500`. For Lebanese month names (كانون الثاني), `ar-LB-u-nu-latn` works for dates.
- **Wrap Latin words and numbers in `<bdi>`.** In my first render, "API، 12,500" came out in the wrong order; `<bdi>` around each fixed it.
- **Join "لكل شيء" and "I find" with a non-breaking space.** Both broke badly across lines without it.

## Evidence

### Conversion
- I found **no** published, controlled test linking a typeface to booked calls, leads or sales on a site like this. I searched OpenAlex; general web search was mostly blocked, so an obscure company test could exist.
- The closest study is a null result. [PeerJ 2022](https://doi.org/10.7717/peerj-cs.1139): 246 volunteers used a mock grocery shop in Roboto or Roboto Serif. No effect on reading speed or usability; women tended to prefer the serif. **Carry-over: moderate** for "serif or sans does not decide it", as it was a shop, not a consultant.

### Trust and credibility
| Study | Measured, on whom | Found | Carry-over |
|---|---|---|---|
| [Morris and Dunning, NYT 2012](https://archive.nytimes.com/opinionator.blogs.nytimes.com/2012/08/09/hear-all-ye-people-hearken-o-earth-part-2/) | Agreement with one statement in six fonts; about 45,000 NYT readers | Baskerville ahead by about 1.5 points; one of three analyses did not confirm it | Weak: tiny effect, one passage, not peer-reviewed, not a font recommended here |
| [Kaspar et al. 2015](https://doi.org/10.1002/ijop.12160) | Ratings of scientific abstracts; 188 and 187 people, the first group students | Serifs rated better on every scale, but read more slowly | Some: supports serif for short headlines and sans for text |
| [AMCIS 2008](https://aisel.aisnet.org/amcis2008/231/) | Trust in a simulated bank site | Serif and sans both beat monospace and script | Some: either is fine, avoid novelty fonts |
| [Fogg et al. 2003](https://doi.org/10.1145/997078.997097) | Comments on site credibility; 2,684 people | "Design look" came up in 46.1% of comments | Good for "looks matter", but it covers the whole design, not fonts |

### Reading
- [Arditi and Cho 2005](https://pmc.ncbi.nlm.nih.gov/articles/PMC4612630/): no effect of serifs on reading speed. Only a handful of participants.
- [Wallace et al. 2022](https://doi.org/10.1145/3502222), with [NN/g's summary](https://www.nngroup.com/articles/best-font-for-online-reading/): 352 people read 35% faster in their own best font than in their worst, but the best font differed from person to person. There is no universal winner.
- [Dobres et al. 2016](https://doi.org/10.1080/00140139.2015.1137637): at a glance, an open humanist sans beat a square one, and dark-on-light beat light-on-dark. Relevant to the dark theme: keep text at 18 px or more and never use thin weights.

### Arabic
- [Chahine 2012](https://scholarlypublications.universiteitleiden.nl/download/1887/20022/1?col=81522199220002711): eye tracking with 72 people **in Beirut**. More complex word shapes were harder to read. **Carry-over: strong**; it favours simple text faces such as Plex over calligraphic ones.
- [Frontiers 2017](https://doi.org/10.3389/fpsyg.2017.01229): 28 female native readers rated 11 Arabic typefaces and gave each a distinct personality. Font character registers in Arabic too, but none of the fonts recommended here was tested.
- [King Saud University 2011](https://doi.org/10.1016/j.jksues.2011.03.005): in small student groups, the largest size tested (14 pt), a simplified face and black on white read best. Supports generous sizes.
- [W3C Arabic layout notes](https://www.w3.org/TR/alreq/): Arabic ascenders and descenders reach much further than Latin ones, and stretching Arabic is not the same as letter-spacing.

## What live sites use

I loaded 65 hand-picked sites in Chrome and read the computed styles (`site-scan.json`). This shows current practice, not what works.

- **15 of the 44 readable English-language sites lead with a serif**, nearly all with sans text.
- **Consulting:** BCG (Henderson Serif + Sans), McKinsey (Bower + McKinsey Sans), Oliver Wyman (Marsh Serif + Noto Sans), Thoughtworks (Bitter + Inter), Artefact (Spectral + Geist), Every Consulting (Signifier + Switzer), Tribe AI (its own serif + sans).
- **AI and software:** Anthropic and Claude (own serif + sans), Perplexity (own serif + sans), Harvey (own serif + sans), Distyl (Tiempos + Plain), Normal Computing (Tobias + Diatype), Hebbia (Edict + Selecta), Y Combinator (Source Serif 4 + Avenir).
- **All sans:** OpenAI, Stripe, Linear, Vercel, Ramp, Mistral, Bain and Accenture, among others.
- **None used Newsreader.** The serif-plus-sans pattern is established; this exact font is my choice.
- **Arabic:** mostly low-contrast sans, often custom (Al Jazeera, Tabby, Apple). An-Nahar uses Cairo; Megaphone uses 29LT Zarid Sans. A headline face with pen character will stand out.
- **A mistake to avoid:** Mozn and Lucidya put negative letter-spacing on Arabic headlines.

## Verified or only read

**Verified myself**
- Packages, versions, licences and file sizes.
- Fonts loading in Chrome, and all specimen PNGs viewed at 1440 and 390 px.
- The computed styles of the live sites, digit use, number formatting, and the `<bdi>` fix.
- The slimmed Newsreader file.

**Read in full text, at least the relevant parts:** PeerJ 2022, Arditi and Cho, Dobres, Frontiers 2017, Morris and Dunning, the NN/g article, the W3C notes.

**Read only as an abstract or summary:** Kaspar, AMCIS 2008, Fogg, Wallace, Chahine, King Saud University.

**Not checked**
- Safari, Firefox and real phones.
- The `@font-face` block above inside the site's Vite build. The specimens use the same settings with relative file paths.
- The judgement of a native Arabic reader. I matched sizes by measuring letter heights and by eye, so Kevin or another Lebanese reader should approve the Arabic before launch.
