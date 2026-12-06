import { motion } from 'motion/react'

import { RIPPLE } from './dnd-math.constants'

/** Where a copy landed, in component px, with the landed element's own corner radius. */
export type DropRippleSpot = {
  id: number
  x: number
  y: number
  width: number
  height: number
  radius: string
}

type DropRippleProps = {
  spot: DropRippleSpot
  onDone: (id: number) => void
}

const RING = 'pointer-events-none absolute outline-2 outline-(--dnd-accent-deep) outline-solid'

/**
 * Two rounded shock rings that leave the landed chip along its own outline, the inner one a beat
 * behind (after the pin-shatter drop ripple). Growing `outline-offset` keeps every ring the chip's
 * shape, however wide it is, and only repaints.
 */
export function DropRipple({ spot, onDone }: DropRippleProps) {
  const box = {
    left: spot.x,
    top: spot.y,
    width: spot.width,
    height: spot.height,
    borderRadius: spot.radius,
  }

  return (
    <>
      <motion.span
        aria-hidden
        className={RING}
        style={box}
        initial={{ outlineOffset: '0px', opacity: RIPPLE.opacity }}
        animate={{ outlineOffset: `${RIPPLE.travel}px`, opacity: 0 }}
        transition={{ duration: RIPPLE.duration, ease: RIPPLE.ease }}
        onAnimationComplete={() => onDone(spot.id)}
      />
      <motion.span
        aria-hidden
        className={RING}
        style={box}
        initial={{ outlineOffset: '0px', opacity: RIPPLE.opacity * 0.8 }}
        animate={{ outlineOffset: `${RIPPLE.travel * 0.6}px`, opacity: 0 }}
        transition={{
          duration: RIPPLE.duration * 0.85,
          delay: RIPPLE.lag,
          ease: RIPPLE.ease,
        }}
      />
    </>
  )
}
