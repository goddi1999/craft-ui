import { motion, type MotionValue } from 'motion/react'

import { ARROW_CENTROID, ARROW_MIRROR, ARROW_PATH, ARROW_VIEW } from './user-cursor.constants'

type Fade = { opacity: MotionValue<number>; fadeScale: MotionValue<number> }

const HALF = ARROW_VIEW / 2
const VIEW_BOX = `${ARROW_CENTROID.x - HALF} ${ARROW_CENTROID.y - HALF} ${ARROW_VIEW} ${ARROW_VIEW}`

type ArrowProps = Fade & {
  x: MotionValue<number>
  y: MotionValue<number>
  rotate: MotionValue<number>
  scale: MotionValue<number>
  size: number
  centreX: number
  centreY: number
  color: string
}

/** The arrow, centred on its own middle so it turns in place. */
export function CursorArrow({
  x,
  y,
  rotate,
  scale,
  size,
  centreX,
  centreY,
  color,
  opacity,
  fadeScale,
}: ArrowProps) {
  return (
    <motion.div data-slot="user-cursor-arrow" className="absolute top-0 left-0" style={{ x, y }}>
      <motion.div
        className="absolute"
        style={{
          left: centreX - size / 2,
          top: centreY - size / 2,
          width: size,
          height: size,
          rotate,
          scale,
        }}
      >
        <motion.svg
          aria-hidden
          focusable="false"
          viewBox={VIEW_BOX}
          width={size}
          height={size}
          className="block overflow-visible"
          style={{ opacity, scale: fadeScale }}
        >
          <path d={ARROW_PATH} transform={ARROW_MIRROR} fill={color} />
        </motion.svg>
      </motion.div>
    </motion.div>
  )
}

type LabelProps = Fade & {
  x: MotionValue<number>
  y: MotionValue<number>
  rotate: MotionValue<number>
  scale: MotionValue<number>
  left: number
  top: number
  name: string
  color: string
  textColor: string
}

/** The name tag; it hangs off its left edge, so it tips and squeezes from there. */
export function CursorLabel({
  x,
  y,
  rotate,
  scale,
  left,
  top,
  name,
  color,
  textColor,
  opacity,
  fadeScale,
}: LabelProps) {
  return (
    <motion.div data-slot="user-cursor-label" className="absolute top-0 left-0" style={{ x, y }}>
      <motion.div className="absolute origin-left" style={{ left, top, rotate, scale }}>
        <motion.span
          className="block h-5 origin-left rounded-full px-[9px] text-[11px] leading-5 font-medium whitespace-nowrap"
          style={{ backgroundColor: color, color: textColor, opacity, scale: fadeScale }}
        >
          {name}
        </motion.span>
      </motion.div>
    </motion.div>
  )
}
