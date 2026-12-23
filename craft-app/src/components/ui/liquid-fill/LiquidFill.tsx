import { useId, useRef, type CSSProperties } from 'react'

import { CHARGE_COLORS } from '@/components/ui/charge-card'
import { cn } from '@/lib/utils'

import { DEFAULT_DIRECTION, FILL_EASE, FILL_SECONDS, SHAPES } from './liquid-fill.constants'
import type { LiquidFillProps, LiquidShape } from './liquid-fill.types'
import { clampLevel, toWaveGeometry, toWavePath, toWaveTransform } from './liquid-fill.utils'
import { useLiquid } from './use-liquid'

const SHAPE_CLASSES: Record<LiquidShape, string> = {
  circle: 'size-56',
  pill: 'aspect-[3.2] w-full max-w-md',
}

const TEXT = {
  y: 50,
  textAnchor: 'middle',
  dominantBaseline: 'central',
  className: 'font-semibold tracking-tight tabular-nums',
} as const

/**
 * A percentage as liquid in a glass, round or a wide pill. It pours in with two waves running against each other,
 * and once the level is reached the surface calms down. `className` sets the
 * size; a pill only needs a width.
 */
export function LiquidFill({
  value,
  label,
  shape = 'circle',
  direction = DEFAULT_DIRECTION[shape],
  color = 'blue',
  seconds = FILL_SECONDS,
  ease = FILL_EASE,
  showValue = true,
  className,
  style,
  ...props
}: LiquidFillProps) {
  const root = useRef<HTMLDivElement>(null)
  const clipId = useId()
  const level = clampLevel(value)
  const { width, fontSize } = SHAPES[shape]
  const geometry = toWaveGeometry(shape, direction)
  const path = toWavePath(geometry)
  const empty = toWaveTransform(geometry, 0, 0, 0)
  const text = { ...TEXT, x: width / 2, fontSize }
  const { front, frontClip, back, dryText, wetText } = useLiquid({
    root,
    geometry,
    level,
    seconds,
    ease,
  })

  return (
    <div
      ref={root}
      data-slot="liquid-fill"
      data-shape={shape}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(level)}
      aria-valuetext={`${Math.round(level)}%`}
      className={cn(
        'relative isolate shrink-0 overflow-hidden rounded-full bg-foreground/10',
        // the glass: a hairline all around
        'after:absolute after:inset-0 after:rounded-full after:ring-1 after:ring-foreground/10 after:ring-inset',
        SHAPE_CLASSES[shape],
        className,
      )}
      style={{ '--liquid': CHARGE_COLORS[color], ...style } as CSSProperties}
      {...props}
    >
      <svg
        aria-hidden
        viewBox={`0 0 ${width} 100`}
        preserveAspectRatio="xMidYMid slice"
        className="block size-full"
      >
        <clipPath id={clipId}>
          <path ref={frontClip} d={path} transform={empty} />
        </clipPath>
        <path
          ref={back}
          d={path}
          transform={empty}
          className="fill-[color-mix(in_oklab,var(--liquid)_40%,var(--background))]"
        />
        {showValue ? <text ref={dryText} {...text} fill="var(--foreground)" /> : null}
        <path
          ref={front}
          d={path}
          transform={empty} // the hairline keeps white liquid visible in a light glass
          className="fill-(--liquid) stroke-foreground/15 [vector-effect:non-scaling-stroke]"
        />
        {showValue ? (
          // the same number again, only where the liquid covers it: dark on a light colour,
          // white on a dark one
          <g clipPath={`url(#${clipId})`}>
            <text
              ref={wetText}
              {...text}
              style={{ fill: 'oklch(from var(--liquid) clamp(0.15, (0.7 - l) * 1000, 1) 0 0)' }}
            />
          </g>
        ) : null}
      </svg>
    </div>
  )
}
