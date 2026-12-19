# Space on Grid: reference

## Spacing scale

| Token | px | rem | Tailwind | Typical use |
| --- | --- | --- | --- | --- |
| space-1 | 4 | 0.25 | 1 | Icon to its label, label to its field |
| space-2 | 8 | 0.5 | 2 | Between items that form one unit |
| space-3 | 12 | 0.75 | 3 | Padding of small controls |
| space-4 | 16 | 1 | 4 | Between fields, card padding on mobile |
| space-6 | 24 | 1.5 | 6 | Card padding, between groups |
| space-8 | 32 | 2 | 8 | Between groups on desktop |
| space-12 | 48 | 3 | 12 | Between sections |
| space-16 | 64 | 4 | 16 | Between page sections |
| space-24 | 96 | 6 | 24 | Marketing sections |

Adjacent steps differ by at least about 25%, so two neighbouring steps never look the same.

Tailwind's unit is 0.25 rem, so its default spacing is already a 4 pt grid. Arbitrary values in square brackets are what breaks it.

## Hard grid and soft grid

- **Hard grid:** elements sit on fixed 8 pt cells.
- **Soft grid:** the distance between elements is a multiple of the base. This is how CSS works, and it is the one to use.

Type uses a 4 pt baseline: line heights are multiples of 4 (16/24, 14/20).

## Radius and shadow

| Radius | px | Use |
| --- | --- | --- |
| sm | 4 | Inputs, tags |
| md | 8 | Buttons, chips |
| lg | 12 | Cards |
| xl | 16 | Sheets, large panels |
| full | 9999 | Pills, avatars |

Nested corners: `inner = outer − padding`. A 16 px card with 8 px padding holds 8 px children.

Shadows: light comes from above, so the y offset is positive and larger than the x offset. A level can have two parts, a tight dark one and a wide soft one. Five levels are enough: flat, raised, overlay, modal, dragged.

## Off-grid snippet

Lists every element whose padding, margin or gap is not a multiple of 4.

```js
const props = ['paddingTop','paddingRight','paddingBottom','paddingLeft','marginTop','marginRight','marginBottom','marginLeft','rowGap','columnGap'];
const out = {};
for (const el of document.querySelectorAll('body *')) {
  const cs = getComputedStyle(el);
  for (const p of props) {
    const v = parseFloat(cs[p]);
    if (v && Math.abs(v) % 4 !== 0) (out[`${p}: ${cs[p]}`] ??= []).push(el.tagName.toLowerCase() + (el.className ? '.' + String(el.className).split(' ')[0] : ''));
  }
}
out;
```

Auto margins and centring produce fractional values. Ignore those.

## Sources

- https://spec.fm/specifics/8-pt-grid (Elliot Dahl)
- https://refactoringui.com/ (chapters "Layout and spacing", "Creating depth", "Finishing touches"; the numeric scale is from second-hand notes on the book)
- https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html (24 px)
- https://developer.apple.com/design/human-interface-guidelines/accessibility (44 pt)
