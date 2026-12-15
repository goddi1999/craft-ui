import { useId, type ComponentProps, type CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import { GLASS_ICONS, type GlassIconDrawing, type GlassIconName } from './glass-icon.shapes'
import './glass-icon.css'

export type GlassIconProps = Omit<ComponentProps<'svg'>, 'children' | 'name' | 'color'> & {
  name: GlassIconName
  /** Any CSS colour, for the solid shape. @default '#ffb157' */
  color?: string
  /** How soft the colour shows through the glass, in units of the 48-wide box. @default 2 */
  blur?: number
  /** Holds the hover position. @default false */
  active?: boolean
  /** Read out by screen readers. Without it the icon is decoration. */
  label?: string
}

/**
 * A two-tone icon: a solid shape behind a pane of frosted glass. The glass is real, not a drawn
 * gradient, so the colour under it moves along when the shape moves. Size it with a class.
 */
export function GlassIcon({
  name,
  color = '#ffb157',
  blur = 2,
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
        <mask id={`${id}pane`} maskUnits="userSpaceOnUse" x="-8" y="-8" width="64" height="64">
          <g fill="#fff" stroke="#fff">
            {front}
          </g>
        </mask>
        <mask id={`${id}rest`} maskUnits="userSpaceOnUse" x="-8" y="-8" width="64" height="64">
          <rect x="-8" y="-8" width="64" height="64" fill="#fff" />
          {/* a little smaller than the glass, or a hairline of background would show around it */}
          <g fill="#000" stroke="#000" filter={`url(#${id}shrink)`}>
            {front}
          </g>
        </mask>
        <filter id={`${id}shrink`}>
          <feMorphology operator="erode" radius="0.4" />
        </filter>
        <filter
          id={`${id}blur`}
          filterUnits="userSpaceOnUse"
          x="-8"
          y="-8"
          width="64"
          height="64"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation={blur} />
        </filter>
      </defs>
      <g mask={`url(#${id}rest)`}>{solid(color)}</g>
      <g mask={`url(#${id}pane)`}>
        <rect x="-8" y="-8" width="64" height="64" style={{ fill: 'var(--glass-icon-pane)' }} />
        <g filter={`url(#${id}blur)`}>{solid(`color-mix(in srgb, ${color} 52%, white)`)}</g>
      </g>
      {detail && (
        <g fill={color} stroke={color}>
          {detail}
        </g>
      )}
    </svg>
  )
}
