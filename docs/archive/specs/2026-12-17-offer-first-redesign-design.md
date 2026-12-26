# Offer-first redesign

Status: approved by Kevin on 2026-12-17, with the "don't call me" line and the hiring steps added at his request.

## Intent

A prospect should know what Kevin can do for them, why to believe it, and how to book a call by the end of
their first scroll. The animations stay, but each one now carries part of the offer.

- **Goals:** clear offer, immediate proof, one main action (Book a call), compact page, human copy, a clean phone version.
- **Non-goals:** new 3D models, a new visual style, a pricing page, a CMS.
- **Failure looks like:** copy that sounds AI-written, a CV in scroll form, an invented result, a button below a long animation.

## Baseline (390 × 844 phone, simulated, dark theme)

37 screens, about 900 words. The story takes 30 of the screens. Target: about 12 screens and 350 words.

## Positioning

The honest one in AI: AI doesn't belong everywhere, and Kevin says where it does and where it doesn't. The page
shows this instead of claiming it, so the words "no BS" never appear.

He wants to come across as someone who cares about what he builds and who he builds it for. So the copy starts from
the client's problem, admits when AI is the wrong answer, and uses no pressure: no countdowns, fake scarcity or
invented praise.

## Page order

1. **Opening.** The transistor, "Kevin Aoun, AI engineer", one line, and Book a call straight away.
2. **The offer** (one pinned screen). The three options appear one by one, then stay together. Under them: company
   logos, three small badges, the button again, and the line for people who are not buyers.
3. **What to build first.** Logic gate.
4. **Building it.** The chip assembles in one continuous move.
5. **Which chip do you need?** The finished chip becomes a small calculator (below), with the Excel download.
6. **Robot: what happens when you hire me.** It already assembles in four stages (arms, torso, legs, head), so each
   stage carries one short step. Faster than today, ending on the button. The dive back into its head is removed.
7. **Projects.** Live avatar, HELIN, Quantum state preparation.
8. **Contact and footer.** Message box kept, made shorter. Writing becomes the Blog link.

Removed: "Hey, I'm Kevin", "Cards on the table", the sliding "Now it can talk" text, the skills chart, the
Certifications, Writing and Work sections, the LocalFi card, the under-construction strip.

Navigation: What I do, Projects, Contact, and Book a call.

## Copy (draft for Kevin to rewrite)

Built from his own messages and his November 2026 CV. He dislikes "make it pay", so no "pays" wording.

- **Opening:** AI doesn't belong everywhere. I find where it saves you time and money, and I build it.
- **Option 1:** Your team can code, but needs the AI blueprint. / I tell you where AI is worth it, where it isn't, and what to use.
- **Option 2:** You need the blueprint and someone to build it. / I do both, through to production.
- **Option 3:** You already run AI and the bill is too high. / I find what to cut. Last time: 37% off hosting.
- **Button:** If this is you: Book a call.
- **Aside:** Want AI everywhere? Don't call me. / Just looking? Keep scrolling. You'll probably enjoy the animations.
  Used once, after the options and the button, so it filters the wrong clients and not the right ones.
- **Logos label:** Where I've worked before.
- **Gate, "What to build first":** At Gaya I sit with insurance carriers and brokers and turn messy workflows into a plan, most important first.
- **Chip, "Then I build it":** Agents that submit insurance quotes: manual handling time cut by 3x. A local LLM pipeline at BMW: 25k+ queries a day.
- **Calculator, "Which chip do you need?":** Pick a model and how many people will use it. / Get the full Excel.
- **Robot steps** (Kevin to correct; this is a guess at how he works):
  1. We talk. You tell me what's slow or expensive. If AI isn't the answer, I'll say so.
  2. You get the blueprint. Where AI is worth it, where it isn't, and what it costs.
  3. I build it. With your team, or for them.
  4. It's yours. I stay until your team can run it.
