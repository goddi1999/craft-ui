import { useReducedMotion } from 'motion/react'
import { useRef } from 'react'

import { cn } from '@/lib/utils'

import type { ParticleHandPairProps } from './particle-hand.types'
import { createPairShow } from './stage/pair-show'
import { useProjection } from './use-projection'

/** Two hands that reach for each other, touch, and burst into sparks. */
export function ParticleHandPair({
  variant = 'particles',
  color,
  density = 1,
  glow = 1,
  loop = true,
  onTouch,
  label = 'Two hands reaching out until their fingertips touch',
  className,
}: ParticleHandPairProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const reducedMotion = useReducedMotion() ?? false
  useProjection(canvas, createPairShow, { variant, density, glow, loop, reducedMotion, onTouch })

  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={label}
      style={{ color }}
      className={cn('block size-full', className)}
    />
  )
}
