import {
  AdditiveBlending,
  DoubleSide,
  Group,
  LineSegments,
  MathUtils,
  Matrix4,
  Mesh,
  NoBlending,
  Points,
  ShaderMaterial,
  Vector3,
} from 'three'

import { getHandGeometries } from '../geometry/hand-geometry'
import { BONE_COUNT, JOINT_COUNT, solvePose } from '../geometry/hand-rig'
import type { HandVariant } from '../particle-hand.types'

import {
  dotsFragment,
  dotsVertex,
  linesFragment,
  rimFragment,
  solidFragment,
  surfaceVertex,
} from './shaders'

type Layer = 'solid' | 'rim' | 'lines' | 'dots'

const LAYERS: Record<HandVariant, Record<Layer, number>> = {
  particles: { solid: 0, rim: 0.5, lines: 0, dots: 1 },
  lines: { solid: 0, rim: 0.28, lines: 1, dots: 0 },
  glow: { solid: 1, rim: 0, lines: 0, dots: 0 },
}

/** Solid hands are already bright, so they need less of a halo. */
export const HALO: Record<HandVariant, number> = { particles: 0.8, lines: 0.8, glow: 0.35 }

const FADE_SPEED = 7

/** One hand: four layers over the same skeleton, faded in and out to change the look. */
export function createHandBody() {
  const { shell, lines, dots } = getHandGeometries()
  const bones = Array.from({ length: BONE_COUNT }, () => new Matrix4())
  const joints = Array.from({ length: JOINT_COUNT }, () => new Vector3())
  const shared = {
    boneMatrices: { value: bones },
    gather: { value: 0 },
    time: { value: 0 },
    loosen: { value: 0 },
    pixelsPerUnit: { value: 10 },
    viewDistance: { value: 100 },
  }

  const createMaterial = (fragmentShader: string, vertexShader = surfaceVertex) =>
    new ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { ...shared, strength: { value: 0 } },
      transparent: true,
      blending: AdditiveBlending,
      premultipliedAlpha: true,
      depthTest: false,
      depthWrite: false,
      side: DoubleSide,
    })

  const solid = createMaterial(solidFragment)
  solid.setValues({ blending: NoBlending, depthTest: true, depthWrite: true, transparent: false })

  // Its own copy, so `density` can thin out one hand and not the others.
  const ownDots = dots.clone()
  const parts = {
    solid: new Mesh(shell, solid),
    rim: new Mesh(shell, createMaterial(rimFragment)),
    lines: new LineSegments(lines, createMaterial(linesFragment)),
    dots: new Points(ownDots, createMaterial(dotsFragment, dotsVertex)),
  } satisfies Record<Layer, unknown>

  const layers = Object.entries(parts) as [Layer, (typeof parts)[Layer]][]
  const group = new Group()
  for (const [, part] of layers) {
    // The skeleton moves the skin in the shader, where culling cannot see it.
    part.frustumCulled = false
    group.add(part)
  }

  let variant: HandVariant = 'particles'

  return {
    group,
    joints,
    shared,
    pose: (angles: ArrayLike<number>) => solvePose(angles, bones, joints),
    setVariant(next: HandVariant) {
      variant = next
    },
    setDensity(density: number) {
      const count = ownDots.attributes.position.count
      ownDots.setDrawRange(0, Math.round(count * MathUtils.clamp(density, 0, 1)))
    },
    /** Fades towards the current variant. Returns false once it is there. */
    fade(delta: number) {
      let fading = false
      for (const [layer, part] of layers) {
        const { strength } = part.material.uniforms
        const target = LAYERS[variant][layer]
        const next = MathUtils.damp(strength.value, target, FADE_SPEED, delta)
        const settled = Math.abs(next - target) < 0.002
        fading ||= strength.value !== target
        strength.value = settled ? target : next
        part.visible = strength.value > 0
      }
      return fading
    },
    dispose() {
      ownDots.dispose()
      for (const [, part] of layers) part.material.dispose()
    },
  }
}

export type HandBody = ReturnType<typeof createHandBody>
