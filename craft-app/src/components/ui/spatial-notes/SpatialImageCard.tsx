import { cn } from '@/lib/utils'

import {
  CARD_RADIUS,
  CARD_SHADOW,
  IMAGE_FRAME,
  IMAGE_INSET_RADIUS,
  SIZES,
} from './spatial-notes.constants'
import type { SpatialImageCardProps } from './spatial-notes.types'

/** A photo in a white frame, with an optional one-line caption. */
export function SpatialImageCard({
  src,
  alt,
  caption,
  width = SIZES.photo.width,
  height = SIZES.photo.height,
  fit = 'cover',
  frame = true,
  radius = CARD_RADIUS,
  elevated = true,
  className,
  style,
  ...props
}: SpatialImageCardProps) {
  // unframed, the picture reaches the corners; a caption squares off its lower edge
  const inset = Math.max(radius - IMAGE_INSET_RADIUS, 0)
  const imageRadius = frame ? inset : caption ? `${radius}px ${radius}px 0 0` : radius

  return (
    <figure
      data-slot="spatial-image-card"
      {...props}
      className={cn('m-0 flex shrink-0 flex-col bg-white', elevated && CARD_SHADOW, className)}
      style={{ width, height, borderRadius: radius, padding: frame ? IMAGE_FRAME : 0, ...style }}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        className={cn('min-h-0 w-full flex-1', fit === 'cover' ? 'object-cover' : 'object-contain')}
        style={{ borderRadius: imageRadius }}
      />
      {caption ? (
        <figcaption
          className={cn(
            'truncate pt-1 text-[11px] leading-tight text-black/60',
            frame ? 'px-1' : 'px-2 pb-1.5',
          )}
        >
          {caption}
        </figcaption>
      ) : null}
    </figure>
  )
}
