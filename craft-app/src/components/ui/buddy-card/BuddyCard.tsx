import { ArrowRight, ChevronLeft } from 'lucide-react'
import { type CSSProperties, useEffect, useId, useRef, useState } from 'react'

import { MushroomBuddy } from '@/components/ui/mushroom-buddy'
import { cn } from '@/lib/utils'

import { AccentPicker } from './AccentPicker'
import { CARD_ACCENTS } from './buddy-card.constants'
import type { BuddyCardProps, CardAccent } from './buddy-card.types'

const ALL_ACCENTS = Object.keys(CARD_ACCENTS) as CardAccent[]
/** How long the buddy celebrates a new hat, in milliseconds. */
const CHEER = 1300

/**
 * A tall card with the buddy standing half in front of its coloured part. A new accent dyes the
 * card, his woollen hat and his bill, and he jumps for joy.
 */
export function BuddyCard({
  accent,
  defaultAccent = 'red',
  onAccentChange,
  accents = ALL_ACCENTS,
  heading,
  title,
  subtitle,
  details,
  detailsLabel = 'know more',
  onBack,
  expression = 'happy',
  skin = 'ink',
  eyeColor = 'auto',
  className,
  style,
  ...props
}: BuddyCardProps) {
  const [ownAccent, setOwnAccent] = useState(defaultAccent)
  const [cheering, setCheering] = useState(false)
  const [open, setOpen] = useState(false)
  const timer = useRef<number>(undefined)
  const detailsId = useId()
  const current = accent ?? ownAccent
  const { surface, text } = CARD_ACCENTS[current]

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const handleAccent = (next: CardAccent) => {
    setOwnAccent(next)
    onAccentChange?.(next)
    setCheering(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCheering(false), CHEER)
  }

  return (
    <article
      data-slot="buddy-card"
      className={cn(
        'relative isolate flex h-[40rem] w-full max-w-80 flex-col justify-end overflow-hidden rounded-[2rem] bg-white text-neutral-900 shadow-2xl',
        className,
      )}
      style={{ '--card-surface': surface, '--card-text': text, ...style } as CSSProperties}
      {...props}
    >
      <header className="absolute inset-x-0 top-0 z-20 grid h-16 grid-cols-[2.75rem_1fr_2.75rem] items-center px-3">
        {onBack && (
          <button
            type="button"
            aria-label="Back"
            onClick={onBack}
            className="col-start-1 grid size-11 place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
          >
            <ChevronLeft className="size-5" />
          </button>
        )}
        <p className="col-start-2 truncate text-center text-lg tracking-wide">{heading}</p>
      </header>

      <MushroomBuddy
        expression={cheering ? 'excited' : open ? 'wink' : expression}
        color={current}
        skin={skin}
        eyeColor={eyeColor}
        view="angle"
        className={cn(
          'absolute inset-x-0 top-11 z-10 aspect-auto h-[22.5rem] origin-top bg-transparent dark:bg-transparent',
          'transition-transform duration-300 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none',
          open && 'scale-[0.72]',
        )}
      />

      {/* two pale sheets look out from behind the coloured one */}
      <div className="relative flex min-h-[66%] flex-col justify-end rounded-[inherit] bg-(--card-surface) px-8 pt-8 pb-6 text-(--card-text) transition-colors duration-300 before:absolute before:inset-x-5 before:-top-4 before:-z-10 before:h-16 before:rounded-[1.5rem] before:bg-neutral-200/80 after:absolute after:inset-x-10 after:-top-8 after:-z-20 after:h-16 after:rounded-[1.5rem] after:bg-neutral-100 motion-reduce:transition-none">
        <h3 className="text-5xl leading-[0.95] font-semibold tracking-tight text-balance">
          {title}
        </h3>
        {subtitle && <p className="mt-3 font-medium">{subtitle}</p>}
        {details && (
          <>
            <div
              id={detailsId}
              inert={!open}
              className={cn(
                'grid grid-rows-[0fr] opacity-0 transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
                open && 'grid-rows-[1fr] opacity-100',
              )}
            >
              <div className="overflow-hidden text-sm leading-relaxed">
                <div className="pt-3">{details}</div>
              </div>
            </div>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={detailsId}
              onClick={() => setOpen(!open)}
              className="group -mx-2 mt-2 flex h-10 items-center gap-2 self-start rounded-lg px-2 text-sm font-medium tracking-wide outline-none focus-visible:ring-2 focus-visible:ring-current"
            >
              {open ? 'show less' : detailsLabel}
              <ArrowRight
                aria-hidden
                className={cn(
                  'size-4 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
                  open ? '-rotate-90' : 'pointer-fine:group-hover:translate-x-1',
                )}
              />
            </button>
          </>
        )}
        {accents.length > 0 && (
          <div className="-mx-1 mt-3">
            <AccentPicker accents={accents} value={current} onChange={handleAccent} />
          </div>
        )}
      </div>
    </article>
  )
}
