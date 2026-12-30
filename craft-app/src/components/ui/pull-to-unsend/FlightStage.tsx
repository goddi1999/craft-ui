import { useId } from 'react'
import { motion, useMotionTemplate, useTransform } from 'motion/react'

import { SELECTION_HEIGHT, BUBBLE_PAD } from './pull-to-unsend.constants'
import type { Flight } from './pull-to-unsend.types'
import { clamp, mix } from './pull-to-unsend.utils'
import type { FlightMotion } from './use-flight'

/** Half the width of the soft edge between glass and solid, in percent of the message. */
const EDGE = 14

type FlightStageProps = { flight: Flight; motion: FlightMotion }

/**
 * The message in the air. Its shape, the corner that hangs back and a copy of the field share one
 * filter, so they melt together where they touch. The text lies above it and stays sharp.
 */
export function FlightStage({ flight, motion: at }: FlightStageProps) {
  const { width, height, field, phase } = flight
  const filterId = `melt-${useId().replace(/[^\w-]/g, '')}`
  const isMultiLine = height > 48

  const bodyWidth = useTransform(at.size, (size) =>
    size < 1 ? mix(width - BUBBLE_PAD * 2 + 6, width, size) : width * size,
  )
  const bodyHeight = useTransform(at.size, (size) =>
    size < 1 ? mix(SELECTION_HEIGHT, height, size) : height * size,
  )
  const radius = useTransform(at.size, (size) => mix(5, 18, Math.min(1, size)))
  const body = useMotionTemplate`translate(${at.x}px, ${at.y}px) translate(-50%, -50%)`

  // the trailing half lies inside the message until the message runs away from it
  const trailWidth = useTransform(bodyWidth, (size) => Math.max(24, size * 0.45))
  const trailHeight = useTransform(bodyHeight, (size) => size * 0.86)
  const trail = useTransform(() => {
    const lagX = at.trailX.get() - at.x.get()
    const lagY = at.trailY.get() - at.y.get()
    const side = clamp(lagX / 12, -1, 1)
    const reach = Math.max(0, (bodyWidth.get() - trailWidth.get()) / 2)
    const left = at.x.get() + side * reach + lagX * 0.3
    const top = at.y.get() + lagY * 0.6
    return `translate(${left}px, ${top}px) translate(-50%, -50%)`
  })

  const edge = useTransform(at.glass, (glass) => mix(-EDGE, 100 + EDGE, glass))
  const from = useTransform(edge, (percent) => percent - EDGE)
  const to = useTransform(edge, (percent) => percent + EDGE)
  const fill = useMotionTemplate`linear-gradient(90deg, var(--glass) ${from}%, var(--sent) ${to}%)`
  const trailFill = useTransform(at.glass, (glass) =>
    glass > 0.5 ? 'var(--glass)' : 'var(--sent)',
  )
  const darkPart = useMotionTemplate`linear-gradient(90deg, #000 ${from}%, transparent ${to}%)`
  const lightPart = useMotionTemplate`linear-gradient(90deg, transparent ${from}%, #000 ${to}%)`
  const textOpacity = useTransform(at.size, (size) => (isMultiLine ? Math.min(1, size * 1.6) : 1))

  return (
    <div
      aria-hidden="true"
      data-phase={phase}
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[inherit]"
    >
      <svg className="absolute size-0">
        <filter
          id={filterId}
          x="0"
          y="0"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="4.5" />
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" />
        </filter>
      </svg>
      <div className="absolute inset-0" style={{ filter: `url(#${filterId})` }}>
        <div className="absolute rounded-full bg-(--field)" style={field} />
        <motion.div
          className="absolute top-0 left-0 rounded-full"
          style={{
            width: trailWidth,
            height: trailHeight,
            transform: trail,
            backgroundColor: trailFill,
          }}
        />
        <motion.div
          className="absolute top-0 left-0"
          style={{
            width: bodyWidth,
            height: bodyHeight,
            borderRadius: radius,
            transform: body,
            backgroundImage: fill,
          }}
        />
      </div>
      <motion.div
        className="absolute top-0 left-0 px-3.5 py-2 text-base leading-5 break-words"
        style={{ width, transform: body, opacity: textOpacity }}
      >
        <motion.span
          className="block text-foreground"
          style={{ maskImage: darkPart, WebkitMaskImage: darkPart }}
        >
          {flight.message.text}
        </motion.span>
        <motion.span
          className="absolute inset-x-3.5 top-2 block text-white"
          style={{ maskImage: lightPart, WebkitMaskImage: lightPart }}
        >
          {flight.message.text}
        </motion.span>
      </motion.div>
    </div>
  )
}