- **Robot, last line:** I care about what I build and who I build it for. Book a call.

The page description for Google and LinkedIn is updated to match the opening line.

## Company logos

Gaya, inmind.ai, BMW Group, Lebanese American University. One line, one solid colour: the accent of whichever
palette they sit on, in both themes. Labelled "Where I've worked before", never "clients". Official files only.

Risk: BMW's public notices grant no licence to use its marks, and recolouring may break its brand rules.
Kevin asked for logos. Fallback with the same layout: company names set in the site's typeface.

## Chip calculator

- Two rows of buttons: model size (small, medium, large) and people using it (three steps). Rent or buy is in the Excel only.
- The chip responds: it grows from small to big to huge, and repeats when more than one is needed. One smooth move per
  click, no extra effects; with reduced motion it switches instantly.
- The answer is one line: which GPU, how many, and the monthly cost with its range.
- It uses the same numbers as the Excel's expected scenario. A test compares every button combination with the workbook.
- The chip sizes are illustrative, not scale drawings of each GPU.
- Buttons, not dropdowns, so it works with a thumb while the page scrolls. Keyboard and screen readers work too.

## Sample business case (Excel)

Use case: an invented company wants to run a language model on its own GPUs. Which GPU, how many, what does it cost?
Labelled as a sample with an invented company on every sheet. No employer or client file is used as a source.

Three sheets:

1. **Constants.** One row per value: name, value, unit, type, low / expected / high, source and date (or the reason).
   Facts blue, assumptions red. The type is also written in words, because red and green alone fail colour-blind readers.
   Includes workload, models, GPUs, rental and purchase prices, power, and lifetime.
2. **Calculations.** All green, no typed-in numbers, read top to bottom: memory needed, GPUs to fit it, GPUs to meet the
   load, buy cost, rent cost, total, cost per million tokens. Every GPU is calculated side by side.
3. **Charts.** Toggles at the top, the answer beside them (recommended GPU, how many, total cost), then cost by GPU,
   a tornado chart of what moves the price most, and the buy-versus-rent break-even.

Toggles: model, GPU (or "cheapest that fits"), precision, rent or buy, low / expected / high scenario.

Rules:
- Sensitivity uses ordinary formulas, not Excel's What-If Data Tables, macros, OFFSET or INDIRECT, so it recalculates anywhere.
- Purchase prices found so far are reseller quotes that disagree widely (H100 PCIe about $24k to $50k), so they are
  assumptions with a range, never facts. Rental prices get a source and a date.
- Throughput is modelled, marked as an assumption, and reuses the repo's checked GPU notes where they apply.
- Delivered as an .xlsx download from the site. A view-only Google Sheet would lock the toggles.

## Phone

- Fix the memory caption cut off at the right edge, and the empty gap under Writing (goes with the section).
- The offer, proof and button must fit one phone screen. If they do not, the badges shrink first.
- Check 360, 390 and 430 px wide, landscape, and both themes. Fix the faint light-theme transistor too.

## Approaches considered

- **A. Rework the current story (picked).** Keeps the 3D and palettes; changes order, length and words, and turns the cost chart into the calculator.
- **B. Plain offer page, animations on a second page.** Shortest, but hides what makes the site his.
- **C. Start over.** Most freedom, most risk, and throws away animations he likes.

## Build order

1. Workbook, so the page shows its real result.
2. New order, copy and shorter story.
3. Logos, badges, navigation, contact.
4. Chip calculator.
5. Phone and light-theme fixes.
6. Checks, then Kevin reviews locally. Commit and push only when he says so.

## Checks

- Workbook: every toggle combination recalculates without errors; results checked against an independent calculation.
- Page: screenshots at each width and theme, no clipped text, works without JavaScript and with reduced motion, links work.
- Length: measured again against 12 screens and 350 words.

## Kevin's to confirm

- His Gaya contract allows freelancing.
- The four hiring steps match how he really works, above all the promise in step 4.
