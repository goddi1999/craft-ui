import { cn } from '@/lib/utils'

import type { PlaceCardProps } from './place-card.types'
import { PlaceFacts } from './PlaceFacts'
import { PlaceThumb } from './PlaceThumb'

/** A place in short, to press: its photo, its name and what it is. */
export function PlaceCard({ place, note, selected = false, className, ...props }: PlaceCardProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      {...props}
      data-slot="place-card"
      className={cn(
        'flex min-w-0 gap-3 rounded-2xl border bg-card p-2.5 text-left text-card-foreground outline-none',
        'transition-[scale,background-color,border-color] duration-150 ease-out hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring active:scale-98 aria-pressed:border-foreground/40 aria-pressed:bg-muted motion-reduce:transition-none',
        className,
      )}
    >
      <PlaceThumb place={place} />
      <span className="flex min-w-0 flex-col justify-center gap-0.5">
        {note && <span className="truncate text-xs text-muted-foreground">{note}</span>}
        <span className="truncate text-sm font-medium">{place.name}</span>
        <PlaceFacts place={place} className="text-muted-foreground" />
      </span>
    </button>
  )
}
