import { type CSSProperties, type KeyboardEvent, useState } from 'react'

import { cn } from '@/lib/utils'

import { PAPER_STYLE, themeVars } from './controller-blueprint.constants'
import type { ControllerBlueprintProps, DrawingView } from './controller-blueprint.types'
import { DrawingLines, DrawingNotes, Label } from './drawings/DrawingArt'
import { DrawingStyle } from './drawings/DrawingStyle'
import {
  placeFrame,
  PLACES,
  placeTransform,
  SHEET,
  titleAt,
  titleOf,
} from './drawings/sheet-layout'
import { SheetFurniture } from './drawings/SheetFurniture'

/** Share of the sheet's width that a drawing fills when it is picked. */
const CLOSE_UP = 0.92
/** Seconds between one drawing starting and the next. */
const STAGGER = 0.12

/** Brings a drawing to the middle of the sheet's width; it keeps its height on the page. */
function zoomTransform(view: DrawingView | null) {
  const place = PLACES.find((candidate) => candidate.view === view)
  if (!place) return 'translate(0%, 0%) scale(1)'
  const { x, y, width, height } = placeFrame(place)
  const zoom = Math.min(4, (SHEET.width * CLOSE_UP) / width)
  const middle = y + height / 2
  // near an end of the sheet the close-up moves inwards, so that nothing is cut off
  const reach = Math.min(SHEET.height / 2, (height * zoom) / 2 + 30)
  const top = Math.min(SHEET.height - reach, Math.max(reach, middle))
  const left = SHEET.width / 2 - (x + width / 2) * zoom
  return `translate(${(left / SHEET.width) * 100}%, ${((top - middle * zoom) / SHEET.height) * 100}%) scale(${zoom})`
}

/**
 * The controller as one architectural sheet: six views, details, an exploded view with a numbered
 * parts list, and a title block. Click a drawing to move in on it; click again or press Escape to
 * see the whole sheet.
 */
export function ControllerBlueprint({
  theme = 'dark',
  mesh = true,
  animated = true,
  className,
  style,
  onKeyDown,
  ...props
}: ControllerBlueprintProps) {
  const [close, setClose] = useState<DrawingView | null>(null)

  const toggle = (view: DrawingView) => setClose((current) => (current === view ? null : view))

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.key === 'Escape') setClose(null)
  }

  return (
    <div
      data-slot="controller-blueprint"
      onKeyDown={handleKeyDown}
      className={cn('relative w-full overflow-hidden', className)}
      style={{
        aspectRatio: `${SHEET.width} / ${SHEET.height}`,
        ...themeVars(theme),
        ...PAPER_STYLE,
        ...style,
      }}
      {...props}
    >
      <DrawingStyle />
      <svg
        data-blueprint
        data-animated={animated || undefined}
        viewBox={`0 0 ${SHEET.width} ${SHEET.height}`}
        role="group"
        aria-label="Technical drawing of a wireless controller"
        className="absolute inset-0 size-full origin-top-left transition-transform duration-500 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none"
        style={{ transform: zoomTransform(close) }}
      >
        <SheetFurniture />
        {PLACES.map((place, i) => {
          const { view } = place
          const { x, y, width } = placeFrame(place)
          const title = titleAt(place)
          return (
            <g
              key={view}
              role="button"
              tabIndex={0}
              aria-label={`${titleOf(view)}, ${close === view ? 'zoom out' : 'zoom in'}`}
              aria-pressed={close === view}
              onClick={() => toggle(view)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return
                event.preventDefault()
                toggle(view)
              }}
              className={cn(
                'group outline-none',
                close === view ? 'cursor-zoom-out' : 'cursor-zoom-in',
              )}
              style={{ '--bp-wait': `${i * STAGGER}s` } as CSSProperties}
            >
              <rect
                x={x}
                y={y}
                width={width}
                height={title + 18 - y}
                fill="transparent"
                stroke="var(--bp-accent)"
                strokeWidth={1.5}
                strokeDasharray="6 4"
                className="[stroke-opacity:0] transition-[stroke-opacity] duration-150 group-focus-visible:[stroke-opacity:1] [@media(hover:hover)]:group-hover:[stroke-opacity:.55]"
              />
              <g transform={placeTransform(place)}>
                <DrawingLines view={view} mesh={mesh} />
                <DrawingNotes view={view} />
              </g>
              <g data-fade fontSize={13} letterSpacing={0.8}>
                <Label x={place.x} y={title}>
                  {titleOf(view).toUpperCase()}
                </Label>
                <path
                  d={`M${place.x - titleOf(view).length * 4.6} ${title + 11}h${titleOf(view).length * 9.2}`}
                  stroke="var(--bp-text)"
                />
              </g>
            </g>
          )
        })}
      </svg>
    </div>
  )
}
