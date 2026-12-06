import { useReducedMotion } from 'motion/react'
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import {
  CHIP_IN_DELAY_MS,
  CHIP_IN_MS,
  CHIP_OUT_MS,
  DRAFTING_COLORS,
  PRESENCE_IN_MS,
  PRESENCE_OUT_MS,
} from './drafting-cursor.constants'
import type { DraftingCursorProps } from './drafting-cursor.types'
import { clamp, fade, originOf, type Size } from './drafting-cursor.utils'
import { Chip, Crosshair, Measure, Pin, Rulers } from './drafting-cursor-parts'
import { useDraftingCursor } from './use-drafting-cursor'

/**
 * A drafting-table cursor for any area: hairline crosshairs that run to edge rulers, a live
 * coordinate chip, drag-to-measure with dx/dy guides and a length + angle pill, and click-to-pin.
 * When nobody is pointing at it, an autoplay pointer shows it off.
 */
export function DraftingCursor({
  accent = 'purple',
  lineStyle = 'solid',
  marker = 'dot',
  rulers = 'hover',
  chip = 'ink',
  units = 'px',
  origin = 'top-left',
  label,
  lineWidth = 1,
  lineOpacity = 0.35,
  gap = 9,
  edgeFade = 0,
  markerSize = 6,
  rulerSize = 20,
  tickSpacing = 10,
  grid = 0,
  smoothing = 0,
  measureHold = 2.5,
  maxPins = 4,
  pinLife = 8,
  introDuration = 0.7,
  autoplay = true,
  autoplaySpeed = 1,
  onMeasure,
  onPin,
  className,
  style,
  children,
  ...props
}: DraftingCursorProps) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion() ?? false
  const [size, setSize] = useState<Size>({ width: 0, height: 0 })

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setSize({ width: el.clientWidth, height: el.clientHeight })
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const state = useDraftingCursor(ref, {
    smoothing,
    measureHold: Math.max(0, measureHold),
    maxPins,
    pinLife: Math.max(0.5, pinLife),
    autoplay,
    autoplaySpeed,
    introDuration: reduced ? 0 : Math.max(0, introDuration),
    reduced,
    size,
    onMeasure,
    onPin,
  })

  const zero = originOf(origin, size)
  const { pointer, active, pressed } = state
  const showRulers = rulers === 'always' || (rulers === 'hover' && active)
  const cell = Math.max(0, grid)

  const rootStyle = {
    '--dc-accent': DRAFTING_COLORS[accent],
    cursor: marker === 'none' ? 'crosshair' : 'none',
    ...(cell >= 4
      ? {
          backgroundImage:
            'linear-gradient(to right, color-mix(in oklab, currentColor 7%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, currentColor 7%, transparent) 1px, transparent 1px)',
          backgroundSize: `${cell}px ${cell}px`,
          backgroundPosition: `${zero.x}px ${zero.y}px`,
        }
      : null),
    ...style,
  } as CSSProperties

  return (
    <div
      ref={ref}
      data-slot="drafting-cursor"
      className={cn(
        'relative isolate touch-none overflow-hidden text-foreground select-none',
        className,
      )}
      style={rootStyle}
      {...props}
    >
      {children}
      {size.width > 0 ? (
        <>
          {state.pins.map((pin) => (
            <Pin key={pin.id} pin={pin} origin={zero} size={size} units={units} reduced={reduced} />
          ))}
          {state.measures.map((item) => (
            <Measure key={item.id} item={item} size={size} units={units} />
          ))}
          {pointer ? (
            <Crosshair
              size={size}
              pointer={pointer}
              width={clamp(lineWidth, 0.5, 4)}
              opacity={clamp(lineOpacity, 0, 1)}
              gap={Math.max(0, gap)}
              edgeFade={clamp(edgeFade, 0, 1)}
              lineStyle={lineStyle}
              marker={marker}
              markerSize={Math.max(2, markerSize)}
              style={fade(active, PRESENCE_IN_MS, PRESENCE_OUT_MS)}
            />
          ) : null}
          {rulers !== 'off' ? (
            <Rulers
              size={size}
              origin={zero}
              depth={Math.max(8, rulerSize)}
              spacing={Math.max(2, tickSpacing)}
              pointer={pointer}
              visible={showRulers}
              introMs={reduced ? 0 : Math.max(0, introDuration) * 1000}
            />
          ) : null}
          {pointer && chip !== 'off' ? (
            <Chip
              pointer={pointer}
              origin={zero}
              size={size}
              units={units}
              variant={chip}
              label={label}
              style={fade(active && !pressed, CHIP_IN_MS, CHIP_OUT_MS, CHIP_IN_DELAY_MS)}
            />
          ) : null}
        </>
      ) : null}
    </div>
  )
}
