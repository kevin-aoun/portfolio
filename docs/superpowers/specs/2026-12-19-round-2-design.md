# Round 2: the page from the buyer's side

Approved by Kevin on 2026-12-19 ("go ahead and build the round-2 version"), from the mockup and the proposal.
Research notes: `.taste-skill/research/winning offers/` (kept out of the repo).

## Why
Round 1 read like a CV with an offer bolted on: the call came too early, the three offers were labels, proof was
small and crowded, and "If you hire me" was one process for three different jobs. The buyers are startups and
small companies (founder, CTO, owner), not big tech.

## What changes, beat by beat (same scroll story, same palettes)
1. **Opening (rust):** "I help startups and small companies find where it saves them time and money, then I
   build it." The button is "See which one is you ↓" and goes to the offer; Book a call stays in the bar.
2. **Offer (rust):** "Which one are you?" as a flowchart. Three cards, each a big numeral, a 12 × 12 pixel icon
   (bill, route, hammer), the buyer's own sentence and what Kevin does. Arrows meet at "Is one of these you?",
   which branches to Not really / Yes, that's us [Book a call] / We want AI everywhere: Don't call me.
   Phones: one card at a time in the same place, then the question and its answers (Yes first).
3. **Logic gate (azure):** no words now, only the part labels. "First, what to build" is gone.
4. **Board (wine):** "Where I've worked before": each logo large with one line of what came of it, and the NDA
   note. "Then I build it" is gone.
5. **Chip (forest):** "I can't show you a client's numbers, so I made up a company." The law firm from the
   workbook. Buttons: "Open the sample spreadsheet" and "Open a sample plan" (a new page, `/sample-plan/`, the
   same invented firm, clearly labelled as made up). "Get the full Excel" is gone.
6. **Robot (aubergine):** "Let's say we work together": one map, a shared start (the call, one page), then lane 1
   (the bill) and lanes 2 and 3 (the plan), which fork into "your team builds it" or "I build the first one".
   Its boxes come on with the robot's stages. No bold-label-plus-explanation lines.
7. **Projects:** unchanged.
8. **How I think (new section, wine):** Kevin's line, his story and his photo when he sends them, and the three
   certificates, small. Empty fields render nothing.
9. **Contact and footer:** unchanged.

## Constraints
- Every claim stays Kevin's own (his CV); nothing invented except the clearly labelled sample company.
- Not pushed until Kevin says so. Before then he confirms: the Gaya, inmind and BMW lines next to their logos
  under NDA, the durations on the map, and sends his story and photo.

## Approaches considered
- Rebuild as a plain scrolling page like the mockup: loses the 3D story he likes. Rejected.
- Keep the story and put the new sections in its beats (chosen): the mockup already followed the beats' palettes.
- Flowchart in a separate section under the opening: breaks the pinned story's start. Rejected.

## Builder's calls
- Arrows are drawn by a small module from the boxes' layout offsets (transforms ignored), and come on with the
  box they point to.
- Steps that share a moment carry the same `data-step` number.
