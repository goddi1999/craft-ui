import { useRef, type CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import { HILL_LAYOUT, HILL_THEMES } from './hill-scene.constants'
import type { HillSceneProps } from './hill-scene.types'
import { useHillStage } from './use-hill-stage'

/**
 * Soft felt hills with knitted trees and cotton clouds, modelled in three.js, to stand behind
 * other content. It fills its box at any shape: give it a size, or lay it behind something with
 * `className="absolute inset-0"`. Pointers go through it to whatever is underneath.
 */
export function HillScene({
  theme = 'meadow',
  entrance = true,
  replay,
  idle = true,
  sky = true,
  trees = true,
  clouds = true,
  layout = HILL_LAYOUT,
  onEntranceEnd,
  'aria-label': label,
  children,
  className,
  style,
  ...props
}: HillSceneProps) {
  const host = useRef<HTMLDivElement>(null)
  const colors = typeof theme === 'string' ? HILL_THEMES[theme] : theme
  const ready = useHillStage(host, {
    theme: colors,
    entrance,
    replay,
    idle,
    layout,
    trees,
    clouds,
    onEntranceEnd,
  })

  return (
    <div
      data-slot="hill-scene"
      data-ready={ready}
      className={cn(
        'pointer-events-none relative isolate size-full overflow-hidden transition-colors duration-500',
        sky && 'bg-(--hill-sky)',
        className,
      )}
      style={
        { '--hill-sky': colors.sky, '--hill-horizon': colors.horizon, ...style } as CSSProperties
      }
      {...props}
    >
      {/* the sky is there from the first paint, before three.js has loaded */}
      {sky && (
        <div
          aria-hidden
          data-slot="hill-scene-sky"
          className="absolute inset-0 bg-linear-to-t from-current to-transparent text-(--hill-horizon) transition-colors duration-500"
        />
      )}
      <div
        ref={host}
        data-slot="hill-scene-picture"
        className="absolute inset-0"
        {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      />
      {children && (
        <div data-slot="hill-scene-content" className="pointer-events-auto relative size-full">
          {children}
        </div>
      )}
    </div>
  )
}
