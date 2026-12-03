import { motion } from 'motion/react'

import {
  BLUR,
  CHIP_DELAY,
  CHIP_DURATION,
  CHIP_EASE,
  CORNER_RADIUS,
  DOT_RADIUS,
  EXIT_CHIP_DURATION,
  EXIT_LINE_DELAY,
  EXIT_LINE_DURATION,
  LINE_DURATION,
  LINE_EASE,
  ROUTES,
} from './spec-callouts.constants'
import type { SpecCallout } from './spec-callouts.types'
import { roundedElbowPath } from './spec-callouts.utils'

type PartProps = { spec: SpecCallout; open: boolean; reduced: boolean; width: number; height: number }

/** The dot on the button and the elbow line that draws out of it. */
export function CalloutLine({ spec, open, reduced, width, height }: PartProps) {
  const points = ROUTES[spec.placement].points(width, height)
  const [dotX, dotY] = points[0]
  return (
    <g>
      <motion.path
        d={roundedElbowPath(points, CORNER_RADIUS)}
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        initial={false}
        animate={
          reduced ? { opacity: open ? 1 : 0, pathLength: 1 } : { pathLength: open ? 1 : 0, opacity: open ? 1 : 0 }
        }
        transition={
          open
            ? { pathLength: { duration: LINE_DURATION, ease: LINE_EASE }, opacity: { duration: 0.05 } }
            : {
                pathLength: { duration: EXIT_LINE_DURATION, ease: LINE_EASE, delay: EXIT_LINE_DELAY },
                opacity: { duration: 0.08, delay: EXIT_LINE_DELAY + EXIT_LINE_DURATION - 0.06 },
              }
        }
      />
      <motion.circle
        cx={dotX}
        cy={dotY}
        r={DOT_RADIUS}
        fill="currentColor"
        initial={false}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ duration: 0.12, delay: open ? 0 : EXIT_LINE_DELAY + EXIT_LINE_DURATION - 0.08 }}
      />
    </g>
  )
}

/** The labelled chip at the far end of a line, written like a CSS declaration block. */
export function CalloutChip({ spec, open, reduced, width, height }: PartProps) {
  const { x, y, transform } = ROUTES[spec.placement].chip(width, height)
  const hiddenState = reduced ? { opacity: 0 } : { opacity: 0, filter: `blur(${BLUR}px)` }
  return (
    <div className="absolute" style={{ left: x, top: y, transform }}>
      <motion.dl
        className="m-0 rounded-[5px] bg-muted px-2 py-1.5 font-mono text-[11px] leading-[15px] whitespace-nowrap"
        initial={false}
        animate={open ? { opacity: 1, filter: 'blur(0px)' } : hiddenState}
        transition={
          open
            ? { duration: CHIP_DURATION, ease: CHIP_EASE, delay: reduced ? 0 : CHIP_DELAY[spec.placement] }
            : { duration: EXIT_CHIP_DURATION, ease: CHIP_EASE }
        }
      >
        {spec.rows.map((row) => (
          <div key={row.property} className="flex items-center">
            {row.swatch ? (
              <span className="mr-1.5 size-2 rounded-[2px]" style={{ backgroundColor: row.swatch }} />
            ) : null}
            <dt className="text-muted-foreground/80">{row.property}</dt>
            <span className="text-muted-foreground/40">:</span>
            <dd className="m-0 ml-2 text-foreground/80">{row.value}</dd>
            <span className="text-muted-foreground/40">;</span>
          </div>
        ))}
      </motion.dl>
    </div>
  )
}
