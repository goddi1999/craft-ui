import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import { GlowBand, GlowBloom } from './siri-glow-parts'
import { DEFAULT_COLORS, EASE_OUT, EDGE_IN, EDGE_OUT, FLOW_DURATION } from './siri-glow.constants'
import type { SiriGlowProps } from './siri-glow.types'

/**
 * The assistant edge glow. Put it inside a rounded, `relative` screen: when `active` turns on, a
 * wash of colour floods in from the right, drains into a band round the edges that flows and
 * breathes, and fades out again when `active` turns off. Decorative, so hidden from screen readers.
 */
export function SiriGlow({
  active,
  colors = DEFAULT_COLORS,
  thickness = 0.08,
  speed = FLOW_DURATION,
  onExitComplete,
  className,
}: SiriGlowProps) {
  const reduced = useReducedMotion() ?? false
  const band = Math.min(0.3, Math.max(0.04, thickness)) * 100

  return (
    <div
      aria-hidden
      data-slot="siri-glow"
      className={cn('pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] [container-type:size]', className)}
    >
      <AnimatePresence onExitComplete={onExitComplete}>
        {active ? (
          <motion.div
            key="glow"
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: EDGE_IN, ease: EASE_OUT } }}
            exit={{ opacity: 0, transition: { duration: EDGE_OUT, ease: EASE_OUT } }}
          >
            {reduced ? null : <GlowBloom colors={colors} />}
            {/* wide haze that breathes, the soft band, then a thin bright rim on the very edge */}
            <GlowBand colors={colors} width={band * 1.7} speed={speed} reduced={reduced} breath={[0.12, 0.38, 0.12]} />
            <GlowBand colors={colors} width={band} speed={speed} reduced={reduced} breath={[0.85, 0.65, 0.85]} />
            <GlowBand colors={colors} width={band * 0.28} speed={speed} reduced={reduced} breath={[1]} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
