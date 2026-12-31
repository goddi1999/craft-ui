import * as THREE from 'three'

import type { MacBookFinish } from '../macbook-pro.types'
import { createDisplayMaterial } from './display-material'
import { createTextures } from './textures'

/** The anodised aluminium of each finish. */
const FINISHES: Record<MacBookFinish, { body: string; rim: string; roughness: number }> = {
  'space-black': { body: '#4a4b50', rim: '#8a8b90', roughness: 0.44 },
  silver: { body: '#d5d6d8', rim: '#f4f4f5', roughness: 0.36 },
}
/** Seconds a change of finish takes. */
const BLEND = 0.3

export type Materials = ReturnType<typeof createMaterials>

export function createMaterials(first: MacBookFinish) {
  const textures = createTextures()
  const aluminium = (roughness: number) =>
    new THREE.MeshStandardMaterial({
      color: FINISHES[first].body,
      metalness: 1,
      roughness,
      roughnessMap: textures.grain,
      bumpMap: textures.grain,
      bumpScale: 0.15,
    })

  const body = aluminium(FINISHES[first].roughness)
  // the trackpad is glass over the same colour: a little smoother, and without the grain
  const trackpad = new THREE.MeshStandardMaterial({
    color: FINISHES[first].body,
    metalness: 0.9,
    roughness: 0.42,
  })
  // the polished edge that is cut round every port
  const rim = new THREE.MeshStandardMaterial({
    color: FINISHES[first].rim,
    metalness: 1,
    roughness: 0.22,
  })
  const tinted = [
    [body, 'body'],
    [trackpad, 'body'],
    [rim, 'rim'],
  ] as const

  const surfaces = {
    body,
    trackpad,
    rim,
    /** The well of the keyboard and the hinge. */
    black: new THREE.MeshStandardMaterial({ color: '#050506', roughness: 0.6 }),
    /** Under the display's glass there is no light at all: the frame and the camera's cut-out. */
    frame: new THREE.MeshBasicMaterial({ color: '#030304' }),
    rubber: new THREE.MeshStandardMaterial({ color: '#111112', roughness: 0.9 }),
    keys: new THREE.MeshStandardMaterial({
      map: textures.keys,
      emissiveMap: textures.keyGlow,
      emissive: '#ffffff',
      emissiveIntensity: 0.4,
      roughness: 0.62,
    }),
    /** The inside of a port, the tongue in it, and the bright bed of the charging port. */
    port: new THREE.MeshStandardMaterial({ color: '#020203', roughness: 0.35, metalness: 0.4 }),
    tongue: new THREE.MeshStandardMaterial({ color: '#3d3e42', roughness: 0.5, metalness: 0.6 }),
    bed: new THREE.MeshStandardMaterial({ color: '#b4b5b8', roughness: 0.4, metalness: 1 }),
    /** A shadow painted on: the groove round the trackpad, the grip for the finger. */
    shade: new THREE.MeshBasicMaterial({
      color: '#000000',
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
    }),
    grille: new THREE.MeshBasicMaterial({
      map: textures.hole,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    }),
    display: createDisplayMaterial(),
    /** Only what the glass over the display mirrors, added on top of the picture. */
    glass: new THREE.MeshStandardMaterial({
      color: '#000000',
      roughness: 0.08,
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
    logo: new THREE.MeshStandardMaterial({
      color: '#0c0c0e',
      metalness: 1,
      roughness: 0.14,
      transparent: true,
    }),
  }

  let goal = first
  let left = 0
  const colour = new THREE.Color()

  return {
    ...surfaces,
    setFinish: (name: MacBookFinish, animated: boolean) => {
      goal = name
      left = animated ? BLEND : 0
      body.roughness = FINISHES[name].roughness
      if (!animated) for (const [material, role] of tinted) material.color.set(FINISHES[name][role])
    },
    /** Moves the blend on by `delta` seconds. True while it is still under way. */
    step: (delta: number) => {
      if (left <= 0) return false
      const share = Math.min(1, delta / left)
      left -= delta
      for (const [material, role] of tinted) {
        material.color.lerp(colour.set(FINISHES[goal][role]), share)
      }
      return left > 0
    },
    dispose: () => {
      for (const texture of Object.values(textures)) texture.dispose()
      for (const material of Object.values(surfaces)) material.dispose()
    },
  }
}
