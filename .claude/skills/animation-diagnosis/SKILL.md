---
name: animation-diagnosis
description: Finds out why an existing animation looks wrong, and proves the fix on its frames. Use when motion looks stiff, floaty, weightless, robotic, sudden or lifeless, or when asked to critique an animation.
---

# Animation Diagnosis

## What It Does

Closes one failure mode: **motion that feels wrong gets retuned by guesswork.** It goes from what is seen to one cause, changes only that, and compares the frames.

## When to Reach for It

- "It looks stiff / floaty / cheap / robotic", and the animation already exists
- A critique of a character, logo, motion graphic or 2D/3D scene

Nothing exists yet: use **animation-principles**. Menus, modals, toasts, hovers: use **improve-animations**. Dropped frames, stutter: use **animation-performance**.

## Prerequisites & Seams

- The animation can be shown at an exact time: a function of `t`, a paused timeline, or a video
- [principles.md](../animation-principles/principles.md): how each principle fails. Owned by **animation-principles**
- [recipes.md](../animation-principles/recipes.md), section "Checks": `spacing`, `jolts`, volume, arc, silhouette

## Process

1. **See it.** Make a contact sheet of every second frame, or of at least 12 even steps through a loop, and view it.
   Check: three frames described in plain words, without naming a cause.

2. **Name the symptom** with the table. Take the one that hurts the idea most.
   Check: one row, and the frame where it is worst.

3. **Find the cause.** Read the entries of the principles in that row. Measure the first against the limits below; go to the next only if it passes.
   Check: a number or a frame that proves the cause. Without proof it is a guess.

4. **Change one thing.** The smallest change that removes the cause. Asked only for a critique: describe it as before → after, and stop.
   Check: the diff touches one principle.

5. **Compare.** Same frames, same times, before above after.
   Check: the symptom is gone in the frame from step 2, and nothing else got worse. If it is still there, undo the change and return to step 3.

6. **Repeat** for the next symptom, three at most. If the key poses themselves do not read as silhouettes, stop: the motion has to be rebuilt with **animation-principles**.

### Symptom → principle, in the order to check

| It looks | Check first |
| --- | --- |
| floaty, weightless | Timing (too slow), then slow in/out before a contact |
| stiff, like cardboard | Follow through and overlap, then squash and stretch |
| robotic | Arcs, then all parts starting on the same frame |
| sudden, "what happened?" | Anticipation, then staging |
| busy, no focus | Staging, then delete secondary actions |
| dead when it stops | Moving hold, settle |
| flat in 3D | Solid drawing: twinning, light, pivots |
| correct but boring | Exaggeration, then appeal |
| like jelly | Too much squash, or volume not kept |

### Limits

Starting points, not laws. If the picture and the number disagree, the picture wins.

| Principle | How to measure | Fails when |
| --- | --- | --- |
| Arcs | Path of a hand, foot or nose in the picture or in world space. A pose made of angles has no path: read the position from the drawn joint | a point leaves the curve without a contact |
| Overlap | Time at which each part turns back or stops, down the chain from the hips | most parts are within 2 frames at 24 fps (0.08 s), or every gap is equal |
| Slow in/out | `spacing` and `jolts` | a jolt that is not a contact, or the object slows down before a hard hit |
| Timing | Fall time against `√(2h/g)`; length of holds | the fall is slower than the world of the scene allows, or all beats are equally long |
| Squash and stretch | Product of the scales | outside 0.98 to 1.02 |
| Others | Silhouette and thumbnail | the idea cannot be read |

## Rules & Constraints

- **Never** judge from code or from one screenshot.
- **Never** change two principles in one round. You would not know which one helped.
- **Never** add movement to hide a weak pose.
- **Never** report a cause without its frame or number.

## Deliverables

- Per symptom: the frame, the cause with its proof, the change
- The before and after sheet, viewed. For a critique only: the list, without changed code
