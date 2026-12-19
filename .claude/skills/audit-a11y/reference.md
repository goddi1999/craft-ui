# Audit A11y: reference

WCAG 2.2 has been a W3C Recommendation since 5 October 2023. Target level: AA, which includes A.

## Commands

```bash
npx @axe-core/cli http://localhost:5173/route --exit
```

In the browser pane, when the CLI cannot reach the page (login, state): inject axe and run it.

```js
await import('https://cdn.jsdelivr.net/npm/axe-core@4/axe.min.js');
(await axe.run()).violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help }));
```

Reduced motion: emulate `prefers-reduced-motion: reduce` in the browser's rendering settings, or switch it on in the operating system.

## Checklist by criterion

| Criterion | Level | Check | Threshold or fix |
| --- | --- | --- | --- |
| 1.1.1 Non-text Content | A | Images, icons-only buttons | Alt text or `aria-label`; decorative images `alt=""` |
| 1.3.1 Info and Relationships | A | Headings, lists, tables, labels | Real elements, one `h1`, labels tied to fields |
| 1.4.1 Use of Color | A | States and errors | Never colour alone |
| 1.4.3 Contrast (Minimum) | AA | Text | 4.5:1; large text (24 px, or 18.66 px bold) 3:1 |
| 1.4.4 Resize Text | AA | 200% zoom | Nothing clipped or overlapping |
| 1.4.10 Reflow | AA | 320 px width | No horizontal scrolling for reading |
| 1.4.11 Non-text Contrast | AA | Control borders, icons, focus ring | 3:1. Disabled controls are exempt |
| 2.1.1 Keyboard | A | Every function | Works without a mouse |
| 2.1.2 No Keyboard Trap | A | Modals, embeds | Focus can always leave |
| 2.2.2 Pause, Stop, Hide | A | Auto-playing motion over 5 s | A pause control |
| 2.4.3 Focus Order | A | Tab order | Follows the reading order |
| 2.4.7 Focus Visible | AA | Focus indicator | Always visible |
| **2.4.11 Focus Not Obscured (Minimum)** | AA | Sticky header, cookie banner, chat widget | The focused element is never fully hidden. `scroll-padding-top` |
| **2.5.7 Dragging Movements** | AA | Sliders, sortable lists, canvas, pins | A path with single clicks: select, then click the target |
| **2.5.8 Target Size (Minimum)** | AA | Buttons, icons, links | 24 × 24 CSS px, or enough spacing. 44 px for touch |
| **3.2.6 Consistent Help** | A | Help, chat, contact | Same relative place on every page |
| 3.3.1 Error Identification | A | Form errors | Text at the field, `aria-invalid`, `aria-describedby` |
| 3.3.2 Labels or Instructions | A | Fields | A visible label; a placeholder is not a label |
| **3.3.7 Redundant Entry** | A | Multi-step forms | Prefill, or "same as above" |
| **3.3.8 Accessible Authentication (Minimum)** | AA | Login | Paste allowed, `autocomplete` set, no puzzle without an alternative |
| 4.1.2 Name, Role, Value | A | Custom controls | Role, name and state exposed |
| 4.1.3 Status Messages | AA | Toasts, saved, results count | `role="status"` or `aria-live` |

Bold rows are new in WCAG 2.2. The other new criteria are AAA: 2.4.12, 2.4.13 and 3.3.9. 4.1.1 Parsing was removed.

## Rules of ARIA

1. Use a native element when one exists.
2. Do not change native semantics unless you must.
3. Every interactive ARIA control works with the keyboard.
4. No `role="presentation"` or `aria-hidden="true"` on a focusable element.
5. Every interactive element has an accessible name.

A role is a promise. ARIA adds no behaviour: `role="button"` on a `div` still needs focus, Enter and Space.

## Focus management

- Opening a modal moves focus into it. Closing returns focus to the trigger.
- A route change in a single-page app moves focus to the new page's heading or main region.
- Composite widgets have one Tab stop and arrow keys inside.
- On submit with errors, focus goes to the error summary or the first invalid field.

## Reduced motion

```css
@media (prefers-reduced-motion: reduce) {
  .panel { transition: opacity 150ms; transform: none; }
}
```

Reduce, do not remove: keep fades and colour changes, drop movement, scaling, parallax and auto-playing effects. Large scaling and panning are the named triggers for people with vestibular disorders (MDN).

## Law, as context only

Germany's BFSG has applied since 28 June 2025 and points to EN 301 549. Products sold only to businesses are mostly outside it, but public bodies ask for accessibility in procurement. Whether a law applies to a product is a legal question. This skill reports criteria.

## Sources

- https://www.w3.org/TR/WCAG22/
- https://www.w3.org/WAI/standards-guidelines/wcag/new-in-22/
- https://www.w3.org/WAI/ARIA/apg/
- https://www.w3.org/TR/using-aria/
- https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
