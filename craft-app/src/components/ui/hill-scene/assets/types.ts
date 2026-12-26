import type * as THREE from 'three'

/** One thing of the scene on its own. Its object can be cloned: clones share shape and paint. */
export type HillAsset = {
  object: THREE.Object3D
  /** What to look at when it is shown alone: a box in the asset's own units, y up. */
  frame: { left: number; right: number; top: number; bottom: number }
  dispose: () => void
}
