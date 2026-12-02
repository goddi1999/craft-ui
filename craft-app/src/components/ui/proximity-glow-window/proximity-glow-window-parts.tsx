import { animate, motion } from 'motion/react'
import type { RefObject } from 'react'

import { cn } from '@/lib/utils'

import { HOME_SPRING, LIFT_SCALE, WINDOW_RADIUS } from './proximity-glow-window.constants'
import type { GlowIconItem } from './proximity-glow-window.types'
import { nudge, type Offset } from './proximity-glow-window.utils'

type IconProps = {
  item: GlowIconItem
  offset: Offset
  stageRef: RefObject<HTMLDivElement | null>
  snapBack: boolean
  reduced: boolean
}

/** A draggable app tile. Its light is drawn by the window; it springs home when let go. */
export function GlowIcon({ item, offset, stageRef, snapBack, reduced }: IconProps) {
  const goHome = () => {
    if (!snapBack) return
    if (reduced) {
      offset.x.set(0)
      offset.y.set(0)
      return
    }
    animate(offset.x, 0, HOME_SPRING)
    animate(offset.y, 0, HOME_SPRING)
  }

  return (
    <div
      className="absolute z-10 -translate-x-1/2 -translate-y-1/2 has-[:active]:z-20 has-[:focus-visible]:z-20"
      style={{ left: `${item.x * 100}%`, top: `${item.y * 100}%` }}
    >
      <motion.button
        type="button"
        aria-label={`${item.label}. Drag it, or use the arrow keys, to move it near the window.`}
        drag
        dragConstraints={stageRef}
        dragElastic={0.08}
        dragMomentum={false}
        onDragEnd={goHome}
        onKeyDown={(event) => {
          if (event.key === 'Escape') goHome()
          else nudge(event, offset)
        }}
        onBlur={goHome}
        whileDrag={{ scale: LIFT_SCALE }}
        whileTap={{ scale: 0.97 }}
        style={{ x: offset.x, y: offset.y }}
        className={cn(
          'grid size-[clamp(2.75rem,9cqw,3.5rem)] cursor-grab touch-none place-items-center rounded-[24%] bg-[#1c1c1e] shadow-[inset_0_1px_0_rgb(255_255_255/.08),0_8px_20px_-6px_rgb(0_0_0/.7)] outline-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-white/60',
          item.tileClassName,
        )}
      >
        {item.icon}
      </motion.button>
    </div>
  )
}

type GlowLayerProps = {
  baseId: string
  count: number
  width: number
  height: number
}

/**
 * Per light: a faint radial fill inside the window, a blurred bloom along the border and a crisp
 * 1.5 px line. Gradient centres, radii and stop opacities are written each frame by the owner.
 */
export function WindowGlow({ baseId, count, width, height }: GlowLayerProps) {
  const lights = Array.from({ length: count }, (_, index) => index)
  const box = { x: 0.75, y: 0.75, width: Math.max(0, width - 1.5), height: Math.max(0, height - 1.5), rx: WINDOW_RADIUS - 0.75 }

  return (
    <svg
      aria-hidden
      width={width}
      height={height}
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      <defs>
        {lights.map((index) => (
          <g key={index}>
            <radialGradient id={`${baseId}-line-${index}`} gradientUnits="userSpaceOnUse" r="0">
              <stop offset="0" stopOpacity="0" />
              <stop offset="0" stopOpacity="0" />
              <stop offset="1" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={`${baseId}-fill-${index}`} gradientUnits="userSpaceOnUse" r="0">
              <stop offset="0" stopOpacity="0" />
              <stop offset="1" stopOpacity="0" />
            </radialGradient>
          </g>
        ))}
      </defs>
      {lights.map((index) => (
        <g key={index}>
          <rect {...box} fill={`url(#${baseId}-fill-${index})`} />
          <rect {...box} fill="none" stroke={`url(#${baseId}-line-${index})`} strokeWidth="6" className="blur-[4px]" />
          <rect {...box} fill="none" stroke={`url(#${baseId}-line-${index})`} strokeWidth="2" />
        </g>
      ))}
    </svg>
  )
}

export function TrafficLights() {
  return (
    <div aria-hidden className="flex gap-1.5 px-3 pt-3">
      <span className="size-2.5 rounded-full bg-[#ff5f57]" />
      <span className="size-2.5 rounded-full bg-[#febc2e]" />
      <span className="size-2.5 rounded-full bg-[#28c840]" />
    </div>
  )
}
