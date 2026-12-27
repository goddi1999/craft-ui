import { useRef, type CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import { HILL_EFFECTS, HILL_LAYOUT } from './hill-scene.constants'
import type { HillSceneProps } from './hill-scene.types'
import { useHillStage } from './use-hill-stage'
import { useHillTheme } from './use-hill-theme'

/**
 * Soft felt hills with knitted trees and cotton clouds, modelled in three.js, to stand behind
 * other content. It fills its box at any shape: give it a size, or lay it behind something with
 * `className="absolute inset-0"`. Pointers go through it to whatever is underneath.
 */
export function HillScene({
  theme = 'meadow',
  accent,
  mode = 'auto',
  entrance = true,
  easing = 'spring',
  stagger = 1,
  replay,
  speed = 1,
  idle = true,
  wind = 1,
  cloudSpeed = 1,
  foliage = 1,
  fallenClouds = false,
  snow = 0,
  stars = true,
  effects = HILL_EFFECTS,
  playEffects,
  effectOrder = 'chain',
  strength = 1,
  effectHold = 1.4,
  brightness = 1,
  shadows = 1,
  sunSide = 'left',
  sky = true,
  trees = true,
  clouds = true,
  layout = HILL_LAYOUT,
  onEntranceEnd,
  onEffectsEnd,
  handleRef,
  'aria-label': label,
  children,
  className,
  style,
  ...props
}: HillSceneProps) {
  const host = useRef<HTMLDivElement>(null)
  const { colors, night } = useHillTheme({ theme, accent, mode })
  const ready = useHillStage(host, {
    theme: colors,
    night,
    layout,
    trees,
    clouds,
    entrance: entrance ? { kind: entrance === true ? 'rise' : entrance, easing, stagger } : null,
    replay,
    state: { idle, speed, wind, cloudSpeed, foliage, fallenClouds, snow, starry: stars && sky },
    light: { brightness, shadows, side: sunSide },
    effects: {
      effects: typeof effects === 'string' ? [effects] : effects,
      chained: effectOrder === 'chain',
      strength,
      hold: effectHold,
    },
    playEffects,
    handleRef,
    onEntranceEnd,
    onEffectsEnd,
  })

  return (
    <div
      data-slot="hill-scene"
      data-ready={ready}
      data-mode={night ? 'dark' : 'light'}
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
