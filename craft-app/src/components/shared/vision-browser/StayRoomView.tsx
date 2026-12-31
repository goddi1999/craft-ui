import { ChevronLeft, ChevronRight, X } from 'lucide-react'

import { useVisionBrowser } from '@/components/ui/vision-browser'

import { STAY_ROOMS } from './stay.data'
import type { StayRoom } from './stay.types'

const CONTROL =
  'grid size-11 place-items-center rounded-full text-white transition-[background-color,scale] duration-150 hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-white active:scale-95'

/** One room fills the window, like a video in a player. */
export function StayRoomView({ room }: { room: StayRoom }) {
  const browser = useVisionBrowser()
  const rooms = STAY_ROOMS
  const at = rooms.indexOf(room)
  const beside = (by: number) => rooms[(at + by + rooms.length) % rooms.length].id

  return (
    <div className="relative h-full bg-neutral-900 text-white">
      <img
        src={room.image}
        alt={`Room at ${room.name}`}
        draggable={false}
        className="absolute size-full object-cover"
      />
      <div className="absolute inset-0 bg-linear-to-b from-black/60 via-transparent via-45% to-black/65" />
      <div className="absolute inset-x-7 top-6 flex items-start justify-between @max-lg:inset-x-5">
        <div>
          <h3 className="text-3xl/9 font-semibold tracking-tight">{room.name}</h3>
          <p className="text-base text-white/85">
            {room.district}, {room.street}
          </p>
        </div>
        <button
          type="button"
          aria-label="Back to all rooms"
          onClick={() => browser.open('stays')}
          className={CONTROL}
        >
          <X className="size-6" />
        </button>
      </div>
      <div className="absolute inset-x-7 bottom-6 @max-lg:inset-x-5">
        <div className="flex items-center justify-between">
          <p className="w-32 text-sm">from € {room.price}</p>
          <div className="flex gap-3">
            <button
              type="button"
              aria-label="Previous room"
              onClick={() => browser.open(beside(-1))}
              className={CONTROL}
            >
              <ChevronLeft className="size-6" />
            </button>
            <button
              type="button"
              aria-label="Next room"
              onClick={() => browser.open(beside(1))}
              className={CONTROL}
            >
              <ChevronRight className="size-6" />
            </button>
          </div>
          <p className="w-32 text-right text-sm tabular-nums">
            {at + 1} / {rooms.length}
          </p>
        </div>
        <div className="mt-3 h-0.5 bg-white/30">
          <div
            className="h-full origin-left bg-white transition-transform duration-300 ease-out"
            style={{ transform: `scaleX(${(at + 1) / rooms.length})` }}
          />
        </div>
      </div>
    </div>
  )
}
