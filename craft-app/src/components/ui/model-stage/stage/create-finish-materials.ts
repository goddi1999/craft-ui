import * as THREE from 'three'

import { MODEL_LOOK_COLORS } from '@/lib/colors'

import type { PartMaterials } from './create-parts'

/** Seconds a change of finish takes. */
const BLEND = 0.28

type Tintable = THREE.Material & { color: THREE.Color; map?: THREE.Texture | null }

type FinishOptions<Color extends string, Role extends string, Fixed extends string> = {
  /** Per finish, the colour of every role that changes with it. */
  finishes: Record<Color, Record<Role, string>>
  first: Color
  /** One material per role. `Fixed` roles keep the colour they were made with. */
  painted: Record<Role | Fixed, Tintable>
}

export type FinishMaterials<Color extends string, Part extends string> = PartMaterials<Part> & {
  setColor: (name: Color, animated: boolean) => void
  step: (delta: number) => boolean
  dispose: () => void
}

/** Every material of a modelled object: its finishes, the clay, and the paper and ink of the mesh. */
export function createFinishMaterials<
  Color extends string,
  Role extends string,
  Fixed extends string = never,
>({
  finishes,
  first,
  painted,
}: FinishOptions<Color, Role, Fixed>): FinishMaterials<Color, Role | Fixed> {
  const tinted = Object.keys(finishes[first]) as Role[]
  const clay = new THREE.MeshStandardMaterial({ color: MODEL_LOOK_COLORS.clay, roughness: 0.78 })
  const paper = new THREE.MeshStandardMaterial({ color: MODEL_LOOK_COLORS.paper, roughness: 0.9 })
  const ink = new THREE.LineBasicMaterial({
    color: MODEL_LOOK_COLORS.line,
    transparent: true,
    opacity: 0.7,
  })
  const surfaces: THREE.Material[] = [...Object.values<Tintable>(painted), clay, paper]
  // pushed back a little, so that lines drawn on a surface are not cut by it
  for (const surface of surfaces) {
    surface.polygonOffset = true
    surface.polygonOffsetFactor = 1
    surface.polygonOffsetUnits = 1
  }

  const take = (name: Color) => {
    for (const role of tinted) painted[role].color.set(finishes[name][role])
  }
  take(first)
  let goal = first
  let left = 0
  const colour = new THREE.Color()

  return {
    painted,
    clay,
    paper,
    ink,
    /** Starts the blend to another finish, or takes it at once. */
    setColor: (name, animated) => {
      goal = name
      left = animated ? BLEND : 0
      if (!animated) take(name)
    },
    /** Moves the blend on by `delta` seconds. True while it is still under way. */
    step: (delta) => {
      if (left <= 0) return false
      // the share of the remaining way that this frame covers
      const share = Math.min(1, delta / left)
      left -= delta
      for (const role of tinted) painted[role].color.lerp(colour.set(finishes[goal][role]), share)
      return left > 0
    },
    dispose: () => {
      for (const surface of Object.values<Tintable>(painted)) surface.map?.dispose()
      for (const surface of surfaces) surface.dispose()
      ink.dispose()
    },
  }
}
