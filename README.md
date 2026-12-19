# Kevin Aoun, portfolio

An offer page told as a short scroll story in line art, for startups and small companies. Why it is built this way: `docs/superpowers/specs/2026-12-17-offer-first-redesign-design.md`, then `docs/superpowers/specs/2026-12-19-round-2-design.md`.

1. **The opening.** Who Kevin is and who he helps, beside one transistor with electrons flashing through it. Its button goes to the offer; Book a call stays in the bar.
2. **The offer.** "Which one are you?" as a flowchart: three cards (a big number, a pixel icon, the buyer's own words, what Kevin does) whose arrows meet at "Is one of these you?", which branches to keep scrolling, Book a call, or don't call me. On phones one card at a time, then the question. The arrows are `src/flow.js`.
3. **The logic gate.** The camera pulls out to a NAND gate, its parts named. From there the chip builds itself without words, up to the board.
4. **Where I've worked before.** Each place's logo, large, with one line of what came of it, over the finished board.
5. **The made-up company.** A calculator for the workbook's invented law firm: pick a model size and how many people use it, and the chip changes size and number, with the GPU, the monthly cost and its range. Buttons open the workbook the numbers come from and a sample plan for the same firm (`sample-plan/index.html`, its own page).
6. **Let's say we work together.** One map for the three offers, a row of it per stage of a robot assembling around the chip (Unitree's G1, from its published CAD meshes). On phones one row shows at a time.
7. **The rest.** Projects (a drawing beside the list on desktop, a swiped carousel on phones; the live avatar's is a live orb), "How I think" (Kevin's own words, and his certifications, small), and "Write to me", where a message shows the way a model reads it. The footer is a grove of Kevin's tree mark that follows the pointer and hides a puzzle: click lit colours in the right order (`ORDER` in `src/footer/field.js`) and each stays on; all five turn the grove gold.

Anywhere on the 3D stage, dragging sideways turns the subject about the vertical; three seconds after you let go it eases back. On touch screens a sideways swipe turns it and an up-and-down one still scrolls.

