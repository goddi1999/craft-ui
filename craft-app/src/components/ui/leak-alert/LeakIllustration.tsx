import { useReducedMotion } from 'motion/react'
import { useRef } from 'react'

import { cn } from '@/lib/utils'

import { LEAK_YELLOW, LOOP_MS, PANEL_BG, SPURT_RATE } from './leak-alert.constants'
import type { LeakIllustrationProps } from './leak-alert.types'
import { useLeakCanvas } from './use-leak-canvas'

/**
 * Two line-art cylinders on a canvas. On a loop the joint opens, particles pack the gap and
 * spurt out of it, and the pipe closes. Holds a still, open frame under reduced motion.
 */
export function LeakIllustration({
  color = LEAK_YELLOW,
  background = PANEL_BG,
  loopMs = LOOP_MS,
  rate = SPURT_RATE,
  playing = true,
  label = 'Animated pipe leaking at a joint',
  className,
  ...props
}: LeakIllustrationProps) {
  const reduced = useReducedMotion() ?? false
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useLeakCanvas(canvasRef, { color, background, loopMs, rate, animate: playing && !reduced })

  return (
    <div data-slot="leak-illustration" role="img" aria-label={label} className={cn('relative h-40 w-full', className)} {...props}>
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
    </div>
  )
}
