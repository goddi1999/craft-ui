import { motion, useReducedMotion } from 'motion/react'

import { DRAW, LABEL_SIZE, SURFACE } from './germany-map.constants'
import { BUNDESLAENDER } from './germany-map.paths'
import type {
  BundeslandCode,
  BundeslandColor,
  BundeslandEntrance,
  BundeslandLook,
  MapLabels,
} from './germany-map.types'
import { toFlatFill, toLabelFill, toPaintVars } from './germany-map.utils'

type MapLabelProps = {
  code: BundeslandCode
  kind: Exclude<MapLabels, 'none'>
  look: BundeslandLook
  color: BundeslandColor
  shade: number | null | undefined
  entrance: BundeslandEntrance
  delay: number
}

/** The code or name of a state. Small states have it beside the map, with a line to them. */
export function MapLabel({ code, kind, look, color, shade, entrance, delay }: MapLabelProps) {
  const reducedMotion = useReducedMotion()
  const { name, label, anchor } = BUNDESLAENDER[code]
  const ground = anchor ? null : toFlatFill(look)
  const arrives = !reducedMotion && entrance !== 'none'
  const lead = anchor && { x1: label.x, y1: label.y - 3, x2: anchor.x, y2: anchor.y }

  return (
    <motion.g
      data-slot="map-label"
      aria-hidden
      pointerEvents="none"
      initial={arrives ? { opacity: 0 } : false}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, delay: delay + (entrance === 'draw' ? DRAW.seconds : 0.2) }}
      style={toPaintVars(color, shade)}
    >
      {anchor ? (
        // a light line under the dark one, so that it shows on any fill
        <>
          <line {...lead} strokeWidth={2.2} strokeLinecap="round" stroke={SURFACE} opacity={0.7} />
          <line {...lead} strokeWidth={0.8} className="stroke-foreground/60" />
        </>
      ) : null}
      <text
        x={label.x}
        y={label.y}
        textAnchor="middle"
        fontSize={LABEL_SIZE[kind]}
        className="fill-foreground font-medium"
        // browsers without relative colours keep the class above
        style={ground ? { fill: toLabelFill(ground) } : undefined}
      >
        {kind === 'code' ? code : name}
      </text>
    </motion.g>
  )
}
