---
name: audit-a11y
description: Audits a page or flow against WCAG 2.2 AA (keyboard, focus, names and roles, contrast, target size, drag alternatives, forms, reduced motion), reports findings by success criterion and fixes them when asked. Use when the user asks for an accessibility audit or fix, or mentions WCAG, ARIA, screen readers, keyboard access, BFSG or the EAA.
---

# Audit A11y

## What It Does

Closes one failure mode: **"accessible" claimed from a green scanner.** An automated scan sees only part of the failures. It cannot tell that focus disappears under a sticky header or that a drag has no click alternative. Here the scan is the first step of several, and every finding carries its success criterion.

## When to Reach for It

- "Run an accessibility audit", "is this WCAG compliant?", "fix the keyboard navigation", "a screen reader cannot use this"
- Before a release to a public-sector or education customer

Use **compose-primitives** to build a widget with the right keyboard model. Use **animate** to implement a reduced-motion variant. Use **mobile-keyboard-layout** when the on-screen keyboard hides a field. Use **build-color-tokens** to repair a colour system. Use **audit-heuristics** for general usability.

## Prerequisites & Seams

- The pages or the flow, running in the browser pane
- The mode: **report only** or **report and fix**. Not stated → report only.
- [reference.md](reference.md): the checklist by criterion, the rules of ARIA and the commands. Read it before step 2.

## Process

1. **Fix the scope.** List the pages and the flow. Signal: a list of URLs or routes, and the mode.
2. **Run the automated scan** (axe, reference.md) on every page. Signal: the violation list, saved.
3. **Keyboard pass.** Put the mouse away. Tab through the whole flow. Check: everything reachable, the order follows the reading order, focus always visible and never fully covered, Esc closes and returns focus, no trap. Signal: the tab order written as a list, with each failure marked.
4. **Names and roles.** Read the accessibility tree of each page. Every control has a role and a name. Images have alt text. Fields have labels. Errors are linked to their field. Status changes are announced. Signal: a list of unnamed or wrongly named elements, or "none".
5. **Measure.** Contrast of text and of control borders. Target sizes. Layout at 320 px width and at 200% text zoom. Signal: measured values next to the thresholds in reference.md.
6. **Pointer and forms.** Every drag also works with single clicks. No value has to be typed twice. Login accepts paste and password managers. Help sits in the same place on every page. Signal: one line per check, pass or fail.
7. **Motion.** Turn on reduced motion. Movement is replaced by a fade; nothing essential vanishes. Signal: a screenshot or recording with the setting on.
8. **Report**, sorted by level A before AA: criterion · where · evidence · fix. In fix mode, fix and then repeat steps 2 and 3. Signal: the table; in fix mode a second scan with zero violations and a clean keyboard pass.

## Rules & Constraints

- **Never** state "WCAG compliant" or "accessible" from a scan alone. Say which steps were done.
- **Never** add ARIA where a native element does the job.
- **Never** put `aria-hidden` or `role="presentation"` on something that can take focus.
- **Never** use a `tabindex` above 0.
- **Never** remove the focus outline without a visible replacement.
- **Never** turn off zoom (`user-scalable=no`, `maximum-scale=1`).
- **Never** turn reduced motion into "no feedback". Keep opacity and colour changes.
- **Never** give legal advice. Say which criteria pass; whether a law applies is for a lawyer.

## Deliverables

1. The scope and what was checked by hand
2. The findings table by success criterion
3. In fix mode: the diff, the second scan and the second keyboard pass
