import type { ComponentProps, CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import { regionMetrics, type RegionBox } from './image-pin.geometry'
import type { ImagePinShape } from './image-pin.types'

/** Below this side the number shrinks with the region. */
const FULL_NUMBER = 48

export type ImagePinRegionShapeProps = Omit<ComponentProps<'span'>, 'children'> & {
  /** Screen pixels. */
  box: Pick<RegionBox, 'width' | 'height'>
  shape: ImagePinShape
  label: string
  selected?: boolean
}

/**
 * A target: a soft grey band with its number in the middle. A light hairline on both sides of the
 * band keeps it visible on dark and on bright photos. It fills its parent.
 */
export function ImagePinRegionShape({
  box,
  shape,
  label,
  selected = false,
  className,
  style,
  ...props
}: ImagePinRegionShapeProps) {
  const { band, radius } = regionMetrics(box, shape, selected)
  const scale = Math.min(1, Math.min(box.width, box.height) / FULL_NUMBER)
  const look: CSSProperties = { borderWidth: band, borderRadius: radius, ...style }

  return (
    <span
      data-slot="image-pin-region"
      data-selected={selected || undefined}
      className={cn(
        'pointer-events-none absolute inset-0 border-solid bg-clip-padding',
        'border-neutral-500/75 bg-white/5 data-selected:border-neutral-600/85 data-selected:bg-white/10',
        'shadow-[0_0_0_1px_rgb(255_255_255/0.6),inset_0_0_0_1px_rgb(255_255_255/0.45),0_8px_24px_rgb(0_0_0/0.24)]',
        'transition-colors duration-150',
        className,
      )}
      style={look}
      {...props}
    >
      <span
        className="absolute top-1/2 left-1/2 grid h-7 min-w-7 -translate-1/2 shrink-0 place-items-center rounded-full bg-white/90 px-2 text-sm font-semibold whitespace-nowrap text-neutral-900 tabular-nums shadow-sm"
        style={scale < 1 ? { transform: `scale(${scale})` } : undefined}
      >
        {label}
      </span>
    </span>
  )
}
