import { useState } from 'react'

import { cn } from '@/lib/utils'

import { PHOTO_CROPS } from './stay.data'
import type { StayRoom } from './stay.types'

type StayCardProps = {
  room: StayRoom
  onOpen: () => void
}

export function StayCard({ room, onOpen }: StayCardProps) {
  const [crop, setCrop] = useState(0)
  const { scale, origin } = PHOTO_CROPS[crop]

  return (
    <article data-room={room.id} className="flex flex-col">
      <div className="relative aspect-3/2 overflow-hidden rounded-2xl bg-muted">
        <img
          src={room.image}
          alt={`Room at ${room.name}, ${PHOTO_CROPS[crop].label}`}
          draggable={false}
          className="size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none"
          style={{ transform: `scale(${scale})`, transformOrigin: origin }}
        />
        <div className="absolute inset-x-0 bottom-0 flex justify-center">
          {PHOTO_CROPS.map(({ label }, index) => (
            <button
              key={label}
              type="button"
              aria-label={`${room.name}: ${label}`}
              aria-pressed={index === crop}
              onClick={() => setCrop(index)}
              className="grid h-7 w-6 place-items-center focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
            >
              <span
                className={cn(
                  'size-1.5 rounded-full bg-white shadow-[0_0_2px_rgb(0_0_0/0.5)] transition-opacity',
                  index !== crop && 'opacity-55',
                )}
              />
            </button>
          ))}
        </div>
      </div>
      <h3 className="mt-4 text-xl/6 font-bold tracking-tight uppercase">{room.name}</h3>
      <p className="mt-1 truncate text-xs text-neutral-600">
        in <span className="font-semibold text-neutral-800">{room.district}</span>{' '}
        <span className="underline underline-offset-2">{room.street}</span>
      </p>
      <p className="mt-3 text-sm/5 text-pretty text-neutral-600">{room.about}</p>
      <p className="mt-auto pt-3 text-sm text-neutral-600">
        {room.types} Room {room.types === 1 ? 'Type' : 'Types'}{' '}
        <span className="font-semibold text-neutral-900">from € {room.price}</span>
      </p>
      <button
        type="button"
        onClick={onOpen}
        className="mt-3 h-11 shrink-0 rounded-full bg-neutral-900 text-sm font-semibold text-white transition-[background-color,scale] duration-150 hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 active:scale-[0.98]"
      >
        Explore and Book
      </button>
    </article>
  )
}
