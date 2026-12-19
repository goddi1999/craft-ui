---
name: build-color-tokens
description: Builds a colour system in OKLCH, with a ramp per hue, semantic roles that come in background and foreground pairs, light and dark values and state colours, and checks every pair for contrast. Use when adding or changing brand colours, a theme, dark mode, or a semantic colour such as warning or success.
---

# Build Color Tokens

## What It Does

Closes one failure mode: **colours added one hex at a time.** Each new screen brings a slightly different blue, dark mode needs every value twice, and nobody knows which text is readable on which background. Here colours come from ramps, components use roles, and every pair has a measured contrast.

## When to Reach for It

- "Add our brand colour", "set up dark mode", "I need a warning colour", "make a palette from this blue"
- A codebase with raw hex values in its components

Use **tokenize** for the token file, its tiers and the build. Use **generate-design-systems** to read the colours of an existing website. Use **audit-a11y** for a full accessibility audit; this skill checks colour contrast only.

## Prerequisites & Seams

- The brand colours, as hex or OKLCH
- Where the theme lives: the CSS file with `:root` and `.dark`, or the token file
- [reference.md](reference.md): ramp starting values, the naming grammar, the shadcn snippet and the contrast script. Read it before step 3.

## Process

1. **Take inventory.** Search the code for hex, `rgb(`, `hsl(` and existing colour variables. Signal: the list of distinct colours with a count.
2. **Choose the hues.** One neutral, one brand, and the status hues the product needs (success, warning, danger, info). Convert each to `oklch(L C H)` and note its H. Signal: one row per hue with its H.
3. **Generate a ramp per hue.** Eleven steps, 50 to 950. Keep H fixed, step L down, and lower C at both ends. Tint the neutral with the brand hue at C ≤ 0.02. Signal: a ramp table, shown as swatches in the browser.
4. **Map roles to steps.** Components get semantic names, each pointing at a ramp step, with one value under `:root` and one under `.dark`. Every surface role gets a `-foreground` partner. Follow the names the repo already uses (reference.md lists shadcn's). Signal: every background role has a foreground role.
5. **Derive states.** Hover, pressed and disabled come from the base with relative colour syntax, not from new hex values. Signal: no state colour is a literal.
6. **Measure contrast** for every background/foreground pair, in light and dark, with the script in reference.md. Text needs 4.5:1. Large text, borders of controls, icons and the focus ring need 3:1. Signal: a table of pairs with ratios, none failing.
7. **Close the door.** Replace raw colours in components with roles. Signal: the search from step 1 finds colour literals only in the theme file.

## Rules & Constraints

- **Never** put a hex, `rgb()` or `hsl()` value in a component.
- **Never** add a background role without its foreground.
- **Never** judge contrast by the difference in L. Measure the ratio.
- **Never** use colour as the only signal for a state. Add an icon, a label or a shape.
- **Never** put grey text on a coloured background. Use a lighter or darker step of the same hue.
- **Never** raise chroma for wide-gamut screens outside `@media (color-gamut: p3)`.

## Deliverables

1. The ramp table per hue
2. The role table: role → step in light → step in dark
3. The contrast table, all pairs passing
4. The theme diff, and the count of colour literals left in components (0)
