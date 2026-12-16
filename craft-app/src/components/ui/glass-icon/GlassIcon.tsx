import { useId, type ComponentProps, type CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import { GLASS_ICONS, type GlassIconDrawing, type GlassIconName } from './glass-icon.shapes'
import './glass-icon.css'

export type GlassIconProps = Omit<
  ComponentProps<'svg'>,
  'children' | 'name' | 'color' | 'x' | 'y'
> & {
  name: GlassIconName
  /** Any CSS colour, for the solid shape. @default '#ffb157' */
  color?: string
  /** Moves the glow to the right. Like `y` and `blur`, in units of the 48-wide box. @default 0 */
  x?: number
  /** Moves the glow down. @default 1 */
  y?: number
  /** How frosted the glass is: how far the colour behind it spreads. @default 3 */
  blur?: number
  /** How strongly the colour lights up the glass and the space around it, 0 to 1. @default 0.6 */
  glow?: number
  /** Holds the hover position. @default false */
  active?: boolean
  /** Read out by screen readers. Without it the icon is decoration. */
  label?: string
}

/** The box the blurs are drawn in. Wider than the icon, or a glow would end in a straight line. */
const ROOM = { x: -24, y: -24, width: 96, height: 96 } as const
/** The glow reaches further than the frosted shape. */
const GLOW_SPREAD = 1.8
/** How much of the glow there is outside the glass, where it is only a shimmer. */
const HALO = 0.55

/**
 * A two-tone icon: a solid shape behind a pane of frosted glass. The glass is real, not a drawn
 * gradient, so the colour under it moves along when the shape moves. Size it with a class.
 */
export function GlassIcon({
  name,
  color = '#ffb157',
  x = 0,
  y = 1,
  blur = 3,
  glow = 0.6,
  active = false,
  label,
  className,
  style,
  ...props
}: GlassIconProps) {
  const id = useId()
  const { back, front, detail, motion }: GlassIconDrawing = GLASS_ICONS[name]
  const solid = (fill: string) => (
    <g className="glass-icon-back" fill={fill} stroke={fill}>
      {back}
    </g>
  )
  const light = (opacity: number) => (
    <g transform={`translate(${x} ${y})`} opacity={opacity} filter={`url(#${id}glow)`}>
      {solid(color)}
    </g>
  )

  return (
    <svg
      data-slot="glass-icon"
      data-active={active}
      viewBox="0 0 48 48"
      strokeWidth={0}
      strokeLinejoin="round"
      className={cn('glass-icon size-12 shrink-0 overflow-visible', className)}
      style={{ '--glass-icon-motion': motion, ...style } as CSSProperties}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
      {...props}
    >
      <defs>
        <mask id={`${id}pane`} maskUnits="userSpaceOnUse" {...ROOM}>
          <g fill="#fff" stroke="#fff">
            {front}
          </g>
        </mask>
        <mask id={`${id}rest`} maskUnits="userSpaceOnUse" {...ROOM}>
          <rect {...ROOM} fill="#fff" />
          {/* a little smaller than the glass, or a hairline of background would show around it */}
          <g fill="#000" stroke="#000" filter={`url(#${id}shrink)`}>
            {front}
          </g>
        </mask>
        <filter id={`${id}shrink`}>
          <feMorphology operator="erode" radius="0.4" />
        </filter>
        {[
          { name: 'blur', deviation: blur },
          { name: 'glow', deviation: blur * GLOW_SPREAD },
        ].map(({ name, deviation }) => (
          <filter
            key={name}
            id={`${id}${name}`}
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
            {...ROOM}
          >
            <feGaussianBlur stdDeviation={deviation} />
          </filter>
        ))}
      </defs>
      {light(glow * HALO)}
      <g mask={`url(#${id}rest)`}>{solid(color)}</g>
      <g mask={`url(#${id}pane)`}>
        <rect {...ROOM} style={{ fill: 'var(--glass-icon-pane)' }} />
        {light(glow)}
        <g filter={`url(#${id}blur)`}>{solid(`color-mix(in srgb, ${color} 60%, white)`)}</g>
      </g>
      {detail && (
        <g fill={color} stroke={color}>
          {detail}
        </g>
      )}
    </svg>
  )
}
