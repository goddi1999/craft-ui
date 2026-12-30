# Golden Ratio: reference

## Which ratio

Take the first row that fits.

| Situation | Ratio | Build |
| --- | --- | --- |
| One part holds fixed-width content (navigation, tools, filters) | fixed + rest | `240px minmax(0, 1fr)` (240–320 px) |
| Both parts matter equally (before/after, two choices) | 1 : 1 | `repeat(2, minmax(0, 1fr))` |
| The shape comes from the material (video, screenshots, product photos) | the ratio of the material | `aspect-ratio: 16 / 9`, `4 / 3`, `1` |
| One part leads, the second is worked in or read too, and both gain from width | φ, 61.8 : 38.2 | `minmax(0, 1.618fr) minmax(0, 1fr)` |
| One part leads, the second is only glanced at | 2 : 1 up to 3 : 1 | `minmax(0, 2fr) minmax(0, 1fr)` |
| A free shape (card, hero, cover) with no given material | 8 : 5 | `aspect-ratio: 8 / 5` |

8 : 5 is 1.6, which is 1.1% from φ. Other shapes: 3 : 2 is 7% narrower, 16 : 9 is 10% wider, 4 : 3 is 18% narrower.

## Formulas

`W` = width of the container that holds only the two parts, `g` = gap.

```
W     = screen − page padding − fixed parts − their gaps

large = (W − g) × 0.618
small = (W − g) × 0.382

switch width = the larger of   small minimum × 2.618 + g
                               large minimum × 1.618 + g      round up

switch for a fixed part beside them = page padding + fixed part + its gap + large minimum
```

| Container, gap 24 | Large | Small |
| --- | --- | --- |
| 768 | 460 | 284 |
| 1024 | 618 | 382 |
| 1280 | 776 | 480 |
| 1440 | 875 | 541 |
| 1920 | 1172 | 724 |

| Small part needs at least | Switch width, gap 24 |
| --- | --- |
| 280 | 758 |
| 320 | 862 |
| 360 | 967 |

Example, three areas: navigation 240, editor, AI chat (minimum 320), page padding 2 × 24, gaps 24. On a 1280 px screen `W` = 1280 − 48 − 240 − 24 = 968, so editor 583 and chat 361. The pair switches at `W` = 862, which is a 1174 px screen.

To find a minimum, set the part to `width: min-content` in the browser, read its width, undo it, then round up to a step that still reads well. Running text has almost no `min-content`: give it at least 280 px.

`1000 ÷ 1.618 = 618` is only right without a gap. With a 24 px gap it is 603 and 373.

## CSS

```css
.split-host { container-type: inline-size; }
.split { display: grid; gap: 24px; }

/* small part needs 320: 320 × 2.618 + 24 = 862 */
@container (min-width: 862px) {
  .split { grid-template-columns: minmax(0, 1.618fr) minmax(0, 1fr); }
}
```

- `fr` divides what is left after the gap, so the ratio stays exact. `61.8%` and `38.2%` plus a gap overflow.
- Plain `1.618fr 1fr` lets long content push the ratio away. `minmax(0, …)` prevents it.
- A container query is right when the split sits inside an app shell: the sidebar takes part of the screen.
- Tailwind: `@container` on the parent, `@min-[862px]:grid-cols-[minmax(0,1.618fr)_minmax(0,1fr)]` on the grid.

Vertical split: the same with `grid-template-rows` and a fixed height.

## Picture crop and focal point

Put the subject on a line at 38.2% or 61.8% of the width or height, on the side that leaves space in the direction the subject looks or moves. The rule of thirds puts the lines at 33.3% and 66.7%, so either works. A centred subject is right for symmetry, faces in avatars and product shots.

`object-position` percentages are not the position of the subject. To bring a subject at `s` (share of the picture width) to `t` (share of the box width), with the scaled picture width `P` and the box width `B`:

```
object-position-x = (t × B − s × P) ÷ (B − P)      limit to 0–100%
```

If the result is outside 0–100%, the picture has no room left there: crop closer or accept the nearest edge. The same formula works for the height.

## Measuring snippet

Replace the selector with the grid. It works for columns; for rows use `height`.

```js
const kids = [...document.querySelector('.split').children].map(e => e.getBoundingClientRect());
const [a, b] = kids.map(r => r.width);
const sideBySide = kids[0].right <= kids[1].left || kids[1].right <= kids[0].left;
({ a, b, sideBySide, ratio: +(Math.max(a, b) / Math.min(a, b)).toFixed(3), overflow: document.documentElement.scrollWidth > innerWidth ? document.documentElement.scrollWidth - innerWidth : '', clipped: [...document.querySelectorAll('.split *')].filter(e => e.scrollWidth > e.clientWidth + 1 && e.clientWidth && getComputedStyle(e).display !== 'inline').map(e => e.tagName.toLowerCase() + '.' + e.className) });
```

## Evidence

Read on 2026-12-26.

| Claim | What the sources say |
| --- | --- |
| People prefer golden rectangles | Mixed. Fechner (1876) found it. Phillips et al. (2010) write that there is significant evidence against it since, and did not find it in their own test |
| … any golden shape | Not for triangles: people preferred compact ones, with no peak at φ (PMC3485848) |
| … over nearby ratios | Compared in pairs: φ against 1.5 came out 50 to 50, φ won against 1.8 (57.5% where the difference was significant). Overall 53%. Tested on pictures of people, art and shapes, not on interfaces (PMC9787369) |
| Everyone agrees | No. McManus found a weak group preference, with strong and stable differences between people (reported in PMC4937063) |
| It suits a type scale | Seldom. The steps are so large that few sizes remain, above all on phones (Zell Liew). Landing pages bear a higher ratio, dashboards and phones a lower one (Imperavi) |
| It suits a web layout | As a loose grid for main content and sidebar. It cannot hold at every screen width (NN/g) |
| The Parthenon and the pyramids were built with it | Disputed. Markowsky (1992) calls such claims false or misleading. Known here from search excerpts only |

## Sources

- https://www.nngroup.com/articles/golden-ratio-ui-design/ (repeats the Parthenon and Mona Lisa claims as fact)
- https://pmc.ncbi.nlm.nih.gov/articles/PMC9787369/
- https://pmc.ncbi.nlm.nih.gov/articles/PMC3485848/
- https://pmc.ncbi.nlm.nih.gov/articles/PMC4937063/
- Phillips, Norman, Beers (2010), Fechner's Aesthetics Revisited, Seeing and Perceiving 23, 263–271
- https://zellwk.com/blog/responsive-modular-scale/
- https://imperavi.com/books/ui-typography/principles/modular-scale/
- https://mathworld.wolfram.com/GoldenRatio.html
