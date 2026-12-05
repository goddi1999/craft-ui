// Adapted from BoardUI (https://github.com/BoardUI/boardui) · MIT License
import { useEffect, useId, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import './composer-loader.css'
import {
  BLOOM_BLUR,
  DEFAULT_COLORS,
  FADE_MS,
  GLOW_BLUR,
  INITIAL_BOX,
  TAPER_STEPS,
} from './composer-loader.constants'
import type { ComposerLoaderProps } from './composer-loader.types'
import { blurKey, mixHex, roundedRectPerimeter } from './composer-loader.utils'

/**
 * A loading state that wraps a chat composer while an agent works: an
 * iridescent light band orbiting the pill's rim with a soft bloom bleeding
 * inward.
 *
 * The band is a dash on an SVG stroke of the pill shape (pathLength 100, so
 * it travels at constant speed and bends around the end caps), drawn at
 * three scales — crisp line, tight glow, wide bloom — with the sharp line
 * leading and each soft layer's head pulled back behind the tip.
 *
 * The loader paints the pill surface itself and layers the light above it,
 * so the wrapped composer must be transparent.
 */
export function ComposerLoader({
  children,
  active = true,
  colors = DEFAULT_COLORS,
  speed = 4.5,
  intensity = 0.7,
  bloom = 16,
  bloomStrength = 0.3,
  arc = 120,
  reverse = false,
  radius,
  line = 2.5,
  bloomOnly = false,
  surface = true,
  taper = 0,
  blend,
  offset = 0,
  className,
  ...props
}: ComposerLoaderProps) {
  const gradientId = `composer-loader-${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const clipRef = useRef<HTMLSpanElement>(null)
  const [box, setBox] = useState(INITIAL_BOX)

  useEffect(() => {
    const element = clipRef.current
    if (!element) return
    const observer = new ResizeObserver(() =>
      setBox({ w: Math.max(1, element.clientWidth), h: Math.max(1, element.clientHeight) }),
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const [c0, c1, c2, c3] = colors
  const mid = mixHex(c1, c2)

  const band = (arc / 360) * 100
  const rx = radius ?? box.h / 2
  const cornerRadius = radius ?? 9999
  const direction = reverse ? 'reverse' : 'normal'

  // Path units per px, for pulling each soft layer's head behind the tip.
  const perimeter = roundedRectPerimeter(box, rx)
  const pxUnits = (px: number) => (px * 100) / perimeter
  // A layer's delay is its phase: the larger the phase, the further back
  // along the lap the band sits. Moving a band forward means subtracting.
  const dashPhase = (length: number, backPx: number) =>
    (reverse ? pxUnits(backPx) : length - band + pxUnits(backPx)) - offset * 100

  // Tapering stacks each layer as shorter, centred copies; the crisp line
  // gets a little blur so the steps melt into a gradient.
  const crispBlur = taper > 0 ? Math.max(0.5, line * 0.8) : 0.5
  const copies = taper > 0 ? TAPER_STEPS : 1

  const renderStroke = (
    width: number,
    blur: number,
    opacity: number,
    dashLength: number,
    backPx: number,
  ) =>
    Array.from({ length: copies }, (_, index) => {
      const length = dashLength * (1 - (taper * index) / copies)
      const phase = dashPhase(dashLength, backPx) - (dashLength - length) / 2
      return (
        <rect
          key={index}
          x={0}
          y={0}
          width={box.w}
          height={box.h}
          rx={rx}
          pathLength={100}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={width}
          strokeLinecap="round"
          strokeDasharray={`${length} ${100 - length}`}
          className="composer-loader-stroke"
          // SVG-native blur, not a CSS filter: WebKit ignores CSS filters on
          // individual SVG elements.
          filter={`url(#${gradientId}-${blurKey(blur)})`}
          style={{
            opacity: opacity / copies,
            animation: `composer-loader-dash ${speed}s linear ${(phase * speed) / 100}s infinite ${direction}`,
          }}
        />
      )
    })

  return (
    <div data-slot="composer-loader" className={cn('relative', className)} {...props}>
      {surface && (
        <span
          aria-hidden
          className="absolute inset-0 bg-card shadow-xs ring-1 ring-foreground/6"
          style={{ borderRadius: cornerRadius }}
        />
      )}

      <span
        ref={clipRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          borderRadius: cornerRadius,
          opacity: active ? 1 : 0,
          transition: `opacity ${FADE_MS}ms ease`,
          mixBlendMode: blend,
        }}
      >
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${box.w} ${box.h}`}
          preserveAspectRatio="none"
          style={{ opacity: intensity }}
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={c0} />
              <stop offset="30%" stopColor={c1} />
              <stop offset="50%" stopColor={mid} />
              <stop offset="70%" stopColor={c2} />
              <stop offset="100%" stopColor={c3} />
            </linearGradient>
            {[...new Set([BLOOM_BLUR, GLOW_BLUR, crispBlur])].map((blur) => (
              // Widened well past the stroke so the blur never clips at the
              // filter bounds.
              <filter
                key={blur}
                id={`${gradientId}-${blurKey(blur)}`}
                x="-50%"
                y="-50%"
                width="200%"
                height="200%"
              >
                <feGaussianBlur stdDeviation={blur} />
              </filter>
            ))}
          </defs>
          {/* wide bloom bleeding inward (outer half clipped by the pill) */}
          {bloom > 0 && renderStroke(bloom * 2, BLOOM_BLUR, bloomStrength, band * 0.9, bloom + 16)}
          {/* tight glow */}
          {!bloomOnly && renderStroke(line * 3.2, GLOW_BLUR, 0.8, band * 0.95, 10)}
          {/* crisp refraction line, tip leading */}
          {!bloomOnly && renderStroke(line, crispBlur, 1, band, 0)}
        </svg>
      </span>

      <div className="relative">{children}</div>
    </div>
  )
}
