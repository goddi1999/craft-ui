import { useRef } from 'react'

import { cn } from '@/lib/utils'

import { WIFI_TRACK } from './motion/track'
import { useWifiTimeline } from './use-wifi-timeline'
import {
  WIFI_BARS,
  WIFI_BATTERY,
  WIFI_DOT_RADIUS,
  WIFI_GLYPH,
  WIFI_LABELS,
  WIFI_STROKE,
  WIFI_VIEW_BOX,
} from './wifi-connect.constants'
import type { WifiConnectProps } from './wifi-connect.types'
import { toFanArc, toFanWedge } from './wifi-connect.utils'

const FAN_ARCS = WIFI_GLYPH.arcs.map((radius) =>
  toFanArc(WIFI_GLYPH.apex, radius, WIFI_GLYPH.spread),
)
const FAN_WEDGE = toFanWedge(WIFI_GLYPH.apex - 3, WIFI_GLYPH.wedge, WIFI_GLYPH.spread)

/**
 * The status icons of a phone that fold into a "connecting" sign: the signal
 * bars shrink to dots, the battery thins to a line that whips around the Wi-Fi
 * fan and closes into a ring, and the dots swing into the gap it leaves.
 * It takes the text colour, and `className` sets the size.
 */
export function WifiConnect({
  connecting,
  speed = 1,
  pulse = true,
  animated = true,
  label,
  onSettled,
  className,
  ...props
}: WifiConnectProps) {
  const svg = useRef<SVGSVGElement>(null)
  useWifiTimeline(svg, { connecting, speed, pulse, animated, onSettled })

  return (
    <svg
      ref={svg}
      data-slot="wifi-connect"
      data-state={connecting ? 'connecting' : 'idle'}
      role="img"
      aria-label={label ?? (connecting ? WIFI_LABELS.connecting : WIFI_LABELS.idle)}
      viewBox={WIFI_VIEW_BOX}
      fill="currentColor"
      className={cn('h-24 w-auto text-foreground', className)}
      {...props}
    >
      {WIFI_BARS.centers.map((center) => (
        <rect key={center} data-part="bar" width={WIFI_BARS.width} rx={WIFI_DOT_RADIUS} />
      ))}

      <g data-part="glyph" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        {FAN_ARCS.map((arc) => (
          <path key={arc} d={arc} fill="none" strokeWidth={WIFI_GLYPH.stroke} />
        ))}
        <path d={FAN_WEDGE} strokeWidth={6} />
      </g>

      <rect
        data-part="battery"
        x={WIFI_BATTERY.left}
        y={WIFI_BATTERY.top}
        height={WIFI_BATTERY.height}
      />
      <rect
        data-part="nub"
        x={WIFI_BATTERY.nub.left}
        y={WIFI_BATTERY.nub.top}
        width={WIFI_BATTERY.nub.width}
        height={WIFI_BATTERY.nub.height}
        rx={WIFI_BATTERY.nub.radius}
      />

      <path
        data-part="line"
        d={WIFI_TRACK.d}
        fill="none"
        stroke="currentColor"
        strokeWidth={WIFI_STROKE}
        strokeLinecap="round"
      />
    </svg>
  )
}
