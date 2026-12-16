---
name: animation-principles
description: Applies the 12 principles of animation to motion graphics, characters, logos and 2D/3D scenes. Use when building or critiquing expressive motion, or when motion looks stiff, floaty, weightless or robotic. For UI transitions use animate.
---

# Animation Principles

## What It Does

Closes one failure mode: **things travel from A to B without weight, cause or character.** It turns the 12 principles (Thomas & Johnston, _The Illusion of Life_) into an order of work with a check after every step.

## When to Reach for It

- Motion graphics: logo stings, kinetic type, explainers, title sequences
- Characters, mascots and props in SVG, canvas, Lottie, three.js, Blender, After Effects
- "It looks stiff / floaty / cheap / robotic": start at the symptom table

Not for menus, modals, toasts or hovers: use `animate`. Its rules win in UI (under 300 ms, no squash, no wind-up).

## Prerequisites & Seams

- A way to look at single frames: the `reanimate` scripts (`capture.ts`, `sheet.ts filmstrip`), Playwright screenshots, or a render to PNG
- Motion written as a function of time, `pose(t)`, so that any frame can be drawn on its own
- [principles.md](principles.md): each principle in 2D and 3D, and how it fails. Read the entries you picked in step 2
- [recipes.md](recipes.md): formulas and code. Read before step 4
- three.js API: `threejs-animation`. DaVinci Resolve steps: `resolve-effects`

## Process

1. **Brief.** Write four lines: the one idea the viewer must get; who or what moves, with its mass and material; its mood; medium, fps and length.
   Check: the idea has no "and". If it has, make two shots.

2. **Pick.** Staging, timing and slow in/out always apply. Add others only for a reason from the brief. Write one line each: `principle → what it does here`.
   Check: every principle has a reason, and every one left out was left out on purpose.

3. **Block (pose to pose).** Set only the key poses, held without in-betweens, at their real times. Write the timing chart: `frame | pose | why`. For fire, water, smoke, hair or a crowd of particles, simulate from a start state instead (straight ahead).
   Check: render the key poses as black silhouettes. Each one must read without colour, face or text. Two that look the same are one pose: push them apart. The last one alone must tell the idea.

4. **Space.** Add the in-betweens: an arc for every path, easing that fits the force (see below).
   Check: list the position every frame. Gaps grow and shrink smoothly, with no jump in speed except at a contact.

5. **Connect.** Add the wind-up before the main action, then drag, overlap and settle after it. Then squash and stretch, if the material allows it.
   Check: at the frame the body stops, its loose parts still move. Volume stays within 2 %.

6. **Support.** Add at most one secondary action per beat, and a moving hold where the subject rests.
   Check: hide the secondary action. The idea must still read; if it reads better, delete it.

7. **Push.** Exaggerate the one pose or gap that carries the idea, until it is too much, then go back a third.
   Check: compare it with step 5 at thumbnail size. The difference must be visible.

8. **Look.** Make a contact sheet of every second frame and view it. Then compare it with the brief, line by line.
   Check: name what you see in three frames. Fix the earliest step that fails, not the last one.

### Easing follows the force

| What happens | Spacing | Curve |
| --- | --- | --- |
| Falls, is launched, leaves the frame | gaps grow | ease-in, or gravity |
| Thrown up, lands softly, enters the frame | gaps shrink | ease-out |
| Moves itself from rest to rest | grow, then shrink | ease-in-out |
| Hits something hard | full speed into the contact | no ease before the hit; squash after it |
| Machine, conveyor, clock | equal | linear, on purpose |

### Symptom → principle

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

## Rules & Constraints

- **Never** start with in-betweens. Poses first, except for the straight-ahead effects in step 3.
- **Never** scale one axis alone for squash and stretch.
- **Never** ease into a hard contact. It removes the weight.
- **Never** start or stop all parts on one frame, unless it is a machine.
- **Never** use all twelve because there are twelve. A logo sting often needs five.
- **Never** let a secondary action cross the face, the text or the main action.
- **Never** judge from code, from numbers or from one screenshot. Passing numbers do not show a weak pose. Look at a sequence of frames.
- **Never** ship web motion without a `prefers-reduced-motion` version: the final pose, or a fade.
- **Never** trace or copy characters and shots from films. Study the movement only.

## Deliverables

- The animation, with named times and amounts, not numbers scattered in the code
- The brief, the list of principles with reasons, and the timing chart (in the reply or next to the work)
- A contact sheet that was viewed, and what was changed because of it
