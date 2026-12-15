import { CirclePlus } from 'lucide-react'
import { useMotionValue, useReducedMotion, useSpring } from 'motion/react'
import { useEffect, useRef, useState, type PointerEvent } from 'react'

import { cn } from '@/lib/utils'

import { DEFAULT_PIECES } from './waitlist-card.pieces'
import { WaitlistForm } from './waitlist-card-form'
import { CollagePiece } from './waitlist-card-parts'
import { BURST_MS, DRIFT, DRIFT_SPRING } from './waitlist-card.constants'
import type { WaitlistCardProps, WaitlistEntry } from './waitlist-card.types'

/**
 * A sign-up card with a collage tucked behind it. The pieces spring out as it appears, drift
 * against the pointer at their own depths, and jump outward once someone joins.
 */
export function WaitlistCard({
  eyebrow,
  title,
  description,
  benefits,
  faces,
  joined,
  pieces = DEFAULT_PIECES,
  drift = DRIFT,
  onJoin,
  className,
  onPointerMove,
  onPointerLeave,
  ...props
}: WaitlistCardProps) {
  const reduced = useReducedMotion() === true
  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const smoothX = useSpring(pointerX, DRIFT_SPRING)
  const smoothY = useSpring(pointerY, DRIFT_SPRING)

  const [burst, setBurst] = useState(false)
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    onPointerMove?.(event)
    if (reduced || event.pointerType !== 'mouse') return
    const box = event.currentTarget.getBoundingClientRect()
    pointerX.set(((event.clientX - box.left) / box.width) * 2 - 1)
    pointerY.set(((event.clientY - box.top) / box.height) * 2 - 1)
  }

  const handlePointerLeave = (event: PointerEvent<HTMLElement>) => {
    onPointerLeave?.(event)
    pointerX.set(0)
    pointerY.set(0)
  }

  const handleJoin = async (entry: WaitlistEntry) => {
    await onJoin?.(entry)
    setBurst(true)
    timer.current = window.setTimeout(() => setBurst(false), BURST_MS)
  }

  return (
    <section
      {...props}
      data-slot="waitlist-card"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={cn(
        'flex w-full justify-center overflow-hidden px-6 py-20 text-foreground',
        className,
      )}
    >
      <div className="relative isolate w-90 max-w-full">
        <div aria-hidden className="absolute inset-0 -z-10">
          {pieces.map((piece, index) => (
            <CollagePiece
              key={piece.id}
              piece={piece}
              index={index}
              burst={burst}
              reduced={reduced}
              pointerX={smoothX}
              pointerY={smoothY}
              drift={drift}
            />
          ))}
        </div>

        <div className="space-y-5 rounded-3xl bg-card p-8 shadow-2xl shadow-foreground/15 sm:p-10">
          <p className="text-sm font-semibold">{eyebrow}</p>
          <div className="space-y-2">
            <h2 className="text-2xl leading-[1.12] font-semibold tracking-tight">{title}</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
          </div>
          <ul className="space-y-1.5 text-sm">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-center gap-2.5">
                <CirclePlus aria-hidden className="size-4 shrink-0 text-muted-foreground" />
                {benefit}
              </li>
            ))}
          </ul>
          <WaitlistForm onJoin={handleJoin} />
          <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
            <span aria-hidden className="flex -space-x-2">
              {faces.map((face) => (
                <img
                  key={face}
                  src={face}
                  alt=""
                  className="size-6 rounded-full border-2 border-card bg-muted object-cover"
                />
              ))}
            </span>
            {joined}
          </div>
        </div>
      </div>
    </section>
  )
}
