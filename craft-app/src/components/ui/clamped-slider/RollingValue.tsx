import { useEffect, useState } from 'react'
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'motion/react'

const ROLL = { type: 'spring', duration: 0.35, bounce: 0 } as const
/** Blur of a number halfway between two lines, in px. */
const MOST_BLUR = 3

type LineProps = { index: number; position: MotionValue<number>; text: string }

/** One number of the reel: sharp in place, blurred and faint on its way. */
function Line({ index, position, text }: LineProps) {
  const transform = useTransform(position, (at) => `translateY(${(index - at) * 100}%)`)
  const opacity = useTransform(position, (at) => Math.max(0, 1 - Math.abs(index - at) * 1.15))
  const filter = useTransform(
    position,
    (at) => `blur(${Math.min(1, Math.abs(index - at) * 2) * MOST_BLUR}px)`,
  )

  return (
    <motion.span className="col-start-1 row-start-1" style={{ transform, opacity, filter }}>
      {text}
    </motion.span>
  )
}

type RollingValueProps = {
  /** Which step is showing, counted from 0. */
  index: number
  toText: (index: number) => string
  /** The longest text, so the unit behind it never moves. */
  widest: number
}

/** A number that rolls to the next one like a reel. */
export function RollingValue({ index, toText, widest }: RollingValueProps) {
  const reduced = useReducedMotion()
  const position = useMotionValue(index)
  const [lower, setLower] = useState(index)

  useMotionValueEvent(position, 'change', (at) => setLower(Math.floor(at + 1e-3)))

  useEffect(() => {
    if (reduced) {
      position.jump(index)
      return
    }
    const roll = animate(position, index, ROLL)
    return () => roll.stop()
  }, [index, position, reduced])

  return (
    <span className="inline-grid text-right tabular-nums" style={{ minWidth: `${widest}ch` }}>
      {[lower, lower + 1].map((line) => (
        <Line key={line} index={line} position={position} text={toText(line)} />
      ))}
    </span>
  )
}
