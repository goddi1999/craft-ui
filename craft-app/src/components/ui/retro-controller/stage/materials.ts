import * as THREE from 'three'

import type { RetroControllerPaint } from '../retro-controller.types'

/** What a part is painted with: one of the colours read from the tokens. */
export type Role = keyof RetroControllerPaint

/** Seconds a change of colour takes. */
const BLEND = 0.28
/** How much of its own colour a part glows with under the pointer or the keyboard focus. */
const GLOW = 0.14

export type Materials = ReturnType<typeof createMaterials>

/** Every material of the pad. Each keeps the role it was made for and follows its colour. */
export function createMaterials(first: RetroControllerPaint) {
  const made: { material: THREE.MeshStandardMaterial; role: Role }[] = []
  let paint = first
  let left = 0
  let glowing: THREE.MeshStandardMaterial | null = null
  const colour = new THREE.Color()

  return {
    make: (role: Role, options: THREE.MeshStandardMaterialParameters = {}) => {
      const material = new THREE.MeshStandardMaterial({ roughness: 0.8, ...options })
      material.color.set(paint[role])
      made.push({ material, role })
      return material
    },
    /** Starts the blend to other colours, or takes them at once. */
    setPaint: (next: RetroControllerPaint, animated: boolean) => {
      paint = next
      left = animated ? BLEND : 0
      if (!animated) for (const { material, role } of made) material.color.set(next[role])
    },
    /** Lights one part up a little, or none. */
    setGlow: (material: THREE.MeshStandardMaterial | null) => {
      if (glowing === material) return
      glowing?.emissive.set(0)
      glowing = material
      if (material) material.emissiveIntensity = GLOW
      material?.emissive.copy(material.color).lerp(colour.set('#fff'), 0.2)
    },
    /** Moves the blend on by `delta` seconds. True while it is still under way. */
    step: (delta: number) => {
      if (left <= 0) return false
      // the share of the remaining way that this frame covers
      const share = Math.min(1, delta / left)
      left -= delta
      for (const { material, role } of made) material.color.lerp(colour.set(paint[role]), share)
      return left > 0
    },
    dispose: () => {
      for (const { material } of made) material.dispose()
    },
  }
}
