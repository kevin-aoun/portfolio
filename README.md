# Kevin Aoun, portfolio

An offer page told as a short scroll story in line art, in English (`/`) and Lebanese Arabic (`/ar/`, right to left; Kevin's own way of talking, to one person, with words like AI left in English). It is a funnel: each screen answers the next question a buyer has, and a button to the calendar comes back all the way down, its words following from what came before it (`cta` in `src/content.ts`).

1. **The hook.** “Apparently, AI can do your job. Which part do you wish it would?” A short explanation, three certification badges and one button to book a call. On scroll, the booking link moves to the bar.
2. **Here’s how I can help.** Four slides rotate every six seconds while in view. Hover or focus to stop. Arrows, dots and swipes only browse. “That’s us” opens the estimate for AI costs, first steps or automation. The final slide, “We want AI everywhere,” has a disabled “Book a call” button and leaves your selection unchanged.
3. **Let’s see what this is costing you.** Adjust two numbers to see extra AI spend, engineering workweeks committed to a build, or annual hours on a task (48 working weeks). These are costs, not promised savings. Without a selection the page shows the task example. “Change topic” returns to the questions. Only the selected topic and edited figures go into the editable booking note.
4. **How a project usually goes.** A close-up of the wrist separates into its parts before the view pulls back to the full robot (Unitree’s G1, from its published CAD meshes). As it assembles, the four project steps appear one card at a time. On phones, a line of steps with the newest one open.
5. **Talk is cheap.** The completed robot fades into results. Gaya, BMW Group and inmind.ai slide continuously, even under the pointer. Drag or use the arrow keys to browse. Reduced motion stops automatic scrolling.
6. **The rest.** Projects, FAQs, then Kevin’s cal.com calendar. It opens in the visitor’s time zone. Pick Beirut, Munich or Dubai, or open **More time zones** for cities in Europe, the Gulf and the US. Changing zones keeps the same appointment. The footer has contact links and a grove with a puzzle: click lit colours in the right order (`ORDER` in `src/footer/field.ts`).

**Wording rule.** Say how work usually goes, never a guarantee or a refund. What binds is the agreement both sides sign, and the process says so.

Anywhere on the 3D stage, dragging sideways turns the subject about the vertical; three seconds after you let go it eases back. On touch screens a sideways swipe turns it and an up-and-down one still scrolls.

**Colours.** The page is blocks, the way a long website is, each in one of Kevin's own two-colour templates (`PALETTES` in `src/palettes.ts`, shared with the LinkedIn editor), chosen for what it says: yellow (rust and amber) for the opening, blue (azure) for the offer, green (forest and sage) for the calculator, pink (aubergine) for the process, red (wine) for the results, then blue for Projects, red for the questions and ice for the calendar and the end; each section carries its palette in its markup (`data-pal`). Each palette is a pair of colours with a side for each theme: on the dark theme a dark ground with a light ink, on paper the inverse. Where Kevin made both sides as templates (rust and amber, forest and sage, aubergine and pink), each theme takes its own; the others swap. The opening blends into blue as the claim gives way to the offer. Later sections change colour between beats. In a palette block everything is the ground, the ink or a tint of the ink: the 3D drawing is remapped in the edge shader (brightness sets each pixel's place between the pair's dark and light colour), the text, tokens and charts by CSS variables (`[data-pal]` in `base.css`, with each side's muted text set as light as it can go and still pass AA). The one exception is the footer's grove, whose puzzle needs five colours told apart: it keeps the token colours. Every block carries the templates' paper grain.

