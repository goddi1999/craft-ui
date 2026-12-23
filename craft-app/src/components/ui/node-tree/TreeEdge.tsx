import { motion } from 'motion/react'
import { useId } from 'react'

import { cn } from '@/lib/utils'

import { RUN, SIGNAL } from './node-tree.constants'
import type { EdgeCurve } from './node-tree.types'

type TreeEdgeProps = {
  id: string
  curve: EdgeCurve
  /** The run has gone, or is going, along it. */
  passed: boolean
  /** Signals travel along it, as long as it is passed. */
  signalling: boolean
  speed: number
}

const DRAWN =
  'transition-[stroke-dashoffset] ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none'

/**
 * A quiet line on the floor. The run draws it over in two colours, and from then on signals in
 * the same two colours keep travelling along it.
 */
export function TreeEdge({ id, curve, passed, signalling, speed }: TreeEdgeProps) {
  const gradientId = useId()
  const { path, start, end } = curve
  const seconds = RUN.move / 1000 / speed

  /** A point on the straight way between the two cards: 0 is the first, 1 the second. */
  const along = (share: number) => ({
    x: start.x + (end.x - start.x) * share,
    y: start.y + (end.y - start.y) * share,
  })
  const [tail, gone] = [along(-SIGNAL.length), along(1 + SIGNAL.length)]

  return (
    <g fill="none" strokeWidth={2.5} strokeLinecap="round">
      <path
        data-edge-id={id}
        d={path}
        pathLength={1}
        className="stroke-[var(--tree-line,#d0d0d4)] dark:stroke-[var(--tree-line,#3a3a40)]"
      />
      <linearGradient
        id={`${gradientId}-way`}
        gradientUnits="userSpaceOnUse"
        x1={start.x}
        y1={start.y}
        x2={end.x}
        y2={end.y}
      >
        <stop stopColor="var(--tree-from)" />
        <stop offset="1" stopColor="var(--tree-to)" />
      </linearGradient>
      <path
        d={path}
        pathLength={1}
        stroke={`url(#${gradientId}-way)`}
        strokeDasharray="1 2"
        strokeDashoffset={passed ? 0 : 1}
        className={cn(passed ? cn('opacity-45', DRAWN) : 'opacity-0')}
        style={{ transitionDuration: `${seconds}s` }}
      />
      {passed && signalling ? (
        <>
          <motion.linearGradient
            // the pace is fixed once a signal is on its way, another one starts over
            key={speed}
            id={`${gradientId}-signal`}
            gradientUnits="userSpaceOnUse"
            initial={{ x1: tail.x, y1: tail.y, x2: start.x, y2: start.y }}
            animate={{ x1: end.x, y1: end.y, x2: gone.x, y2: gone.y }}
            transition={{
              duration: seconds * (1 + SIGNAL.length),
              ease: SIGNAL.ease,
              repeat: Infinity,
              repeatDelay: SIGNAL.pause / speed,
            }}
          >
            <stop stopColor="var(--tree-from)" stopOpacity="0" />
            <stop offset="0.45" stopColor="var(--tree-from)" />
            <stop offset="0.9" stopColor="var(--tree-to)" />
            <stop offset="1" stopColor="var(--tree-to)" stopOpacity="0" />
          </motion.linearGradient>
          <path
            data-signal
            d={path}
            stroke={`url(#${gradientId}-signal)`}
            strokeWidth={SIGNAL.width}
          />
        </>
      ) : null}
    </g>
  )
}
