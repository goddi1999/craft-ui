# Set Type: reference

## Ranges

| Property | Range | Default here | Source |
| --- | --- | --- | --- |
| Body size (web) | 15–25 px | 16–18 px | Butterick, Practical Typography, summary of key rules |
| Line spacing | 120–145% of the size | 1.5 for body, 1.1–1.25 for headings | Butterick |
| Line length | 45–90 characters | `max-width: 65ch` | Butterick 45–90; Refactoring UI 45–75 (second-hand notes). 65 satisfies both |
| Caps letterspacing | 5–12% | `0.08em` | Butterick |
| Paragraph spacing | 4–10 pt, or a first-line indent of 1–4× the size, never both | space between | Butterick |
| Minimum on iOS | 11 pt, default body 17 pt | — | Apple HIG, Accessibility |
| Text must scale to | 200% | — | Apple HIG; WCAG 1.4.4 |

## Scales

**Compact web scale (px)**, for product UI: 12 · 14 · 16 · 18 · 20 · 24 · 30 · 36 (+ 48, 60 for marketing pages only).

**Material 3 type scale** (size / line height), when the product follows Material:

| Role | Large | Medium | Small |
| --- | --- | --- | --- |
| display | 57/64 | 45/52 | 36/44 |
| headline | 32/40 | 28/36 | 24/32 |
| title | 22/28 | 16/24 | 14/20 |
| body | 16/24 | 14/20 | 12/16 |
| label | 14/20 | 12/16 | 11/16 |

In UI text, keep line heights on multiples of 4 px (16/24, 14/20), so text lines up with the spacing scale.

## Measuring snippet

Run in the browser console. Replace the selector with the body text element.

```js
const el = document.querySelector('main p');
const cs = getComputedStyle(el);
const ctx = document.createElement('canvas').getContext('2d');
ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
const avg = ctx.measureText('abcdefghijklmnopqrstuvwxyz').width / 26;
({ size: cs.fontSize, lineHeight: cs.lineHeight, charsPerLine: Math.round(el.clientWidth / avg) });
```

To list every font size in use:

```js
[...new Set([...document.querySelectorAll('body *')].map(e => getComputedStyle(e).fontSize))].sort((a, b) => parseFloat(a) - parseFloat(b));
```

## Quotes by language

| Language | Primary | Nested |
| --- | --- | --- |
| English | “…” | ‘…’ |
| German | „…“ | ‚…‘ |

Put the typographic characters in the translation strings, not in the code.

## Sources

- https://practicaltypography.com/summary-of-key-rules.html
- https://practicaltypography.com/line-length.html
- https://refactoringui.com/ (chapter "Designing text")
- https://developer.apple.com/design/human-interface-guidelines/accessibility
