import { motion, useTransform, type MotionValue } from 'motion/react'

import { OPEN_HEIGHT, PAD, ROW, SETTLE, UNIT_HEIGHT } from './duration-field.constants'

type RowProps = { index: number; position: MotionValue<number>; text: string }

/** One value of the column: full in the middle, half as strong one row away. */
function Row({ index, position, text }: RowProps) {
  const transform = useTransform(position, (at) => `translateY(${(index - at) * ROW}px)`)
  const opacity = useTransform(position, (at) => Math.max(0, 1 - Math.abs(index - at) * 0.52))

  return (
    <motion.span
      className="absolute inset-x-0 top-1/2 -mt-[17px] h-[34px] text-right leading-[34px]"
      style={{ transform, opacity }}
    >
      {text}
    </motion.span>
  )
}

type RollingColumnProps = { position: MotionValue<number>; rows: string[]; digitsWidth: number }

/** The values around the current one, seen through a window that opens and closes. */
export function RollingColumn({ position, rows, digitsWidth }: RollingColumnProps) {
  return (
    <motion.span
      aria-hidden="true"
      initial={{ height: UNIT_HEIGHT }}
      animate={{ height: OPEN_HEIGHT }}
      exit={{ height: UNIT_HEIGHT }}
      transition={SETTLE}
      className="pointer-events-none absolute top-1/2 -translate-y-1/2 overflow-hidden"
      style={{ left: PAD, width: digitsWidth }}
    >
      {rows.map((text, index) => (
        <Row key={text} index={index} position={position} text={text} />
      ))}
    </motion.span>
  )
}
