import { Atom } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import {
  BAND_ALPHA,
  BAND_WIDTH,
  CONVEYOR_REACH,
  DEFAULT_COLORS,
  ICON_SCALE,
  PALETTE,
} from './magic-transform.constants'
import type { DocumentKind, MagicTransformProps } from './magic-transform.types'
import { DocumentCard, ParticleDot, ResultGroup } from './magic-transform-parts'
import { hexAlpha, particleField, resultPoses } from './magic-transform.utils'
import { useTransformLoop } from './use-transform-loop'

/**
 * Documents ride a conveyor into a glowing axis, vanish behind it, and come out the other
 * side as a fan of coloured result rows with a spray of particles. Loops forever.
 */
export function MagicTransform({
  height = 560,
  cardWidth = 220,
  cardHeight = 320,
  spacing = 130,
  gap = 60,
  duration = 4,
  particles = 18,
  centerSize = 56,
  axisColor = 'purple',
  colors = DEFAULT_COLORS,
  icon,
  paused = false,
  className,
  style,
  ...props
}: MagicTransformProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion() ?? false
  const [visible, setVisible] = useState(true)

  // nothing to animate while it is scrolled away
  useEffect(() => {
    const root = rootRef.current
    if (!root || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry?.isIntersecting ?? true),
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  const period = Math.max(0.5, duration)
  const pitch = Math.max(1, cardWidth + Math.max(0, spacing))
  const palette = colors.length > 0 ? colors : DEFAULT_COLORS
  const results = useMemo(() => resultPoses(palette, gap), [palette, gap])
  const field = useMemo(() => particleField(particles, palette), [particles, palette])
  // enough documents to fill the left half while the track slides two pitches
  const count = Math.ceil(CONVEYOR_REACH / pitch) + 2
  const accent = PALETTE[axisColor]

  useTransformLoop(rootRef, {
    period,
    pitch,
    results,
    particles: field,
    running: !paused && visible,
    still: reduced,
  })

  return (
    <div
      ref={rootRef}
      data-slot="magic-transform"
      role="img"
      aria-label="Documents flowing into a transform step and coming out as structured results"
      className={cn('relative w-full overflow-hidden select-none', className)}
      style={{ height, ...style }}
      {...props}
    >
      <div aria-hidden className="absolute inset-y-0 right-1/2 left-0 overflow-hidden">
        <div data-mt="track" className="absolute inset-0 will-change-transform">
          {Array.from({ length: count }, (_, index) => (
            <DocumentCard
              key={index}
              kind={(index % 2 === 0 ? 'form' : 'image') satisfies DocumentKind}
              width={cardWidth}
              height={cardHeight}
              right={index * pitch}
            />
          ))}
        </div>
        <div
          className="absolute top-1/2 right-0 -translate-y-1/2"
          style={{
            width: BAND_WIDTH,
            height: cardHeight,
            backgroundImage: `linear-gradient(to right, transparent, ${hexAlpha(axisColor, BAND_ALPHA)})`,
          }}
        />
      </div>

      <div
        aria-hidden
        className="absolute top-1/2 left-1/2 w-0.5 -translate-x-1/2 -translate-y-1/2"
        style={{ height: cardHeight, backgroundColor: accent }}
      />

      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          width: centerSize * 2.3,
          height: centerSize * 2.3,
          backgroundImage: `radial-gradient(circle, ${hexAlpha(axisColor, 0.16)}, transparent 70%)`,
        }}
      />
      <div aria-hidden className="pointer-events-none absolute top-1/2 left-1/2">
        <div
          data-mt="flash"
          className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full opacity-0"
          style={{
            width: centerSize * 4,
            height: centerSize * 4,
            backgroundImage: `radial-gradient(circle, ${hexAlpha(axisColor, 0.4)}, ${hexAlpha(axisColor, 0.12)} 40%, transparent 70%)`,
          }}
        />
      </div>

      <div aria-hidden data-mt="burst" className="pointer-events-none absolute top-1/2 left-1/2">
        {field.map((particle, index) => (
          <ParticleDot key={index} particle={particle} />
        ))}
        {results.map((pose, index) => (
          <ResultGroup key={index} pose={pose} />
        ))}
      </div>

      <div
        aria-hidden
        className="absolute top-1/2 left-1/2 grid -translate-x-1/2 -translate-y-1/2 place-items-center bg-card text-foreground ring-1 ring-border"
        style={{ width: centerSize, height: centerSize, borderRadius: centerSize / 4 }}
      >
        <span
          className="grid place-items-center [&_svg]:size-full"
          style={{ width: centerSize * ICON_SCALE, height: centerSize * ICON_SCALE }}
        >
          {icon ?? <Atom strokeWidth={2} />}
        </span>
      </div>
    </div>
  )
}
