---
name: set-type
description: Sets body size, line height, line length and a type scale for a page or component, then the details such as emphasis, caps spacing, hyphenation and quotes. Use when text is hard to read, a type scale is needed, or the user asks to fix typography, fonts or text hierarchy.
---

# Set Type

## What It Does

Closes one failure mode: **text set by eye.** Sizes are picked one at a time, lines run across the whole screen, and every heading gets its own size. Here body text is decided first, from measured values, and every other size comes from one scale.

## When to Reach for It

- "The text is hard to read", "fix the typography", "set up a type scale", "which font sizes should I use?"
- A page with more than about eight different font sizes

Use **space-on-grid** for the space between text blocks. Use **build-color-tokens** for text colour and contrast. Use **tokenize** to store the finished scale as tokens.

## Prerequisites & Seams

- The page or component, running in the browser pane
- [reference.md](reference.md): the ranges, two ready scales and the measuring snippet. Read it before step 2.

## Process

1. **Measure the body text.** Find the longest running text. Record its computed `font-size`, its `line-height` and its characters per line (snippet in reference.md), at 375 px and 1280 px. Signal: three numbers per width.
2. **Set the body first.** Size 16–18 px. Unitless `line-height` between 1.2 and 1.45, higher for longer lines. `max-width: 65ch` on running text. Signal: the three numbers are inside the ranges at both widths.
3. **Build one scale.** At most eight sizes, taken from a scale in reference.md. Replace every other size in the code with the nearest step. Signal: a search for font sizes returns only scale steps.
4. **Make hierarchy with weight and colour before size.** Two weights (400 or 500, and 600 or 700) and two or three text colours. Signal: no weight below 400, and no heading that differs from body only by size.
5. **Set the details.** Caps and small caps get `letter-spacing: 0.05em` to `0.12em`. Number columns get `font-variant-numeric: tabular-nums`. Set `lang` on the document and `hyphens: auto` where long words break the layout. Use the quotes of the language. Signal: each rule is in the diff or is marked "not present on this page".
6. **Verify.** Screenshot at 375 px and 1280 px, then at 200% zoom. Signal: a before/after table of the measured values, and no clipped or overlapping text at 200%.

## Rules & Constraints

- **Never** use a font size that is not on the scale.
- **Never** set `line-height` in px on running text.
- **Never** use bold and italic together, or underline anything that is not a link.
- **Never** set more than one line in all caps.
- **Never** justify text without hyphenation.
- **Never** load fonts from a third-party CDN in a product with EU users. Self-host them.
- **Never** go below 16 px for body text or for an input: smaller inputs make iOS zoom the page.

## Deliverables

1. The before/after table: size, line height and characters per line at both widths
2. The scale, as a list of steps with their use
3. The diff, and the three screenshots
