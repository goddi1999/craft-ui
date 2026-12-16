import { cn } from '@/lib/utils'

import { themeVars } from './controller-blueprint.constants'
import type { ControllerDrawingProps } from './controller-blueprint.types'
import { VIEW_INFO } from './drawings/annotations'
import { DrawingLines, DrawingNotes } from './drawings/DrawingArt'
import { DrawingStyle } from './drawings/DrawingStyle'
import { frameOf } from './drawings/layout'

/**
 * One technical drawing as an SVG: a side of the controller, a single part, or the exploded view.
 * The lines are projected from the 3D model with hidden lines removed, so they match it exactly.
 */
export function ControllerDrawing({
  view = 'front',
  theme = 'dark',
  mesh = true,
  dimensions = true,
  animated = true,
  className,
  style,
  ...props
}: ControllerDrawingProps) {
  const { x, y, width, height } = frameOf(view, dimensions)
  return (
    <svg
      key={view}
      data-slot="controller-drawing"
      data-blueprint
      data-animated={animated || undefined}
      viewBox={`${x} ${y} ${width} ${height}`}
      role="img"
      aria-label={`Controller, ${VIEW_INFO[view].title.toLowerCase()}`}
      className={cn('block h-auto w-full', className)}
      style={{ ...themeVars(theme), ...style }}
      {...props}
    >
      <DrawingStyle />
      <DrawingLines view={view} mesh={mesh} />
      {dimensions ? <DrawingNotes view={view} /> : null}
    </svg>
  )
}
