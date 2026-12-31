# Drawing

The buddy is drawn with a pen, and light turns the drawing into the toy. There are two kinds of
drawing and one look that comes out of them.

| Name | When | Where it is drawn |
| --- | --- | --- |
| `part` | One thing changes: the hat (with bill and mouth), the skin (with the eyes, if they have to turn black or white), or the eyes. | On the toy. Everything else stays. |
| `character` | Two of hat, skin and mood change at once, or `draw` counts up. | On a dark board over the whole picture. |
| `soft-blueprint` | `look="soft-blueprint"`. | A `character` drawing that stops before the light and stays alive, in every mood and pose. |

```tsx
<MushroomBuddy color={hat} skin={skin} expression={mood} drawChanges />
<MushroomBuddy look="soft-blueprint" expression="laugh" />
<BuddyAvatar look="soft-blueprint" expression="laugh" />
```

A new mood alone is not drawn: the buddy acts it. `shocked` never is, it has a take of its own
(SHOCKED.md). `blueprint` is something else: flat shapes with their names, on paper.

## Brief

- **Idea:** what is new gets drawn.
- **Who moves:** a pen and a bar of light. The toy holds still for them.
- **Mood:** calm, made by hand, sure of itself.
- **Medium:** three.js with a 2D canvas on top. Written in frames of 1/30 s, shown at 60 fps.

## Principles

| Principle | What it does here |
| --- | --- |
| Staging | A `part` leaves everything else alone, so the eye goes to what changes. A `character` clears the stage first. |
| Timing | A `part` takes 1.3 to 1.6 s, a `character` 2.4 to 2.8 s: a small change is a small gesture. |
| Slow in and out | The pen goes from rest to rest. The light is a machine and moves evenly. |
| Anticipation | The old look goes dark, and helper lines run out to where the shape will be. |
| Overlap | Each shape starts 2 or 3 frames after the one before, large ones first and the face last. |
| Moving hold | The buddy slows down for the pen instead of freezing, and gets going again with the light. A `soft-blueprint` goes on breathing and blinking. |
| Solid drawing | In a `character` drawing it turns by 16°, which shows that the lines are a body. |

Left out on purpose: squash and stretch and exaggeration (a drawing is not soft), arcs (the outline
is the path), and secondary action (it would compete with the pen).

## Timing charts

Frames at 30 a second, from `BEATS` in `drawing/drawing.constants.ts`. `n` is the number of shapes.

### `part`

| Frame | What | Why |
| --- | --- | --- |
| 0 – 5 | The old colour goes dark, on these shapes only. | It leaves before the new one comes. |
| 2 – 12 | A box of helper lines around the shapes. | Shows where to look. |
| 5 | The new colour is put on, out of sight. | No colour ever jumps. |
| 5 – 19 | The first outline; the next ones every 2 frames. | The new part is made. |
| + 3 | Hold. | The finished drawing can be read. |
| + 14 | Light crosses these shapes, and nothing else. | Reveals the new colour. |

### `character`

| Frame | What | Why |
| --- | --- | --- |
| 0 – 6 | The board covers the old character. | A clean stage. |
| 6 | The new colours and the new face are put on, behind the board. | Nobody sees a mix of two characters. |
| 6 – 25 | Helper lines; it starts to turn. | Construction. |
| 13 – 31 | The first outline; the next ones every 3 frames. | Large shapes first, the face last. |
| + 5 | Hold. A `soft-blueprint` stays here. | |
| + 20 | Light crosses the picture. | The drawing becomes the toy. |

## When changes come fast

A drawing is never torn off:

1. Before the light, the same parts simply take on the newest colour. A `character` takes on any part.
2. Anything else waits, and only the newest wish counts. The running drawing plays 3 times as fast.
3. A shock take ends every drawing at once.

## Reduced motion

`drawChanges` does nothing and the look changes at once. `draw` shows the finished drawing for a
moment. `soft-blueprint` is simply there, without breathing.

## Files

- `drawing/drawing.constants.ts`: the frames of both kinds, inks and sizes.
- `drawing/drawing.motion.ts`: pen, turn and light as functions of the frame.
- `drawing/create-drawing.ts`: the clock of one drawing.
- `drawing/part-tracer.ts`, `drawing/contours.ts`: find the outlines.
- `drawing/paint-drawing.ts`: paints one frame.
- `stage/change.ts`: decides between `part` and `character`.
- `stage/easel.ts`: one drawing after the other, and the `soft-blueprint`.
