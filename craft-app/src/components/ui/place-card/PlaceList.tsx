import { cn } from '@/lib/utils'

import type { PlaceListProps } from './place-card.types'
import { PlaceFacts } from './PlaceFacts'
import { PlaceThumb } from './PlaceThumb'

/** Places in full, one below the other. The name of a place can be pressed. */
export function PlaceList({
  places,
  value,
  onValueChange,
  className,
  ...props
}: PlaceListProps) {
  return (
    <ol {...props} data-slot="place-list" className={cn('divide-y', className)}>
      {places.map((place) => (
        <li key={place.id} className="flex gap-4 py-4 first:pt-0 last:pb-0">
          <PlaceThumb place={place} className="size-24 rounded-2xl" />
          <div className="flex min-w-0 flex-col items-start gap-1">
            <button
              type="button"
              aria-pressed={place.id === value}
              className="rounded-sm text-left font-semibold underline decoration-dotted underline-offset-4 outline-none hover:decoration-solid focus-visible:ring-3 focus-visible:ring-ring"
              onClick={() => onValueChange(place.id)}
            >
              {place.name}
            </button>
            <PlaceFacts place={place} className="max-w-full text-sm text-muted-foreground" />
            {place.description && <p className="text-sm">{place.description}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}
