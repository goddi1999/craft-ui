import type { StayRoom } from './stay.types'

const PINS = [
  { left: '19%', top: 26 },
  { left: '30%', top: 12 },
  { left: '43%', top: 30 },
  { left: '58%', top: 16 },
  { left: '76%', top: 28 },
]

/** The strip of the city map that shows between the booking bar and the rooms. Drawn, not a real map. */
export function StayMap({ rooms }: { rooms: StayRoom[] }) {
  return (
    <div
      aria-hidden
      className="relative h-[68px] shrink-0 overflow-hidden bg-neutral-100 @max-lg:h-[54px]"
    >
      <svg viewBox="0 0 900 68" preserveAspectRatio="xMidYMid slice" className="absolute size-full">
        <g className="fill-emerald-200/80">
          <path d="M0 0h118l-22 40-46 28H0z" />
          <path d="M700 14l70-8 26 30-40 26-62-10z" />
          <path d="M404 44l52-8 14 32h-74z" />
        </g>
        <path
          d="M480-8c40 26 84 14 120 34s80 32 126 50"
          className="fill-none stroke-sky-200"
          strokeWidth="9"
        />
        <g className="fill-none stroke-white" strokeWidth="5">
          <path d="M-10 52 220 20l190 26L640 6l280 40M130-10l60 90M330-10l-36 90M520-10l44 90M690-10l-30 90M820-10l36 90" />
        </g>
        <g className="fill-none stroke-amber-200" strokeWidth="3">
          <path d="M-10 12 260 58l250-44 400 50" />
        </g>
      </svg>
      {rooms.slice(0, PINS.length).map((room, index) => (
        <span
          key={room.id}
          style={PINS[index]}
          className="absolute flex -translate-x-1/2 flex-col items-center"
        >
          <span className="-mb-px h-0 w-0 border-x-5 border-t-7 border-x-transparent border-t-neutral-700" />
          <span className="rounded-xs bg-white px-1.5 text-xs/4 font-semibold shadow-sm">
            {room.name}
          </span>
        </span>
      ))}
    </div>
  )
}
