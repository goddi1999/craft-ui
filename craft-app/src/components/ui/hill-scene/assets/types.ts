import type * as THREE from 'three'

import type { Tuft } from './trees/tufts'

/** One thing of the scene on its own. Its object can be cloned: clones share shape and paint. */
export type HillAsset = {
  object: THREE.Object3D
  /** What to look at when it is shown alone: a box in the asset's own units, y up. */
  frame: { left: number; right: number; top: number; bottom: number }
  dispose: () => void
}

/** The leaves of one tree. `amount.value` is 1 in full leaf and 0 when it is bare. */
export type Foliage = { amount: { value: number }; dispose: () => void }

export type TreeAsset = HillAsset & {
  tufts: readonly Tuft[]
  /** Gives a clone of the tree leaves of its own, which come and go without the others'. */
  dress: (tree: THREE.Object3D) => Foliage
}
