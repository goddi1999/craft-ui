import { motion } from 'motion/react'

import { BLOOM_DURATION, BREATH_DURATION, EASE_OUT } from './siri-glow.constants'
import { bandMask, conicFrom, washFrom } from './siri-glow.utils'

type BandProps = {
  colors: readonly string[]
  /** Band width in cqmin. */
  width: number
  speed: number
  reduced: boolean
  /** Opacity keyframes for the breath; a single value holds still. */
  breath: readonly number[]
}

/**
 * One band of light round the edge: a slowly turning conic gradient, masked so only a strip
 * along each side shows. Stacking a wide, a soft and a thin band gives the glow its depth.
 */
export function GlowBand({ colors, width, speed, reduced, breath }: BandProps) {
  const mask = bandMask(width)
  return (
    <motion.div
      className="absolute inset-0"
      style={{ maskImage: mask, WebkitMaskImage: mask }}
      initial={false}
      animate={reduced || breath.length < 2 ? { opacity: breath[0] } : { opacity: [...breath] }}
      transition={
        reduced || breath.length < 2
          ? { duration: 0 }
          : { duration: BREATH_DURATION, ease: 'easeInOut', repeat: Infinity }
      }
    >
      <div className="absolute top-1/2 left-1/2 size-[160cqmax] -translate-x-1/2 -translate-y-1/2">
        <motion.div
          className="size-full rounded-full"
          style={{ background: conicFrom(colors) }}
          animate={reduced ? undefined : { transform: ['rotate(0deg)', 'rotate(360deg)'] }}
          transition={{ duration: speed, ease: 'linear', repeat: Infinity }}
        />
      </div>
    </motion.div>
  )
}

/** The opening wash: colour floods in from the side button edge, then drains into the band. */
export function GlowBloom({ colors }: { colors: readonly string[] }) {
  return (
    <motion.div
      className="absolute -inset-[10%] origin-right"
      style={{ background: washFrom(colors) }}
      initial={{ opacity: 0, transform: 'translateX(30%) scale(0.8)' }}
      animate={{
        opacity: [0, 0.6, 0],
        transform: ['translateX(30%) scale(0.8)', 'translateX(4%) scale(1)', 'translateX(0%) scale(1.06)'],
      }}
      transition={{ duration: BLOOM_DURATION, times: [0, 0.2, 1], ease: [EASE_OUT, EASE_OUT] }}
    />
  )
}
