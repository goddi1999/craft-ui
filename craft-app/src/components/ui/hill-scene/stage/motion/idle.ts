/** A light wind that passes from left to right. `x` is where the tree stands, in scene units. */
export const sway = (time: number, x: number) =>
  0.016 * Math.sin(time * 0.95 - x * 0.006) + 0.007 * Math.sin(time * 1.63 - x * 0.011 + 1)

/** Clouds wander a few units around their place, each at its own time. */
export const drift = (time: number, phase: number) => ({
  x: 9 * Math.sin(time * 0.13 + phase * 2.1),
  y: 1.8 * Math.sin(time * 0.31 + phase * 1.3),
})
