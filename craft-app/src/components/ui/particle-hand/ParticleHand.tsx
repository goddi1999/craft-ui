import { useReducedMotion } from 'motion/react'
import { useRef } from 'react'

import { cn } from '@/lib/utils'

import { GESTURE_LABELS } from './particle-hand.constants'
import type { ParticleHandProps } from './particle-hand.types'
import { createHandShow } from './stage/hand-show'
import { useProjection } from './use-projection'

/** One hand drawn in light on a clear background. Change `gesture` and it folds into the next. */
export function ParticleHand({
  gesture = 'point',
  variant = 'particles',
  motion = 'sway',
  side = 'right',
  color,
  density = 1,
  glow = 1,
  label = GESTURE_LABELS[gesture],
  className,
}: ParticleHandProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const reducedMotion = useReducedMotion() ?? false
  useProjection(canvas, createHandShow, {
    gesture,
    variant,
    motion,
    side,
    density,
    glow,
    reducedMotion,
  })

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
