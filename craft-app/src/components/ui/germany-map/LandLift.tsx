import { motion, useReducedMotion } from 'motion/react'
import type { CSSProperties, ReactNode } from 'react'

import { INSTANT, LIFT, LIFT_SPRING } from './germany-map.constants'
import type { MapHighlight } from './germany-map.types'
import { toShadow } from './germany-map.utils'

type LandLiftProps = {
  /** `rest` lies flat, as if it were not there. */
  level: 'rest' | 'hover' | 'selected'
  highlight: Exclude<MapHighlight, 'none'>
  unit?: number
  /** `--land` and `--ink` of the state inside, for the glow. */
  style?: CSSProperties
  children: ReactNode
}

const FLAT = { y: 0, scale: 1, filter: toShadow({ y: 0, blur: 0, alpha: 0 }, 1) }

/**
 * Brings what is inside up from the map, with a shadow, or lets it glow in its own colour.
 * Inside `AnimatePresence` it also goes back down before it leaves.
 */
export function LandLift({ level, highlight, unit = 1, style, children }: LandLiftProps) {
  const reducedMotion = useReducedMotion()
  const transition = reducedMotion ? INSTANT : LIFT_SPRING

  if (highlight === 'glow') {
    const blur = level === 'rest' ? 0 : LIFT.glow[level].shadow.blur * unit
    return (
      <motion.g
        data-slot="land-lift"
        data-level={level}
        pointerEvents="none"
        initial={{ opacity: 0 }}
        animate={{ opacity: level === 'rest' ? 0 : 1 }}
        exit={{ opacity: 0 }}
        transition={reducedMotion ? INSTANT : { duration: 0.18, ease: 'easeOut' }}
        style={{ ...style, filter: `drop-shadow(0 0 ${blur}px var(--ink))` }}
      >
        {children}
      </motion.g>
    )
  }

  const pose = level === 'rest' ? null : LIFT.lift[level]
  return (
    <motion.g
      data-slot="land-lift"
      data-level={level}
      pointerEvents="none"
      initial={FLAT}
      animate={
        pose
          ? { y: -pose.rise * unit, scale: pose.scale, filter: toShadow(pose.shadow, unit) }
          : FLAT
      }
      exit={FLAT}
      transition={transition}
    >
      {children}
    </motion.g>
  )
}
