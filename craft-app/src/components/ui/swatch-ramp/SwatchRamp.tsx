import { useReducedMotion } from 'motion/react'
import { useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'

import { cn } from '@/lib/utils'

import {
  CARD_SLACK,
  CARD_STEPS,
  LIFT_TRANSITION,
  ROTATE,
  STEP,
  STRIP_HEIGHT,
  THRESHOLD,
  TRAVEL,
} from './swatch-ramp.constants'
import type { SwatchRampProps } from './swatch-ramp.types'
import { lightnessOf, ramp } from './swatch-ramp.utils'
import { useRampLift } from './use-ramp-lift'

const DEFAULT_SWATCHES = ramp()

/**
 * A row of overlapping swatches. The one under the pointer rises into a tilted card that shows
 * its value; neighbours step up with a falloff. Arrow keys walk the ramp, Enter picks.
 */
export function SwatchRamp({
  swatches = DEFAULT_SWATCHES,
  title = 'greys.',
  threshold = THRESHOLD,
  travel = TRAVEL,
  rotate = ROTATE,
  height = STRIP_HEIGHT,
  step = STEP,
  onSelect,
  className,
  ...props
}: SwatchRampProps) {
  const reduced = useReducedMotion() ?? false
  const titleId = useId()
  const [focusIndex, setFocusIndex] = useState(swatches.length - 1)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const { cards, labels, lift } = useRampLift({ step, threshold, travel, rotate, reduced })

  const cardWidth = Math.round(step * CARD_STEPS)
  const width = step * (swatches.length - 1) + cardWidth
  const cardHeight = height + travel + CARD_SLACK
  // room above the strip for the tallest lift plus the tilt
  const headroom = travel + Math.ceil(Math.abs(Math.sin((rotate * Math.PI) / 180)) * cardWidth) + 8

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    lift(event.clientX - box.left)
  }

  const focusAt = (index: number) => {
    const next = Math.max(0, Math.min(swatches.length - 1, index))
    setFocusIndex(next)
    buttons.current[next]?.focus()
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      Home: 0,
      End: swatches.length - 1,
    }
    if (!(event.key in moves)) return
    event.preventDefault()
    focusAt(moves[event.key])
  }

  return (
    <div data-slot="swatch-ramp" className={cn('flex flex-col gap-6', className)} {...props}>
      {title ? (
        <h3 id={titleId} className="m-0 text-[1.75rem] leading-none font-bold tracking-[-0.03em] text-white">
          {title}
        </h3>
      ) : null}
      <div
        role="group"
        aria-labelledby={title ? titleId : undefined}
        aria-label={title ? undefined : 'Swatches'}
        className="relative touch-pan-y"
        style={{
          width,
          height: headroom + height,
          // clip only the bottom edge: cards may rise and tilt past the top and sides
          clipPath: 'inset(-40px -40px 0 -40px)',
        }}
        onPointerMove={onPointerMove}
        onPointerDown={onPointerMove}
        onPointerLeave={() => lift(null)}
      >
        {swatches.map((swatch, index) => {
          const dark = lightnessOf(swatch.color) >= 50
          return (
            <button
              key={`${swatch.color}-${index}`}
              ref={(node) => {
                buttons.current[index] = node
                cards.current[index] = node
              }}
              type="button"
              tabIndex={index === focusIndex ? 0 : -1}
              aria-label={swatch.label}
              onClick={() => onSelect?.(swatch, index)}
              onKeyDown={(event) => onKeyDown(event, index)}
              onFocus={() => {
                setFocusIndex(index)
                lift(index * step + step / 2)
              }}
              onBlur={() => lift(null)}
              className={cn(
                'absolute top-0 cursor-pointer rounded-[14px] p-0 text-left outline-none',
                'shadow-[-10px_0_18px_-12px_rgb(0_0_0/.55)] focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-2 focus-visible:ring-offset-black',
              )}
              style={{
                left: index * step,
                width: cardWidth,
                height: cardHeight,
                marginTop: headroom,
                backgroundColor: swatch.color,
                transformOrigin: '50% 100%',
                transition: reduced ? 'none' : LIFT_TRANSITION,
                willChange: 'transform',
              }}
            >
              <span
                ref={(node) => {
                  labels.current[index] = node
                }}
                aria-hidden="true"
                className="pointer-events-none absolute top-3 left-3.5 font-sans text-[13px] font-semibold whitespace-nowrap tabular-nums opacity-0"
                style={{
                  color: dark ? 'rgb(0 0 0 / .78)' : 'rgb(255 255 255 / .88)',
                  transition: reduced ? 'none' : 'opacity 200ms ease',
                }}
              >
                {swatch.label}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
