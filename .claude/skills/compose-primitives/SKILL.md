---
name: compose-primitives
description: Builds an interactive widget on a headless primitive (Radix, Base UI, shadcn) and gives it every state, such as hover, focus, pressed, disabled, open, selected, invalid and loading. Use when building or fixing a dropdown, dialog, tabs, select, toggle, tooltip, popover or accordion, or when a component is missing states or keyboard behaviour.
---

# Compose Primitives

## What It Does

Closes one failure mode: **interactive widgets written by hand.** A `div` with a click handler opens a menu, but it has no keyboard support, no focus handling, and only the default and hover states were ever designed. Here the behaviour comes from a tested primitive, and the work is a state matrix that is filled in completely.

## When to Reach for It

- "Build a dropdown", "our dialog does not close on Esc", "add a disabled state", "make these tabs work with the keyboard"
- A widget whose states are switched by class names set in JavaScript

Use **shadcn-components** to decide where a reusable component lives and how its variants are declared. Use **animate** for the open and close motion. Use **design-states** for the loading, empty and error states of the data inside the widget. Use **audit-a11y** to audit a whole page. Use **pick-ui-library** when no primitive library is chosen yet.

## Prerequisites & Seams

- The primitive library of the repo and its existing `components/ui` folder
- [reference.md](reference.md): the state matrix, native elements and keyboard models. Read it before step 4.

## Process

1. **Name the pattern.** Match the widget to a native element or to a primitive (Dialog, Menu, Tabs, Select, Combobox, Switch, Tooltip, Accordion). Signal: one name. If a native element does the whole job (`button`, `a`, `details`, `dialog`, `select`), use it and go to step 4.
2. **Find or add the primitive.** Search `components/ui` first. Add a new one with the repo's own tooling. Signal: the import path, and no second component for the same pattern.
3. **Compose the parts.** One DOM element per part. Use `asChild` to put the behaviour on your own element. Forward `ref` and the remaining props. Signal: no extra wrapper element in the rendered DOM.
4. **Fill the state matrix** (reference.md): one row per state, with what changes and which attribute carries it. Style from attributes (`data-[state=open]:`, `data-disabled`, `aria-invalid`, `:focus-visible`). Signal: every row is filled or marked "cannot occur", and no state is styled through a class that JavaScript toggles.
5. **Offer both control modes.** Controlled (`value` with `onValueChange`) and uncontrolled (`defaultValue`). Model state as one string, not as several booleans. Signal: both usages type-check.
6. **Verify by hand in the browser.** Keyboard only: Tab, arrows, Enter, Space, Esc, and focus back on the trigger after closing. Then screenshot each state. Signal: the keyboard model matches reference.md, and there is one screenshot per matrix row.

## Rules & Constraints

- **Never** write your own focus trap, dismiss-on-outside-click, scroll lock or arrow-key handling when a primitive has it.
- **Never** make a `div` or `span` clickable.
- **Never** remove the ARIA attributes or the keyboard handlers a primitive sets.
- **Never** remove the focus outline without a visible replacement.
- **Never** show a hover style on touch devices. Put it behind `@media (hover: hover) and (pointer: fine)`.
- **Never** disable a control by opacity alone. Set `disabled` or `aria-disabled`.

## Deliverables

1. The component, built on the named primitive
2. The filled state matrix, one screenshot per row
3. The keyboard check: key → what happened
