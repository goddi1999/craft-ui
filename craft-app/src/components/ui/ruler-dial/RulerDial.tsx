import { useState } from 'react'

import { cn } from '@/lib/utils'

import {
  CENTER,
  DIGITS,
  HEIGHT,
  MAX,
  MIN,
  MOMENTUM,
  NEEDLE_PATH,
  WIDTH,
} from './ruler-dial.constants'
import { RulerReadout, RulerTick } from './ruler-dial-parts'
import type { RulerDialProps } from './ruler-dial.types'
import { SLOTS } from './ruler-dial.utils'
import { useRuler } from './use-ruler'

/**
 * A number picker shaped like a ruler sliding under a fixed needle. Drag or flick the ruler,
 * click a tick or use the arrow keys; the ticks rise towards the needle and the digits roll.
 */
export function RulerDial({
  min = MIN,
  max = MAX,
  value,
  defaultValue = min,
  onValueChange,
  onValueCommit,
  digits = DIGITS,
  momentum = MOMENTUM,
  disabled = false,
  className,
  ...props
}: RulerDialProps) {
  const { position, shown, dragging, handlers } = useRuler({
    min,
    max,
    value,
    defaultValue,
    momentum,
    disabled,
    onValueChange,
    onValueCommit,
  })
  const [last, setLast] = useState({ value: shown, direction: 1 })
  if (last.value !== shown) setLast({ value: shown, direction: shown > last.value ? 1 : -1 })

  return (
    <div
      role="slider"
      aria-label="Value"
      {...props}
      {...handlers}
      tabIndex={disabled ? -1 : 0}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={shown}
      aria-disabled={disabled || undefined}
      data-slot="ruler-dial"
      data-dragging={dragging || undefined}
      className={cn(
        'relative max-w-full cursor-grab touch-pan-y overflow-hidden rounded-xl outline-none select-none focus-visible:ring-2 focus-visible:ring-ring data-dragging:cursor-grabbing',
        disabled && 'pointer-events-none opacity-40',
        className,
      )}
      style={{ width: WIDTH, height: HEIGHT, ...props.style }}
    >
      <svg
        aria-hidden
        width={WIDTH}
        height={HEIGHT}
        className="absolute top-0 left-1/2 -translate-x-1/2"
      >
        <g strokeWidth={4.5} strokeLinecap="round" className="stroke-foreground/20">
          {SLOTS.map((slot) => (
            <RulerTick key={slot} slot={slot} position={position} min={min} max={max} />
          ))}
        </g>
        <path
          d={NEEDLE_PATH}
          transform={`translate(${CENTER} 8)`}
          className="fill-foreground drop-shadow-[12px_12px_8px_rgb(0_0_0/0.14)]"
        />
      </svg>
      <span
        data-slot="ruler-dial-value"
        className="absolute top-2 left-1/2 flex h-11.25 -translate-x-1/2 items-center text-lg font-semibold text-background tabular-nums"
      >
        <RulerReadout text={String(shown).padStart(digits, '0')} direction={last.direction} />
      </span>
    </div>
  )
}
