import type { CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import './walk-loader.css'
import { BODY_PATH, DURATION, SHOE_PATH, SIZE } from './walk-loader.constants'
import type { WalkLoaderProps } from './walk-loader.types'

/**
 * A loader of a hunched figure trudging on the spot: no legs, just a head, a coat and two
 * shoes. It is drawn in the current text colour and runs on CSS alone, so it keeps walking
 * while the page is busy.
 */
export function WalkLoader({
  duration = DURATION,
  size = SIZE,
  paused = false,
  shadow = true,
  caption,
  label = caption ? undefined : 'Loading',
  className,
  style,
  ...props
}: WalkLoaderProps) {
  const vars = {
    '--walk-duration': `${duration}s`,
    '--walk-state': paused ? 'paused' : 'running',
    ...style,
  } as CSSProperties

  return (
    <span
      role="status"
      aria-label={label}
      {...props}
      data-slot="walk-loader"
      data-paused={paused || undefined}
      className={cn('inline-flex flex-col items-center gap-3 text-foreground', className)}
      style={vars}
    >
      <svg aria-hidden viewBox="290 145 180 335" height={size} fill="currentColor">
        {shadow && (
          <ellipse data-part="shadow" cx={380} cy={467} rx={67} ry={4} className="opacity-15" />
        )}
        <path data-part="torso" d={BODY_PATH} />
        <circle data-part="head" cx={430} cy={196} r={35} />
        <path data-part="foot" data-side="far" d={SHOE_PATH} />
        <path data-part="foot" data-side="near" d={SHOE_PATH} />
      </svg>
      {caption && (
        <span
          data-slot="walk-loader-caption"
          className="text-sm font-medium text-muted-foreground tabular-nums"
        >
          {caption}
        </span>
      )}
    </span>
  )
}
