/*
 * The hills shake.
 *
 *   0.00  the push arrives at the front layer and runs back, 0.03 s per layer: no wind-up, because
 *         nobody expects it
 *   0.10  the strongest swing
 *   1.10  the hills are still; the trees, loose on their feet, swing on for half a second
 */
export const QUAKE_TIME = 1.1
export const QUAKE_REST = 1.7

const LAYER_LAG = 0.03
const HILL_SWING = 12
const HILL_JOLT = 7
const TREE_SWING = 0.3

/** Fast in, slowly out. */
const envelope = (time: number, fade: number) => (1 - Math.exp(-time * 26)) * Math.exp(-time * fade)

/** How far one layer of hills is off its place. `layer` counts from the front. */
export function hillShake(time: number, layer: number) {
  const since = time - layer * LAYER_LAG
  if (since <= 0 || since > QUAKE_TIME) return { x: 0, y: 0 }
  // the end is cut off softly, or the last trace of it would be a jump
  const much = envelope(since, 3.4) * Math.min(1, (QUAKE_TIME - since) * 5)
  return {
    x: HILL_SWING * much * Math.sin(since * 47 + layer * 0.9),
    y: HILL_JOLT * much * Math.sin(since * 61 + layer * 1.7),
  }
}

/** How far a tree leans, in radians. It follows its hill a moment later and longer. */
export function treeShake(time: number, layer: number, x: number) {
  const since = time - layer * LAYER_LAG - 0.05
  if (since <= 0 || since > QUAKE_REST) return 0
  const much = envelope(since, 2.6) * Math.min(1, (QUAKE_REST - since) * 3)
  return TREE_SWING * much * Math.sin(since * 21 + x * 0.013)
}