**Colours.** The page is blocks, the way a long website is, each in one of Kevin's own two-colour templates (`templates/`, kept out of the repo; sampled from the images, `PALETTES` in `src/palettes.js`), chosen for what it says: yellow (rust and amber) for the opening and the offer, red (wine) for where he has worked, green (forest and sage) for the calculator, pink (aubergine) for working together, then blue for Projects, red for how he thinks and yellow for the end, so the page ends in the colour it starts in; each section carries its palette in its markup (`data-pal`). Each palette is a pair of colours with a side for each theme: on the dark theme a dark ground with a light ink, on paper the inverse. Where Kevin made both sides as templates (rust and amber, forest and sage, aubergine and pink), each theme takes its own; the others swap. In the story, a beat's palette holds until the next beat's wipes up the screen, once its words have gone, over one screen of scroll, so the edge keeps pace with the page as the next block of a long page would; the edge runs along the brush's character cells, each crossing at its own random place within five rows, so it frays like a brush stroke. In a palette block everything is the ground, the ink or a tint of the ink: the 3D drawing is remapped in the edge shader (brightness sets each pixel's place between the pair's dark and light colour), the text, tokens and charts by CSS variables (`[data-pal]` in `base.css`, with each side's muted text set as light as it can go and still pass AA). The one exception is the footer's grove, whose puzzle needs five colours told apart: it keeps the token colours. Every block carries the templates' paper grain.

Under the palettes is the theme. Dark is the default: warm black. The five token colours come from the tokenizer's five token colours (purple, green, amber, red, blue): OpenAI's own on the dark page, pushed to fuller chroma at the same lightness, and deepened in OKLCH on paper so each passes AA as text in both themes (`--c0` to `--c4` in `base.css`, with the tokens' tints as `--tk0` to `--tk4`). Lists take them in order through `--hue`, the way a tokenizer colours consecutive tokens: each project, the 3D callouts' dots and the electrons. Light is paper with the same colours. Behind the story, on the 3D stage's empty ground, is a brush: a faint field of dots, one per character cell (10 × 18 px, from the screen's top left), that the pointer or a finger paints. A stroke is laid down along the path, broad and full when slow, thin and lighter when fast, its edges frayed by a fixed grain per cell; its characters ink up the ramp `.` `:` then the stroke's own hatching (`-` `\` `|` `/`, by its direction) `+` `#` in the block's ink (drawn after the palette remap, so it reads on every ground), and fade back down it within a second or so. `src/brush.js` keeps the map of ink and direction (`FADE`, the cell size `CW` × `CH`); the stage's edge shader draws a glyph per cell from it, out of an atlas of the page's monospace (`GLYPHS` and the resting and inked strength `grid` in `PALETTES`, in `src/scene/scene.js`). The bar leads with Kevin's tree mark in ink; on phones the mark alone stands for the name. Buttons wear the bar's glass, except the call to action. Switch themes with the button in the bar or `?theme=light`. The scrollbar, the phone browser's bar (theme-color) and the root behind an overscroll take the ground and ink of the block in the middle of the screen (`followBlocks` in `src/palettes.js`).

## Run it

```bash
npm install
npm run dev        # http://localhost:5173/
npm run build      # production build in dist/
npm run preview    # serve dist/
```

It deploys as static files (the contact box opens the visitor's mail app; nothing runs on a server): Cloudflare Workers builds it from GitHub on every push to `main` (`npm run build`, then `npx wrangler deploy`, which serves `dist/` as static assets per `wrangler.jsonc`). `public/_headers` lets browsers keep the hashed files under `/assets` for good. It is meant for https://kevinaoun.dev (the canonical and link-preview tags in `index.html`; the preview image is `public/og.jpg`), with the blog at https://blog.kevinaoun.dev.

## Where things live

| To change | Edit |
| --- | --- |
| Any words on the page (the opening, the offer, the steps, certifications, projects, links) | `src/content.js` |
| The GPU workbook and the calculator's numbers | `python3 scripts/business-case.py` writes `public/gpu-business-case.xlsx` and `src/data/chips.json` from one set of facts and assumptions (needs LibreOffice, `openpyxl` and `xlsxwriter`). `--check` compares all 810 combinations of the workbook's toggles with a separate calculation; run it after any change |
| The calculator on the page | `src/calc.js` (the answer, how big each chip is drawn), `placeChips` in `src/scene/scene.js` |
| Where Kevin has worked | `places` in `src/content.js`; the marks in `public/logos/` come from each company's own site (BMW's from Simple Icons) and are drawn in one colour as masks |
| The HTML of the story and the bar | `src/render.js`. It is rendered into `index.html` at build time by the plugin in `vite.config.js`, so the page reads without JavaScript. |
| Projects, contact, footer | `src/sections/render.js` (a project's drawing is `ART[name]`; one without gets its initial; the live avatar's orb is `src/sections/orb.js`), `src/sections/motion.js`, `src/styles/sections.css`; the contact form's live tokenizer is `src/contact.js`, with the o200k encoder in a worker (`src/contact.worker.js`) that loads on first focus |
| Colours, type, the bar, the tokenizer view | `src/styles/base.css` (both themes' tokens and the palette blocks), `src/palettes.js` (the palettes, the deal, the grain), `src/tokens.js` (token markup and the Text / Token IDs switch) |
| The story's layout (stage, panels, labels, the offer, the calculator, the steps) | `src/styles/story.css` |
| Scroll choreography | `src/story.js`: the schedule (how long each beat holds, in screens; the chip build's moves are 'flow' moves, not eased, with barely a pause at each scale, so it reads as one quick pull-out), the slow bands (around each panel's words the scroll moves the story at half its pace, a short band as they settle and another as they start to leave, so an overshoot has room to come back; `RATE`), one anime.js timeline synced to scroll, everything that follows from it, and each beat's palette and the wipes between them |
| The 3D models | `src/scene/models.js` (boxes from the transistor up to the board, in real millimetres from the die up) and `src/scene/textures.js` (die floorplan, interposer, board traces) |
| The robot | `src/scene/robot.js` (loads `public/robot.bin`; each link's exploded pose, the assembly order, the light-up), its camera keys `arm` to `body` in `src/scene/scene.js`. `public/robot.bin` is built by `node scripts/robot.mjs <unitree_ros>/robots/g1_description` (the pose, the simplification budget and the head's place on the chip are at its top) |
| Camera keys, palettes, the edge-drawing pass, electrons | `src/scene/scene.js` (`KEYS`, `PALETTES`), `src/scene/streaks.js` |
| Label placement | `src/scene/callouts.js` (lanes outside the subject, sorted so leaders never cross; `_selfTest()` checks it); only the NAND gate has labels now (`L.labels` in `models.js`) |
| The footer's grove of tree marks | `src/footer/mark.js` (the mark's path: a fatter version of the deckify brand kit's, with the original kept as `MARK_PATH_ORIGINAL`; the favicon carries the same path alone, cropped to its bounds, washed in the holographic gradient of Kevin's black template; the original in `dev/favicon-original.svg`), `src/footer/field.js`, `src/styles/footer.css` |

Pages under `dev/` (`sections.html`, `footer.html`) are work benches; they are not part of the build. `?debug` exposes the 3D scene on `window.__scene` and the story's schedule (each beat's place, in svh) on `window.__story`.

## Notes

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
