import { useId } from 'react'

import { token } from './waitlist-card.utils'

type TubeProps = {
  d: string
  viewBox: string
  colors: readonly string[]
}

/** A bent tube: one thick stroke, with a thin pale one along it for the shine. */
export function Tube({ d, viewBox, colors }: TubeProps) {
  const id = useId()
  return (
    <svg viewBox={viewBox} fill="none" strokeLinecap="round" className="w-full overflow-visible">
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        {colors.map((color, index) => (
          <stop
            key={`${color}-${index}`}
            offset={index / (colors.length - 1)}
            stopColor={token(color)}
          />
        ))}
      </linearGradient>
      <path d={d} stroke={`url(#${id})`} strokeWidth={17} />
      <path d={d} stroke="white" strokeWidth={4} opacity={0.4} transform="translate(-3 -3)" />
    </svg>
  )
}

export const Poster = ({ background }: { background: string }) => (
  <div className="aspect-3/4 rounded-sm border-3 border-white" style={{ background }} />
)

/** A folded paper gem, shaded facet by facet. */
export const Gem = () => (
  <svg viewBox="0 0 100 80" className="w-full">
    <path d="M0 34 34 0 48 40Z" className="fill-neutral-700" />
    <path d="M34 0 78 6 48 40Z" className="fill-neutral-600" />
    <path d="M78 6 100 42 48 40Z" className="fill-neutral-800" />
    <path d="M0 34 48 40 30 80Z" className="fill-neutral-900" />
    <path d="M48 40 100 42 72 80 30 80Z" className="fill-neutral-700" />
  </svg>
)

/** A pocket synth: a pale slab with a dial and two rows of keys. */
export const Synth = () => (
  <div className="grid aspect-4/3 grid-cols-5 gap-1.5 rounded-2xl bg-linear-to-b from-neutral-100 to-neutral-300 p-3">
    <span className="col-span-2 row-span-2 aspect-square rounded-full bg-linear-to-br from-white to-neutral-300 shadow-sm" />
    {Array.from({ length: 11 }, (_, key) => (
      <span key={key} className="rounded-sm bg-white shadow-xs first-of-type:bg-transparent" />
    ))}
  </div>
)

export const Coin = ({ color }: { color: string }) => (
  <div
    className="grid aspect-square place-items-center rounded-full shadow-[inset_0_-3px_0_rgb(0_0_0/0.12),inset_0_2px_0_rgb(255_255_255/0.5)]"
    style={{ background: token(color) }}
  >
    <span className="size-3/5 rounded-full shadow-[inset_0_2px_3px_rgb(0_0_0/0.16)]" />
  </div>
)
