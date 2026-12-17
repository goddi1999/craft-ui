import { cn } from '@/lib/utils'

import type { Place } from './place-card.types'

/** The photo of a place, or its icon. */
export function PlaceThumb({ place, className }: { place: Place; className?: string }) {
  const shape = cn('size-14 shrink-0 rounded-xl', className)
  if (place.image) {
    return (
      <img src={place.image} alt="" draggable={false} className={cn(shape, 'object-cover')} />
    )
  }
  return (
    <span
      className={cn(shape, 'grid place-items-center bg-black/5 text-current/60 dark:bg-white/10')}
    >
      <place.icon className="size-5" />
    </span>
  )
}
