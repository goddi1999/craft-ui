# Recipes

Plain functions of time in seconds. They work in SVG, canvas, three.js and frame renderers such as Remotion, and any frame can be drawn alone. `y` points up; flip it for screen coordinates.

```js
export const clamp01 = (u) => Math.min(1, Math.max(0, u))
export const lerp = (a, b, u) => a + (b - a) * u
/** Progress of `t` through a beat that starts at `start` and lasts `length`. */
export const during = (t, start, length) => clamp01((t - start) / length)
```

## Spacing (6)

```js
export const easeIn = (u, power = 2) => u ** power
export const easeOut = (u, power = 3) => 1 - (1 - u) ** power
/** S-curve. `peak` is where it is fastest: 0.3 snaps, 0.5 is even, 0.7 takes effort. */
export const easeInOut = (u, peak = 0.5, power = 3) =>
  u < peak
    ? peak * (u / peak) ** power
    : 1 - (1 - peak) * ((1 - u) / (1 - peak)) ** power
```

## Squash and stretch (1)

```js
/** `s` is the height: 1 at rest, 0.7 squashed, 1.3 stretched. */
export const volume2D = (s) => ({ x: 1 / s, y: s })
export const volume3D = (s) => ({ x: 1 / Math.sqrt(s), y: s, z: 1 / Math.sqrt(s) })
/** Stretch from speed. `softness` 0 is stone, 0.3 is rubber; `top` is the highest speed. */
export const stretchFrom = (speed, top, softness) => 1 + softness * clamp01(Math.abs(speed) / top)
```

Put the pivot at the contact: `transform-origin: 50% 100%` in CSS (with `transform-box: fill-box` in SVG); in three.js a parent group at the feet. To stretch along any direction: `rotate(a) scale(s, 1/s) rotate(-a)`, where `a` is the direction of travel.

## Jump: gravity, arc, timing (7, 9)

```js
/** Height at `u` (0–1) of a hop. Slow at the top, fastest at the ground, so no extra easing. */
export const hop = (u, height) => 4 * height * u * (1 - u)
/** Seconds in the air. Raise `g` (units/s²) for a snappier, smaller or more cartoon-like world. */
export const airTime = (height, g) => 2 * Math.sqrt((2 * height) / g)
```

Move x evenly with the same `u`: even x and `hop` in y make the arc. For a bouncing ball every bounce keeps a share `e` of its speed, so the time is multiplied by `e` and the height by `e²`. Keys with guessed heights and times look wrong here.

## Anticipation (2)

```js
/** Travels 0 → 1 and first pulls back by `amount`. `wind` is the share of time spent on that. */
export const withWindUp = (u, amount = 0.15, wind = 0.35) =>
  u < wind
    ? -amount * easeInOut(u / wind)
    : lerp(-amount, 1, easeOut((u - wind) / (1 - wind)))
```

Hold the wind-up for 1–3 frames when the action must feel strong.

## Follow through and overlap (5)

```js
/** Drag and overlap: every part repeats the one before it, `lag` seconds later. */
export const chain = (move, t, count, lag = 0.08) =>
  Array.from({ length: count }, (_, i) => move(t - i * lag))

/** Swing after a stop. Starts with the `speed` it had, so the movement has no seam. */
export const settle = (since, speed, frequency = 3, damping = 6) => {
  if (since <= 0) return 0
  const w = 2 * Math.PI * frequency
  return (speed / w) * Math.exp(-damping * since) * Math.sin(w * since)
}
```

`move` must accept times before 0 and return the rest pose for them. For interactive motion, where the goal changes at any time, use a spring instead: `settle` needs to know when it stops.

## Moving hold (5)

```js
/** Breathing. The two rates never meet, so no loop is visible. Keep `amount` near 1–2 %. */
export const breathe = (t, amount = 0.015) =>
  1 + amount * (0.7 * Math.sin(t * 1.9) + 0.3 * Math.sin(t * 3.1 + 1))
```

Use it as `s` in `volume2D` or `volume3D`.

## On twos (9)

```js
/** Time that only changes every `hold` frames. Feed it to the character, not to the camera. */
export const onFrames = (t, hold = 2, fps = 24) => (Math.floor((t * fps) / hold + 1e-6) * hold) / fps
```

## Blocking (4)

```js
/** Key poses without in-betweens: the last key at or before `t`. `keys` = [{ at, pose }] in order. */
export const block = (keys, t) => keys.findLast(({ at }) => at <= t)?.pose ?? keys[0].pose
```

three.js: `new THREE.VectorKeyframeTrack(name, times, values, THREE.InterpolateDiscrete)` while blocking, then `THREE.InterpolateSmooth`. Blender: interpolation _Constant_, then _Bezier_. After Effects: _Toggle Hold Keyframe_, then _Easy Ease_, then shape it in the graph editor.

## Checks

```js
/** Samples `pose(t)` once per frame. `pose` returns at least `{ x, y }`. */
export const sample = (pose, seconds, fps = 24) =>
  Array.from({ length: Math.round(seconds * fps) + 1 }, (_, i) => pose(i / fps))

/** Distance per frame. It should rise and fall smoothly, and jump only at contacts. */
export const spacing = (frames) =>
  frames.slice(1).map((p, i) => Math.hypot(p.x - frames[i].x, p.y - frames[i].y))

/** Frames where the speed changes by more than `limit` of the top speed. Explain each one. */
export const jolts = (frames, limit = 0.35) => {
  const gaps = spacing(frames)
  const top = Math.max(...gaps) || 1
  return gaps.flatMap((gap, i) => (i > 0 && Math.abs(gap - gaps[i - 1]) / top > limit ? [i] : []))
}
```

- **Volume:** `x * y` in 2D or `x * y * z` in 3D stays between 0.98 and 1.02.
- **Arc:** draw the sampled points as dots over the picture. No dot may leave the curve.
- **Silhouette:** CSS `filter: brightness(0)`; in three.js `scene.overrideMaterial = new THREE.MeshBasicMaterial({ color: 0 })` on a light background.
- **Contact sheet:** draw every second frame at its exact time. Do not record in real time: dropped frames look like timing faults.
