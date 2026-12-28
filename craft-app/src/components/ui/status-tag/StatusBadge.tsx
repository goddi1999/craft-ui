import { useId } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import { SCALLOP } from './status-tag.constants'
import type { StatusTagLook } from './status-tag.types'

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const MOVES = 'transition-transform duration-250 ease-[cubic-bezier(0.23,1,0.32,1)]'
/** How large the hole is that turns the filled badge into a ring. */
const HOLE = 0.8

type StatusBadgeProps = { status: string; look: StatusTagLook; className?: string }

/** The lobed badge: it fills up or opens into a ring, and draws the mark of the status. */
export function StatusBadge({ status, look, className }: StatusBadgeProps) {
  const id = useId()
  const reduced = useReducedMotion()
  const { fill, glyph, busy } = look
  const move = cn(MOVES, 'motion-reduce:transition-none')

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn('shrink-0 text-(--mark) transition-colors duration-200', className)}
    >
      <mask id={`${id}-ring`} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
        <path d={SCALLOP} fill="#fff" />
        <path
          d={SCALLOP}
          fill="#000"
          className={move}
          style={{
            transformOrigin: '12px 12px',
            transform: `scale(${fill === 'full' ? 0 : HOLE})`,
          }}
        />
      </mask>
      <clipPath id={`${id}-badge`}>
        <path d={SCALLOP} />
      </clipPath>

      <rect
        width="24"
        height="24"
        fill="currentColor"
        mask={`url(#${id}-ring)`}
        className="transition-opacity duration-200"
        opacity={busy ? 0.32 : 1}
      />
      <g clipPath={`url(#${id}-badge)`}>
        <rect
          y="12"
          width="24"
          height="12"
          fill="currentColor"
          className={move}
          style={{ transform: `translateY(${fill === 'half' ? 0 : 12}px)` }}
        />
        {busy && (
          <path
            d={SCALLOP}
            pathLength={100}
            stroke="currentColor"
            strokeWidth={4.2}
            strokeDasharray="28 72"
            className="status-tag-arc"
          />
        )}
      </g>

      <AnimatePresence initial={false} mode="popLayout">
        {glyph && (
          <motion.g
            key={status}
            stroke={fill === 'full' ? '#fff' : 'currentColor'}
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ transformOrigin: '12px 12px', transformBox: 'view-box' }}
            initial={{ opacity: 0, rotate: reduced ? 0 : (glyph.turn ?? 0) }}
            animate={{ opacity: 1, rotate: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }}
            transition={{
              opacity: { duration: 0.08, delay: 0.14 },
              rotate: { duration: 0.6, delay: 0.14, ease: EASE_OUT },
            }}
          >
            {glyph.strokes.map(({ d, width, solid }, index) => (
              <motion.path
                key={d}
                d={d}
                strokeWidth={width}
                fill={solid ? (fill === 'full' ? '#fff' : 'currentColor') : 'none'}
                initial={{ pathLength: reduced ? 1 : 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.28, delay: 0.16 + index * 0.06, ease: EASE_OUT }}
              />
            ))}
          </motion.g>
        )}
      </AnimatePresence>
    </svg>
  )
}
