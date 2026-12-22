# Kevin Aoun, portfolio

An offer page told as a short scroll story in line art, in English (`/`) and Lebanese Arabic (`/ar/`, right to left; Kevin's own way of talking, to one person, with words like AI left in English). It is a funnel: each screen answers the next question a buyer has, and a button to the calendar comes back all the way down, its words following from what came before it (`cta` in `src/content.ts`).

1. **The hook.** What a bad AI decision costs and what Kevin does about it, beside one transistor, with his certificates in the top corner and a ribbon of the places he has worked.
2. **Which one are you?** Three situations in the buyer's words, side by side; dotted lines bring all three to one question, "Sound like you?", which splits into yes and no. Picking one opens its path in 5 and goes into the booking's note. On phones the cards are a carousel (shadcn's, on Embla) that the scroll turns, and so does a swipe.
3. **Talk is cheap.** A band of cards running past under the board: a result for each place, and what someone there said once there is a quote (the title then becomes "Don't take my word for it"). They are places he worked, never "clients".
4. **What's the task everyone hates?** Tap the people stuck with it, drag how much of their week it takes, and a year is crossed off week by week until a date: "It's like someone doing nothing else until mid-May." (48 work weeks of 40 hours, four to a month.) It says what the task takes, never how much AI would save. One chip on the stage for each person.
5. **How a project usually goes.** A flowchart per offer (React Flow), told one step at a time as a robot is put together beside it (Unitree's G1, from its published CAD meshes). On phones, a line of steps with the newest one open; they never download React Flow.
6. **The rest.** Projects, questions, then Kevin's real cal.com calendar in the page's colours, a message box that shows a message the way a model reads it, and the footer's grove, which hides a puzzle: click lit colours in the right order (`ORDER` in `src/footer/field.ts`).

**Wording rule.** Say how work usually goes, never a guarantee or a refund. What binds is the agreement both sides sign, and the process says so.

Anywhere on the 3D stage, dragging sideways turns the subject about the vertical; three seconds after you let go it eases back. On touch screens a sideways swipe turns it and an up-and-down one still scrolls.

**Colours.** The page is blocks, the way a long website is, each in one of Kevin's own two-colour templates (`templates/`, kept out of the repo; sampled from the images, `PALETTES` in `src/palettes.ts`), chosen for what it says: yellow (rust and amber) for the opening, blue (azure) for the offer, red (wine) for the results, green (forest and sage) for the calculator, pink (aubergine) for the process, then blue for Projects, red for the questions and ice for the calendar and the end; each section carries its palette in its markup (`data-pal`). Each palette is a pair of colours with a side for each theme: on the dark theme a dark ground with a light ink, on paper the inverse. Where Kevin made both sides as templates (rust and amber, forest and sage, aubergine and pink), each theme takes its own; the others swap. In the story a beat's palette holds until halfway between its words leaving and the next ones coming in, then changes in one hard cut. In a palette block everything is the ground, the ink or a tint of the ink: the 3D drawing is remapped in the edge shader (brightness sets each pixel's place between the pair's dark and light colour), the text, tokens and charts by CSS variables (`[data-pal]` in `base.css`, with each side's muted text set as light as it can go and still pass AA). The one exception is the footer's grove, whose puzzle needs five colours told apart: it keeps the token colours. Every block carries the templates' paper grain.

Under the palettes is the theme. Dark is the default: warm black. The five token colours come from the tokenizer's five token colours (purple, green, amber, red, blue): OpenAI's own on the dark page, pushed to fuller chroma at the same lightness, and deepened in OKLCH on paper so each passes AA as text in both themes (`--c0` to `--c4` in `base.css`, with the tokens' tints as `--tk0` to `--tk4`). Lists take them in order through `--hue`, the way a tokenizer colours consecutive tokens: each project, the 3D callouts' dots and the electrons. Light is paper with the same colours. Behind the story, on the 3D stage's empty ground, is a brush: a faint field of dots, one per character cell (10 × 18 px, from the screen's top left), that the pointer or a finger paints. A stroke is laid down along the path, broad and full when slow, thin and lighter when fast, its edges frayed by a fixed grain per cell; its characters ink up the ramp `.` `:` then the stroke's own hatching (`-` `\` `|` `/`, by its direction) `+` `#` in the block's ink (drawn after the palette remap, so it reads on every ground), and fade back down it within a second or so. `src/brush.ts` keeps the map of ink and direction (`FADE`, the cell size `CW` × `CH`); the stage's edge shader draws a glyph per cell from it, out of an atlas of the page's monospace (`GLYPHS` and the resting and inked strength `grid` in `PALETTES`, in `src/scene/scene.ts`). The bar leads with Kevin's tree mark in ink, which stands for the name; on phones it lies flat across the top in the colours of the block under it (`followBlocks`), with the way to the calendar as its one button. Buttons wear the bar's glass, except the call to action. Switch themes with the button in the bar or `?theme=light`. The scrollbar, the phone browser's bar (theme-color) and the root behind an overscroll take the ground and ink of the block in the middle of the screen (`followBlocks` in `src/palettes.ts`).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173/
npm run check      # types
npm run build      # types, then the production build in dist/
npm run preview    # serve dist/
```

It deploys as static files (the message box opens the visitor's mail app and the calendar talks to cal.com's public API; nothing runs on a server): Cloudflare Workers builds it from GitHub on every push to `main` (`npm run build`, then `npx wrangler deploy`, which serves `dist/` as static assets per `wrangler.jsonc`). `scripts/headers.mjs`, the last step of the build, writes `dist/_headers`: one rule for each hashed file, so browsers keep it for good and a missing file's 404 is not kept. It is meant for https://kevinaoun.dev (the canonical and link-preview tags in `index.html`; the preview images are `public/og.jpg` and `public/og-ar.jpg`), with the blog at https://blog.kevinaoun.dev.

## How it is built

TypeScript (strict), React and Vite. The page is rendered to static HTML at build time for each language (`src/render.tsx`, called by the plugin in `vite.config.ts`), so it reads without JavaScript. In the browser only the live parts ("islands", `src/islands`) become React, each its own download, those further down once the page is up (`load.ts`); the 3D story moves the rest itself. The components are shadcn's (`src/components/ui`), wearing the palettes through `src/styles/app.css`.

## Where things live

| To change | Edit |
| --- | --- |
| Any words on the page, in either language | `src/content.ts`. Both languages share one type, so a missing translation fails `npm run check` |
| The bar, the story's panels, the sections | `src/Page.tsx`, `src/sections/Projects.tsx` |
| The offer, the calculator, the process, the questions, the calendar | `src/islands/` (what the visitor picked is shared through `src/lib/choice.ts`) |
| Which cal.com event is booked | `eventTypeId` and `call` in `src/content.ts`; the API calls are in `src/lib/cal.ts` |
| The ribbon's logos | `places` in `src/content.ts` and `public/logos/`; drawn in one colour as masks. `size` enlarges one with small print. LAU's was cut from a 219 px file; replace it with a vector when there is one |
| Fonts and type sizes, per language | `src/styles/fonts.css`; why these fonts: `.taste-skill/research/fonts.md` |
| Colours and space | `src/styles/base.css` (`--margin` is every screen's outer margin, `--s1` to `--s6` the space inside them), `src/palettes.ts` |
| Layout of the story, of the sections | `src/styles/story.css`, `src/styles/sections.css` |
| Scroll choreography | `src/story.ts`: how long each beat holds, in screens; the slow bands around each panel's words (`RATE`); the palette cuts |
| The 3D | `src/scene/scene.ts` (camera `KEYS`, the edge-drawing pass; Arabic mirrors where the subject sits), `models.ts`, `robot.ts`, `textures.ts`, `streaks.ts`. `public/robot.bin` is built by `node scripts/robot.mjs <unitree_ros>/robots/g1_description` |
| The dots behind the story | `src/brush.ts`; their strength at rest and inked is `mix(0.05, 0.9, m.r)` in `src/scene/scene.ts` |
| The GPU workbook and the sample plan's numbers | `python3 scripts/business-case.py` writes `public/gpu-business-case.xlsx` and `src/data/chips.json` (needs LibreOffice, `openpyxl` and `xlsxwriter`). `--check` compares every combination of the workbook's toggles with a separate calculation. The page is `sample-plan/index.html`, its calculator `src/islands/GpuCalc.tsx` |
| The message box's tokenizer | `src/contact.ts`, `src/contact.worker.ts`, `src/tokens.ts` |
| The about page, the 404 page | the words in `about` in `src/content.ts`, `src/about.tsx`; `404.html`; both styled by `src/styles/about.css` |
| What people say (the band's quotes) | `quotes` in `src/content.ts`. Without one, a card shows a marked placeholder on the local site and nothing on the live one. Real words only, with permission |
| Titles, descriptions, structured data | `meta` in `src/content.ts`, `src/render.tsx`; `public/robots.txt`, `public/sitemap.xml` |
| Pausing the motion | `src/lib/still.ts` |
| Link previews | `node scripts/og.mjs` with `npm run dev` running writes `public/og.jpg` and `public/og-ar.jpg` from the opening |
| The footer's grove | `src/footer/`, `src/styles/footer.css` |

`dev/footer.html` is a work bench for the grove, not part of the build. `?debug` exposes the 3D scene on `window.__scene` and the story's schedule (each beat's place, in svh) on `window.__story`.

## Notes

- **Accessibility.** Aimed at WCAG 2.2 AA: one focus outline in the block's ink, every endless motion can be paused, panels scroll inside when zoom or wide text spacing makes their words too tall. Not yet tried with a real screen reader.
- **Phones.** A phone's browser bars leave about 660 px of a tall screen, so test at 390 × 664 and 375 × 548, not at the full 844. Everything pinned must fit there.
- **Hardware numbers.** They are the NVIDIA H100 SXM's: 80 billion transistors, 814 mm², 132 SMs, 528 tensor cores, 50 MB L2, five live HBM3 stacks, 80 GB at 3.35 TB/s, up to 700 W.
- **Scale.** Below the die the drawing is schematic. The scale bar shows the real width at each step; the fin pitch is about 28 nm.
- **Electrons.** They cross only while the gate is on, in bursts. That is how a real switch behaves: current flows while the output node discharges, then stops.
- **The calculator's numbers.** Speeds are modelled from each GPU's published memory bandwidth, not measured, and card prices are reseller quotes from December 2026. The workbook marks every fact, assumption and calculation by colour.
- **Token IDs.** They are real o200k_base IDs (GPT-4o's tokenizer), and the page says so under every Token IDs view; Claude's tokenizer is not public. The token colours are the five OpenAI uses.
- **`?shot`.** Turns off scroll smoothing, for screenshots.
- **Performance.** Every shader compiles at load, so nothing stalls mid-scroll. The screen gets no depth buffer (nothing drawn there is depth-tested). On a machine without GPU acceleration the stage steps its resolution down to 60%.
- **No WebGL.** The panels still tell the story over an empty stage, without the scale bar.
- **Reduced motion.** The camera moves in steps, panels fade instead of moving, and there are no electrons or transitions. The robot's parts jump into place and it doesn't light up; a turned subject snaps back.
- **The orb.** The live avatar's card is drawn with `thinking-orbs` (MIT, Jakub Antalik), the library the avatar's own client uses, through its framework-free engine (`thinking-orbs/engine`), so no React reaches the page. It draws only while on screen, and holds still under reduced motion.
- **The robot.** The G1 meshes are Unitree's, BSD-3-Clause, simplified to about 54k triangles (0.5 MB, loaded once the page is idle); the notice ships as `public/robot-LICENSE.txt`. The Unitree logo plate is left out, and nothing claims Unitree's endorsement.
