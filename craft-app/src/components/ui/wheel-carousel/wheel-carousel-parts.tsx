import { ChevronRight } from 'lucide-react'
import { useEffect, useState } from 'react'

import { cn } from '@/lib/utils'

import { EASE, MARKER_GAP, MARKER_SIZE } from './wheel-carousel.constants'

type PhotoCardProps = {
  image?: string
  alt: string
  aspect: string
  radius: number
  /** Width, in % of the carousel. */
  width: number
  /** Seconds the cross-fade takes. */
  crossfade: number
  reduced: boolean
}

/** The photo of the selected item. A new photo blurs in over the old one as it blurs out. */
export function PhotoCard({
  image,
  alt,
  aspect,
  radius,
  width,
  crossfade,
  reduced,
}: PhotoCardProps) {
  const animate = !reduced && crossfade > 0
  // the photo on show and the one fading out; reset during render when `image` changes
  const [photo, setPhoto] = useState<{ current?: string; leaving?: string }>({ current: image })
  if (photo.current !== image) {
    setPhoto({ current: image, leaving: animate ? photo.current : undefined })
  }

  useEffect(() => {
    if (!photo.leaving) return
    const timer = window.setTimeout(
      () => setPhoto((state) => ({ current: state.current })),
      crossfade * 1000,
    )
    return () => window.clearTimeout(timer)
  }, [photo.leaving, crossfade])

  const fading = animate && photo.leaving !== undefined
  const animation = (name: string) => (fading ? `${name} ${crossfade}s ${EASE} both` : undefined)

  return (
    <div
      data-slot="wheel-carousel-photo"
      aria-hidden
      className="flex h-full items-center justify-center py-2 [contain:layout_paint]"
      style={{ flex: `0 0 ${width}%` }}
    >
      <div
        className="relative max-h-full w-full overflow-hidden border border-border bg-muted shadow-lg backface-hidden"
        style={{ borderRadius: radius, aspectRatio: aspect }}
      >
        {photo.leaving && (
          <img
            key={`leaving-${photo.leaving}`}
            src={photo.leaving}
            alt=""
            decoding="async"
            className="absolute inset-0 size-full object-cover will-change-[transform,opacity,filter]"
            style={{ animation: animation('wheel-carousel-photo-exit') }}
          />
        )}
        {photo.current ? (
          <img
            key={photo.current}
            src={photo.current}
            alt={alt}
            decoding="async"
            draggable={false}
            className="absolute inset-0 size-full object-cover will-change-[transform,opacity,filter]"
            style={{ animation: animation('wheel-carousel-photo-enter') }}
          />
        ) : (
          <div className="absolute inset-0 flex items-end p-6 text-sm text-muted-foreground">
            {alt}
          </div>
        )}
      </div>
    </div>
  )
}

type WheelMarkerProps = {
  /** Where the arc's apex sits, in % of the list width. */
  apexInset: number
}

/** The chevron that points at the selected label. */
export function WheelMarker({ apexInset }: WheelMarkerProps) {
  return (
    <div
      data-slot="wheel-carousel-marker"
      aria-hidden
      className={cn('pointer-events-none absolute top-1/2 -translate-y-1/2 text-foreground')}
      style={{
        left: `calc(${apexInset}% - ${MARKER_GAP}px)`,
        width: MARKER_SIZE,
        height: MARKER_SIZE,
        marginLeft: -MARKER_SIZE,
      }}
    >
      <ChevronRight size={MARKER_SIZE} strokeWidth={2.5} />
    </div>
  )
}
