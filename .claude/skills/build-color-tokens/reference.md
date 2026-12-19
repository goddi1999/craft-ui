# Build Color Tokens: reference

## OKLCH in one table

| Part | Range | Meaning |
| --- | --- | --- |
| L | 0–1 (or 0–100%) | Perceived lightness. The same L looks equally light in every hue |
| C | 0 to about 0.37 on real screens | Chroma, how colourful. 0 is grey |
| H | 0–360 | Hue angle: red ≈ 20, yellow ≈ 90, green ≈ 140, blue ≈ 220–260, purple ≈ 320 |

`oklch()` is Baseline widely available since May 2023 (MDN). Hue angles are not the same as in `hsl()`.

## Ramp starting values

There is no official L table for a 50–950 ramp. These are starting values. Adjust them until step 6 of the process passes.

| Step | 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| L | 0.97 | 0.93 | 0.87 | 0.79 | 0.70 | 0.62 | 0.53 | 0.45 | 0.37 | 0.28 | 0.20 |
| C, share of peak | 15% | 30% | 55% | 80% | 95% | 100% | 95% | 85% | 70% | 55% | 40% |

Take the peak C from the brand colour. Yellow and green reach their peak at a higher L than blue and red, so shift their brightest chroma two steps lighter.

Rule of thumb for text: black text is safe on L ≥ 0.87 (Evil Martians). Still measure.

## Naming grammar

`color` + **property** + **role** + **emphasis** + **state** (Atlassian Design System).

| Slot | Values |
| --- | --- |
| property | text, background, border, icon |
| role | neutral, brand, information, success, warning, danger |
| emphasis | subtlest, subtle, (default), bold |
| state | hovered, pressed, selected, focused, disabled |

Example: `color.background.danger.bold.hovered`.

## shadcn/ui roles

`background`, `foreground`, `card`, `popover`, `primary`, `secondary`, `muted`, `accent`, `destructive`, each surface with `-foreground`; `border`, `input` (field border), `ring` (focus colour), `chart-1` to `chart-5`, `sidebar-*`.

Adding a colour with Tailwind v4:

```css
:root { --warning: oklch(0.84 0.16 84); --warning-foreground: oklch(0.28 0.07 46); }
.dark { --warning: oklch(0.41 0.11 46); --warning-foreground: oklch(0.99 0.02 95); }

@theme inline {
  --color-warning: var(--warning);
  --color-warning-foreground: var(--warning-foreground);
}
```

This gives `bg-warning` and `text-warning-foreground`.

## States with relative colour

```css
--primary-hover: oklch(from var(--primary) calc(l - 0.06) c h);
--primary-pressed: oklch(from var(--primary) calc(l - 0.1) c h);
```

On dark surfaces, add to L instead of subtracting.

## Contrast script

```js
// node contrast.mjs   (npm i culori)
import { wcagContrast } from 'culori';
const pairs = [
  ['primary', 'oklch(0.53 0.19 262)', 'oklch(0.98 0.01 262)'],
];
for (const [name, bg, fg] of pairs) {
  const r = wcagContrast(bg, fg);
  console.log(name, r.toFixed(2), r >= 4.5 ? 'text ok' : r >= 3 ? 'large text and UI only' : 'FAIL');
}
```

| Pair | Minimum | WCAG |
| --- | --- | --- |
| Text on its background | 4.5:1 | 1.4.3 |
| Large text (24 px, or 18.66 px bold) | 3:1 | 1.4.3 |
| Control borders, icons, focus ring, selected state | 3:1 | 1.4.11 |
| Disabled controls, decoration | exempt | — |

## Sources

- https://evilmartians.com/chronicles/oklch-in-css-why-quit-rgb-hsl
- https://developer.mozilla.org/en-US/docs/Web/CSS/color_value/oklch
- https://atlassian.design/foundations/color
- https://ui.shadcn.com/docs/theming
- https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