Under the palettes is the theme. Dark is the default: warm black. The five token colours come from the tokenizer's five token colours (purple, green, amber, red, blue): OpenAI's own on the dark page, pushed to fuller chroma at the same lightness, and deepened in OKLCH on paper so each passes AA as text in both themes (`--c0` to `--c4` in `base.css`, with the tokens' tints as `--tk0` to `--tk4`). Lists take them in order through `--hue`, the way a tokenizer colours consecutive tokens: each project and the 3D callouts' dots. Light is paper with the same colours.

**ASCII brush.** Moving the pointer or swiping paints the dots behind the story. Scrolling without moving the pointer leaves a trail down one side, unless reduced motion is on. Slow strokes are broad and full; fast ones are thin and lighter. The characters rise from `.` to `:`, directional hatching (`-` `\` `|` `/`), `+` and `#`, then fade back to dots. The brush also works without WebGL.

Kevin’s Datum Diamond monogram appears in the floating glass bar, the footer grove and the browser tab. After the opening, the booking link moves into the bar. Switch themes with the button in the bar or `?theme=light`. The scrollbar, the phone browser's bar (theme-color) and the root behind an overscroll take the ground and ink of the current block (`followBlocks` in `src/palettes.ts`).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173/
npm run posts      # open the local LinkedIn editor
npm run check      # types
npm run build      # types, then the production build in dist/
npm run preview    # serve dist/
```

It deploys as static files (the calendar talks directly to cal.com's public API): Cloudflare Workers builds it from GitHub on every push to `main` (`npm run build`, then `npx wrangler deploy`, which serves `dist/` as static assets per `wrangler.jsonc`). `scripts/headers.mjs`, the last step of the build, writes `dist/_headers`: one rule for each hashed file, so browsers keep it for good and a missing file's 404 is not kept. It is meant for https://kevinaoun.dev (the canonical and link-preview tags in `index.html`; the preview images are `public/og.jpg` and `public/og-ar.jpg`), with the blog at https://blog.kevinaoun.dev.

## LinkedIn covers

With the dev server running, open `/brand/templates/`. Edit the headline, topic and byline, then choose a design, colour, typeface and size. Line breaks in the headline are preserved. Download the preview as a PNG. The editor stays out of the public site. The original JPEGs are local to `brand/templates/old/`.

## How it is built

TypeScript (strict), React and Vite. The page is rendered to static HTML at build time for each language (`src/render.tsx`, called by the plugin in `vite.config.ts`), so it reads without JavaScript. In the browser only the live parts ("islands", `src/islands`) become React, each its own download, those further down once the page is up (`load.ts`); the 3D story moves the rest itself. The components are shadcn's (`src/components/ui`), wearing the palettes through `src/styles/app.css`.

## Where things live

| To change | Edit |
| --- | --- |
| Any words on the page, in either language | `src/content.ts`. Both languages share one type, so a missing translation fails `npm run check` |
| The bar, the story's panels, the sections | `src/Page.tsx`, `src/sections/Projects.tsx` |
| The offer, the calculator, the process, the questions, the calendar | `src/islands/` (what the visitor picked is shared through `src/lib/choice.ts`) |
| Which cal.com event is booked | `eventTypeId` and `call` in `src/content.ts`; the API calls are in `src/lib/cal.ts` |
| The results’ logos | `places` in `src/content.ts` and `public/logos/`; drawn in one colour as masks. `size` enlarges one with small print. LAU's was cut from a 219 px file; replace it with a vector when there is one |
| Fonts and type sizes, per language | `src/styles/fonts.css`; why these fonts: `docs/research/fonts.md` |
| Colours and space | `src/styles/base.css` (`--margin` is every screen's outer margin, `--s1` to `--s6` the space inside them), `src/palettes.ts` |
| Layout of the story, of the sections | `src/styles/story.css`, `src/styles/sections.css` |
| Scroll choreography | `src/story.ts`: how long each beat holds, in screens; the slow bands around each panel's words (`RATE`); the palette cuts |
| The 3D | `src/scene/scene.ts` (camera `KEYS`, the edge-drawing pass; Arabic mirrors where the subject sits), `models.ts`, `robot.ts`, `textures.ts`, `frames.ts`. `public/robot.bin` is built by `node scripts/robot.mjs <unitree_ros>/robots/g1_description` |
| The dots behind the story | `src/brush.ts`; their strength at rest and inked is `mix(0.05, 0.9, m.r)` in `src/scene/scene.ts` |
| The GPU workbook | `python3 scripts/business-case.py` writes `public/gpu-business-case.xlsx` and `dev/gpu/chips.json` (needs LibreOffice, `openpyxl` and `xlsxwriter`). `--check` compares every combination of the workbook's toggles with a separate calculation. Preview the calculator locally at `/dev/gpu/`. |
| The calendar and time zones | `src/islands/Booking.tsx`, `src/lib/cal.ts` |
| The about page, the 404 page | the words in `about` in `src/content.ts`, `src/about.tsx`; `404.html`; both styled by `src/styles/about.css` |
| Titles, descriptions, structured data | `meta` in `src/content.ts`, `src/render.tsx`; `public/robots.txt`, `public/sitemap.xml` |
| System motion preference | `src/lib/still.ts` |
| Link previews | `node scripts/og.mjs` with `npm run dev` running writes `public/og.jpg` and `public/og-ar.jpg` from the opening |
| The footer's grove | `src/footer/`, `src/styles/footer.css` |

`dev/footer.html` is a work bench for the grove, not part of the build. `?debug` exposes the 3D scene on `window.__scene` and the story's schedule (each beat's place, in svh) on `window.__story`.

## Notes

- **Accessibility.** Aimed at WCAG 2.2 AA: one focus outline in the block's ink, every endless motion can be paused, panels scroll inside when zoom or wide text spacing makes their words too tall. Not yet tried with a real screen reader.
- **Phones.** A phone's browser bars leave about 660 px of a tall screen, so test at 390 × 664 and 375 × 548, not at the full 844. Everything pinned must fit there.
- **The GPU workbook.** Speeds are modelled from each GPU's published memory bandwidth, not measured, and card prices are reseller quotes from December 2026. The workbook marks every fact, assumption and calculation by colour.
- **`?shot`.** Turns off scroll smoothing, for screenshots.
- **Performance.** Text-only sections stop the 3D loop. The live camera caps its render buffer at 1.5 million pixels and reduces resolution on slow frames. Below 28 fps at minimum resolution, scrolling continues with pre-rendered poses to leave headroom for the 24 fps target.
- **No accelerated WebGL.** The wrist and robot use 64 pre-rendered poses tied to scroll. Open `/#wrist` to jump straight to the exploded hand. Regenerate the poses with `node scripts/robot-frames.mjs` (Chrome required).
- **Reduced motion.** The camera moves in steps, panels fade instead of moving, and the carousel waits for input. The robot's parts jump into place and it doesn't light up; a turned subject snaps back.
- **The orb.** The live avatar's card is drawn with `thinking-orbs` (MIT, Jakub Antalik), the library the avatar's own client uses, through its framework-free engine (`thinking-orbs/engine`), so no React reaches the page. It draws only while on screen, and holds still under reduced motion.
- **The robot.** The G1 meshes are Unitree's, BSD-3-Clause, simplified to about 54k triangles (0.5 MB on the 3D path); the notice ships as `public/robot-LICENSE.txt`. The Unitree logo plate is left out, and nothing claims Unitree's endorsement.
