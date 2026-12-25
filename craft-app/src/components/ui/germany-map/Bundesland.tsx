import { useState, type KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import { BundeslandShape } from './BundeslandShape'
import { SOLO_SPAN } from './germany-map.constants'
import { BUNDESLAENDER } from './germany-map.paths'
import type { BundeslandProps } from './germany-map.types'
import { toPaintVars, toSoloViewBox } from './germany-map.utils'
import { LandLift } from './LandLift'

/**
 * One state on its own, cut out of the map. With `onSelect` it is a button that comes up on
 * hover and stays up while `selected`.
 */
export function Bundesland({
  code,
  look,
  color = 'violet',
  shade,
  entrance,
  border,
  delay,
  selected = false,
  onSelect,
  highlight = 'lift',
  className,
  ...props
}: BundeslandProps) {
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const { name, box, path } = BUNDESLAENDER[code]
  const unit = Math.max(box[2], box[3]) / SOLO_SPAN
  const level = selected ? 'selected' : onSelect && (hovered || focused) ? 'hover' : 'rest'

  const handleKeyDown = (event: KeyboardEvent<SVGGElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    onSelect?.(code)
  }

  const shape = (raised: boolean, copy = false) => (
    <BundeslandShape
      code={code}
      look={look}
      color={color}
      shade={shade}
      entrance={copy ? 'none' : entrance}
      border={border}
      delay={delay}
      raised={raised}
      unit={unit}
    />
  )

  return (
    <svg
      data-slot="bundesland"
      data-code={code}
      viewBox={toSoloViewBox(code)}
      role={onSelect ? undefined : 'img'}
      aria-label={onSelect ? undefined : name}
      className={cn('h-auto w-full overflow-visible select-none', className)}
      {...props}
    >
      {onSelect ? (
        <g
          role="button"
          tabIndex={0}
          aria-label={name}
          aria-pressed={selected}
          className="cursor-pointer outline-none"
          onClick={() => onSelect(code)}
          onKeyDown={handleKeyDown}
          onPointerEnter={(event) => setHovered(event.pointerType === 'mouse')}
          onPointerLeave={() => setHovered(false)}
          onFocus={(event) => setFocused(event.currentTarget.matches(':focus-visible'))}
          onBlur={() => setFocused(false)}
        >
          {/* what is clicked stays where it is, so a state that comes up cannot leave the pointer */}
          <path d={path} fill="transparent" />
          {highlight === 'none' ? (
            shape(false)
          ) : highlight === 'glow' ? (
            <>
              {shape(false)}
              <LandLift
                level={level}
                highlight="glow"
                unit={unit}
                style={toPaintVars(color, shade)}
              >
                {shape(true, true)}
              </LandLift>
            </>
          ) : (
            <LandLift level={level} highlight="lift" unit={unit}>
              {shape(level !== 'rest')}
            </LandLift>
          )}
        </g>
      ) : highlight !== 'none' && selected ? (
        <LandLift
          level="selected"
          highlight={highlight}
          unit={unit}
          style={toPaintVars(color, shade)}
        >
          {shape(true)}
        </LandLift>
      ) : (
        shape(false)
      )}
    </svg>
  )
}
