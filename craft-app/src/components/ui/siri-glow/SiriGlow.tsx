import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from 'motion/react'
import { useEffect, useMemo } from 'react'

import { cn } from '@/lib/utils'

import { EdgeGlow, Ripple } from './siri-glow-parts'
import {
  DEFAULT_ORIGIN,
  EASE_OUT,
  EDGE_IN,
  EDGE_OUT,
  FLOW_DURATION,
  SWEEP_DELAY,
  SWEEP_DURATION,
  SWEEP_END,
} from './siri-glow.constants'
import type { SiriGlowProps } from './siri-glow.types'
import { resolveGlowColors } from './siri-glow.utils'

/**
 * The assistant edge glow. Put it inside a rounded, `relative` screen: when `active` turns on,
 * light ripples out from `origin` — lifting a copy of `contentRef` as it passes — and settles into
 * a band round the screen edges that drifts and breathes, then fades when `active` turns off.
 * Decorative, so hidden from screen readers.
 */
export function SiriGlow({
  active,
  color = 'rainbow',
  colors: colorsProp,
  thickness = 0.08,
  speed = FLOW_DURATION,
  origin = DEFAULT_ORIGIN,
  contentRef,
  onExitComplete,
  className,
}: SiriGlowProps) {
  const colors = useMemo(() => colorsProp ?? resolveGlowColors(color), [colorsProp, color])
  return (
    <div
      aria-hidden
      data-slot="siri-glow"
      data-color={colorsProp ? 'custom' : color}
      data-active={active || undefined}
      className={cn('pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] [container-type:size]', className)}
    >
      <AnimatePresence onExitComplete={onExitComplete}>
        {active ? (
          <Glow
            key="glow"
            colors={colors}
            band={Math.min(0.3, Math.max(0.04, thickness)) * 100}
            speed={speed}
            origin={origin}
            contentRef={contentRef}
          />
        ) : null}
      </AnimatePresence>
    </div>
  )
}

function Glow({
  colors,
  band,
  speed,
  origin,
  contentRef,
}: {
  colors: readonly string[]
  band: number
  speed: number
  origin: { x: number; y: number }
  contentRef?: SiriGlowProps['contentRef']
}) {
  const reduced = useReducedMotion() ?? false
  // one sweep drives everything: its radius, as a share of the distance to the farthest corner
  const sweep = useMotionValue(reduced ? SWEEP_END : 0)

  useEffect(() => {
    if (reduced) return
    const controls = animate(sweep, SWEEP_END, { delay: SWEEP_DELAY, duration: SWEEP_DURATION, ease: EASE_OUT })
    return () => controls.stop()
  }, [sweep, reduced])

  return (
    <motion.div
      className="absolute inset-0 rounded-[inherit]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: reduced ? EDGE_IN : 0.01 } }}
      exit={{ opacity: 0, transition: { duration: EDGE_OUT, ease: EASE_OUT } }}
    >
      {reduced ? null : <Ripple sweep={sweep} origin={origin} colors={colors} contentRef={contentRef} />}
      <EdgeGlow sweep={sweep} origin={origin} band={band} colors={colors} speed={speed} reduced={reduced} />
    </motion.div>
  )
}
