---
name: space-on-grid
description: Puts spacing, sizes, radius and shadows on a 4/8 pt scale and uses distance to show which elements belong together. Use when a layout looks cramped, uneven or slightly off, when spacing values are arbitrary, or when defining a spacing scale.
---

# Space on Grid

## What It Does

Closes one failure mode: **spacing picked by feel.** 13 px here, 18 px there, and the same gap inside a group as between two groups, so the eye cannot tell what belongs together. Here every distance comes from one scale, and a group is always tighter inside than outside.

## When to Reach for It

- "This layout looks off", "it feels cramped", "clean up the spacing", "define our spacing scale"
- Code with arbitrary values such as `p-[13px]` or `margin: 18px`

Use **hig-layout-hierarchy** to decide what comes first on the screen. Use **apply-ux-laws** to decide which grouping law matters. Use **set-type** for font sizes and line heights. Use **tokenize** to store the finished scale.

## Prerequisites & Seams

- The screen, running in the browser pane
- [reference.md](reference.md): the scales and the off-grid snippet. Read it before step 2.

## Process

1. **Take inventory.** Run the off-grid snippet (reference.md) and search the code for arbitrary spacing values. Signal: the list of values that are not multiples of 4.
2. **Fix the scale.** 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 px. Move every value to the nearest step. Signal: the snippet returns an empty list.
3. **Group by distance.** For each container, the gap inside a group is at least one step smaller than the gap between groups. Start with the larger candidate, then tighten. Signal: a table of container → inner gap → outer gap, with inner < outer in every row.
4. **Size the controls.** Control heights 32, 40 or 48 px. Icons 16, 20 or 24 px. Touch targets at least 44 × 44 px, and never under 24 × 24 px. Signal: no control height off the list.
5. **Set radius and shadow as scales.** One radius scale; an inner radius is the outer radius minus the padding. At most five shadow levels, offset downwards. Signal: every radius and shadow in the diff is a step.
6. **Remove borders that spacing can replace.** A border stays only where two areas would otherwise merge. Signal: the count of borders before and after.
7. **Verify.** Screenshot at 375 px and 1280 px, before and after. Signal: both pairs of screenshots, and the empty snippet result.

## Rules & Constraints

- **Never** use a spacing value that is not on the scale.
- **Never** use the same gap inside a group and between groups.
- **Never** stretch content to fill a wide screen. Give it a `max-width`.
- **Never** scale spacing with the viewport. On an odd width the padding stays on the scale and the content takes the rest.
- **Never** put a label at the same distance from two fields.

## Deliverables

1. The list of off-scale values, before and after
2. The inner/outer gap table
3. The diff, and the before/after screenshots at both widths
