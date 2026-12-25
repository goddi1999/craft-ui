import { AnimatePresence } from 'motion/react'
import { useRef, useState, type KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import { BundeslandShape } from './BundeslandShape'
import {
  BUNDESLAND_CODES,
  DEFAULT_STAGGER,
  DEFAULT_STEPS,
  MAP_VIEW_BOX,
} from './germany-map.constants'
import { BUNDESLAENDER } from './germany-map.paths'
import type { BundeslandCode, GermanyMapProps } from './germany-map.types'
import { toDelays, toNeighbour, toPaintVars, toShades } from './germany-map.utils'
import { LandLift } from './LandLift'
import { MapLabel } from './MapLabel'

/**
 * Germany as sixteen separate states. Each one has its own look, colour, entrance and border,
 * set for the whole map and overridden per state. A value per state shades the map. States are
 * picked by click, or with the arrow keys and Enter.
 */
export function GermanyMap({
  look = 'filled',
  color = 'violet',
  entrance = 'none',
  border = 'still',
  states,
  values,
  domain,
  steps = DEFAULT_STEPS,
  formatValue = String,
  labels = 'code',
  stagger = DEFAULT_STAGGER,
  order = 'north',
  highlight = 'lift',
  selected,
  defaultSelected = null,
  onSelect,
  label = 'Map of Germany',
  className,
  ...props
}: GermanyMapProps) {
  const map = useRef<SVGSVGElement>(null)
  const [ownSelected, setOwnSelected] = useState(defaultSelected)
  const [hovered, setHovered] = useState<BundeslandCode | null>(null)
  const [focused, setFocused] = useState<BundeslandCode | null>(null)
  const [tabStop, setTabStop] = useState<BundeslandCode>(defaultSelected ?? BUNDESLAND_CODES[0])

  const current = selected === undefined ? ownSelected : selected
  const active = hovered ?? focused
  const delays = toDelays(order, stagger)
  const shades = values ? toShades(values, domain, steps) : null

  const styleOf = (code: BundeslandCode) => ({
    look,
    color,
    entrance,
    border,
    ...states?.[code],
    shade: shades?.[code],
  })

  const nameOf = (code: BundeslandCode) => {
    const value = values?.[code]
    const { name } = BUNDESLAENDER[code]
    return value === undefined ? name : `${name}, ${formatValue(value, code)}`
  }

  const select = (code: BundeslandCode | null) => {
    setOwnSelected(code)
    onSelect?.(code)
  }

  const handleKeyDown = (code: BundeslandCode, event: KeyboardEvent<SVGGElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      select(code === current ? null : code)
      return
    }
    if (event.key === 'Escape') {
      if (current) select(null)
      return
    }
    const next = toNeighbour(code, event.key)
    if (!next) return
    event.preventDefault()
    setTabStop(next)
    map.current?.querySelector<SVGGElement>(`[role="button"][data-code="${next}"]`)?.focus()
  }

  // the selected one below, so that the one under the pointer is never hidden
  const raised = [current, active].filter(
    (code, index, all): code is BundeslandCode => code !== null && all.indexOf(code) === index,
  )

  return (
    <svg
      ref={map}
      data-slot="germany-map"
      viewBox={MAP_VIEW_BOX}
      role="group"
      aria-label={label}
      className={cn('h-auto w-full max-w-md overflow-visible select-none', className)}
      {...props}
    >
      {BUNDESLAND_CODES.map((code) => (
        <BundeslandShape
          key={code}
          code={code}
          {...styleOf(code)}
          delay={delays[code]}
          role="button"
          tabIndex={code === tabStop ? 0 : -1}
          aria-label={nameOf(code)}
          aria-pressed={code === current}
          className="cursor-pointer"
          onClick={() => select(code === current ? null : code)}
          onKeyDown={(event) => handleKeyDown(code, event)}
          onPointerEnter={(event) => event.pointerType === 'mouse' && setHovered(code)}
          onPointerLeave={() => setHovered(null)}
          onFocus={(event) => {
            setTabStop(code)
            setFocused(event.currentTarget.matches(':focus-visible') ? code : null)
          }}
          onBlur={() => setFocused(null)}
        />
      ))}
      <AnimatePresence>
        {highlight === 'none'
          ? null
          : raised.map((code) => {
              const { shade, color: ownColor, ...own } = styleOf(code)
              return (
                <LandLift
                  key={code}
                  level={code === current ? 'selected' : 'hover'}
                  highlight={highlight}
                  style={toPaintVars(ownColor, shade)}
                >
                  <BundeslandShape
                    code={code}
                    {...own}
                    color={ownColor}
                    shade={shade}
                    entrance="none"
                    raised
                    aria-hidden
                  />
                </LandLift>
              )
            })}
      </AnimatePresence>
      {labels === 'none'
        ? null
        : BUNDESLAND_CODES.map((code) => {
            const own = styleOf(code)
            return (
              <MapLabel
                key={code}
                code={code}
                kind={labels}
                look={own.look}
                color={own.color}
                shade={own.shade}
                entrance={own.entrance}
                delay={delays[code]}
              />
            )
          })}
    </svg>
  )
}
