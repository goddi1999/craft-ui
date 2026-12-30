---
name: golden-ratio
description: Decides the proportion of a large division, such as two panes, a hero with text and picture, a card shape or an image crop, and builds it with the golden ratio (1.618, 61.8/38.2) or the ratio that fits better. Use when the user asks for the golden ratio in a layout or picture, how wide two columns or panes should be, which aspect ratio to use, or where the focal point of a picture goes. Not for font sizes (set-type) or spacing (space-on-grid).
---

# Golden Ratio

## What It Does

Closes one failure mode: **a ratio chosen before the content is known.** 61.8/38.2 gets applied because it sounds right, and then the small pane is too narrow for what is in it. Here the content decides whether φ fits, and the result is measured in the browser.

φ is a good default for "one part leads, the other matters too". It is a convention, not a proven law of beauty (evidence in [reference.md](reference.md#evidence)).

## When to Reach for It

- "Use the golden ratio here", "how wide should the chat panel be next to the editor?", "which aspect ratio for these cards?", "where do I crop this photo?"
- Two areas that share a width or height, with a split nobody can explain

Use **set-type** for font sizes and **space-on-grid** for padding, gaps and radius, also when the user asks for golden-ratio values there: the φ series (6, 10, 26, 42, 68) is off both scales. Use **hig-layout-hierarchy** to decide which area leads.

## Prerequisites & Seams

- The page, component or picture. For a new layout: what goes in each area
- [reference.md](reference.md): the ratio table, the formulas, CSS and the measuring snippet. Read it before step 2

## Process

1. **Name the parts.** For each: what it holds, whether it leads, the smallest width at which it still works (measure `min-content`, see reference.md), and whether it gains from more width. With three or more, take out the parts with fixed-width content first; the ratio is for the two that are left. For a picture: the focal point. Signal: a table with one row per part, and the pair is named.
2. **Choose the ratio for the pair** from the table in reference.md. Take the first row that fits. Signal: one sentence, "<ratio>, because <fact from step 1>". "Balanced" does not mean equal: ask step 1 whether one part leads. When the user asked for φ and another row fits, say so with the numbers, then follow the user's choice.
3. **Calculate at real widths.** For screens of 375, 768, 1280 and 1920 px: screen → container (minus padding, fixed parts and their gaps) → minus the gap → divide. Signal: a table with screen, container and both parts.
4. **Set the limits.** Work out the container width below which either part goes under its minimum (formula in reference.md). Below it the parts stack or one hides. A fixed part beside them gets its own switch and a place on the phone. Above it, cap running text at `65ch`. Signal: each switch in px as container and as screen width, with its calculation.
5. **Build it** with `fr` units, `aspect-ratio` or `object-position`, not with calculated pixel widths. A split the user can drag starts at the ratio and keeps the minimums. Signal: the diff.
6. **Measure.** Run the snippet from reference.md at the screen widths of step 3, and at the switch and 1 px below it. Take a screenshot at each. Signal: the measured ratio is within 2% of the chosen one wherever the parts sit side by side, and `overflow` and `clipped` are empty.

## Rules & Constraints

- **Never** keep φ when a part falls below its minimum width.
- **Never** use φ for a part whose content has a fixed width, such as navigation, a toolbar or a filter list.
- **Never** use φ for two parts of equal importance.
- **Never** nest φ more than two levels deep. After two levels the smallest part is already down to 15% of the width.
- **Never** draw a golden spiral over a finished design as proof. It fits almost anything.
- **Never** give beauty, nature, the brain, the Parthenon or the Mona Lisa as the reason for the ratio. Give the content fact from step 1.

## Deliverables

1. The parts table, the chosen ratio and its reason
2. The sizes per width, and the switch width with its calculation
3. The diff, the measured ratios and the screenshots
