import { motion, useReducedMotion, type Transition } from 'motion/react'
import { useId, type CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import { COUNT, DURATION, GAP, GOO, OVERSHOOT, SINE, SIZE } from './firefly-loader.constants'
import type { FireflyLoaderProps } from './firefly-loader.types'
import { swellOf } from './firefly-loader.utils'

/**
 * A loader of resting dots with a glowing firefly that sweeps back and forth over them. The
 * dots swell as it passes, and a goo filter makes it stretch off one dot and melt into the next.
 */
export function FireflyLoader({
  count = COUNT,
  size = SIZE,
  duration = DURATION,
  color = 'blue',
  glow = 'teal',
  label = 'Loading',
  className,
  style,
  ...props
}: FireflyLoaderProps) {
  const filterId = `firefly-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const reduced = useReducedMotion() === true

  const dots = Math.max(2, Math.round(count))
  const gap = size * GAP
  const start = `translateX(${-OVERSHOOT * gap}px)`
  const end = `translateX(${(dots - 1 + OVERSHOOT) * gap}px)`

  const loop: Transition = { duration, repeat: Infinity, repeatType: 'reverse' }
  // with reduced motion the firefly rests on the first dot and only its light breathes
  const flight = reduced
    ? { animate: { opacity: [1, 0.4] }, transition: loop }
    : { animate: { transform: [start, end] }, transition: { ...loop, ease: SINE } }

  const vars = {
    '--firefly-dot': `oklch(var(--oklch-${color}))`,
    '--firefly-glow': `oklch(from oklch(var(--oklch-${glow})) calc(l + 0.11) c h)`,
    width: (dots - 1) * gap + size,
    height: size,
    ...style,
  } as CSSProperties

  return (
    <div
      role="status"
      aria-label={label}
      {...props}
      data-slot="firefly-loader"
      className={cn('relative', className)}
      style={vars}
    >
      <svg aria-hidden className="absolute size-0">
        <filter
          id={filterId}
          x="-30%"
          y="-100%"
          width="160%"
          height="300%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation={size * GOO} />
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -6.8" />
        </filter>
      </svg>

      <motion.span
        key={`glow-${dots}-${size}-${duration}-${reduced}`}
        aria-hidden
        data-slot="firefly-loader-glow"
        className="absolute inset-y-0 left-0 rounded-full bg-(--firefly-glow) opacity-70"
        style={{ width: size, filter: `blur(${size * 0.65}px)` }}
        {...flight}
      />

      <div aria-hidden className="absolute inset-0" style={{ filter: `url(#${filterId})` }}>
        {Array.from({ length: dots }, (_, index) => (
          <motion.span
            key={`${index}-${dots}-${duration}-${reduced}`}
            data-slot="firefly-loader-dot"
            className="absolute inset-y-0 rounded-full bg-(--firefly-dot)"
            style={{ left: index * gap, width: size }}
            animate={reduced ? undefined : { transform: swellOf(index, dots) }}
            transition={{ ...loop, ease: 'linear' }}
          />
        ))}
        <motion.span
          key={`fly-${dots}-${size}-${duration}-${reduced}`}
          data-slot="firefly-loader-fly"
          className="absolute inset-y-0 left-0 rounded-full bg-(--firefly-glow)"
          style={{ width: size }}
          {...flight}
        />
      </div>
    </div>
  )
}
