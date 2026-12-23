import { cn } from '@/lib/utils'

import { CARD_SHADOW, SIZES, STICKY_RADIUS, STICKY_TONES } from './spatial-notes.constants'
import type { SpatialStickyCardProps } from './spatial-notes.types'

/** A square of coloured paper with a few words in monospace. */
export function SpatialStickyCard({
  text,
  tone = 'lime',
  width = SIZES.sticky.width,
  height = SIZES.sticky.height,
  elevated = true,
  className,
  style,
  ...props
}: SpatialStickyCardProps) {
  const { background, ink } = STICKY_TONES[tone]

  return (
    <div
      data-slot="spatial-sticky-card"
      {...props}
      className={cn(
        'flex shrink-0 items-center justify-center p-3 text-center font-mono text-[11px] leading-snug',
        elevated && CARD_SHADOW,
        className,
      )}
      style={{ width, height, borderRadius: STICKY_RADIUS, background, color: ink, ...style }}
    >
      {text}
    </div>
  )
}
