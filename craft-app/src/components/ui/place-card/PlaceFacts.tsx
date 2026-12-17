import { Star } from 'lucide-react'

import { cn } from '@/lib/utils'

import type { Place } from './place-card.types'

/** "4.5 · Market" with a star. */
export function PlaceFacts({ place, className }: { place: Place; className?: string }) {
  return (
    <span className={cn('flex items-center gap-1 truncate text-xs', className)}>
      {place.rating !== undefined && (
        <>
          <Star aria-hidden className="size-3 shrink-0 fill-current" />
          <span className="sr-only">Rated </span>
          {place.rating.toFixed(1)}
          <span aria-hidden>·</span>
        </>
      )}
      <span className="truncate">{place.kind}</span>
    </span>
  )
}
