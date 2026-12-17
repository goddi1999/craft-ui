import type { ComponentProps, CSSProperties, ReactNode } from 'react'

import { cn } from '@/lib/utils'

import { CARD, MARK, SPOTS, STREAKS } from './bookmark-collect.constants'
import type { BookmarkCollectPart, BookmarkCollectSlotSize } from './bookmark-collect.types'
import { BookmarkCollectSlotContext } from './use-bookmark-collect-slot'

/** The clean grey button that starts the animation. */
export function TriggerButton({ className, ...props }: ComponentProps<'button'>) {
  return (
    <button
      type="button"
      data-slot="bookmark-collect-trigger"
      className={cn(
        'inline-flex h-10 items-center justify-center rounded-full bg-[#EFEFEF] px-5 text-sm font-medium text-[#1C1C1E] outline-none',
        'transition-[scale,background-color,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-[#E4E4E4] active:scale-[0.97] motion-reduce:active:scale-100',
        'focus-visible:ring-2 focus-visible:ring-[#8E8E93] focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50',
        'dark:bg-[#2C2C2E] dark:text-white dark:hover:bg-[#3A3A3C]',
        className,
      )}
      {...props}
    />
  )
}

/** A bookmark: rounded top, notch at the bottom. */
function BookmarkGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 100" aria-hidden className={className} fill="currentColor">
      <path d="M0 14Q0 0 14 0H58Q80 0 80 22V100L40 72L0 100Z" />
    </svg>
  )
}

/** The white splash with a big black bookmark that swells to fill the screen. */
export function Splash() {
  return (
    <div data-part="splash" className="absolute inset-0 z-30 grid place-items-center bg-white">
      <span data-part="splash-mark" className="block w-[96px] origin-[50%_40%] text-black">
        <BookmarkGlyph className="block w-full" />
      </span>
    </div>
  )
}

type SlotProps = BookmarkCollectSlotSize & {
  part: BookmarkCollectPart
  className?: string
  style?: CSSProperties
  children: ReactNode
}

/** A card-shaped hole that the timeline moves. What is inside never affects how it moves. */
function Slot({ part, width, height, className, style, children }: SlotProps) {
  return (
    <div
      data-part={part}
      className={cn('absolute top-0 left-0 opacity-0', className)}
      style={{ ...style, width, height }}
    >
      <div className="size-full overflow-hidden rounded-[inherit] *:size-full [&>img]:max-w-none [&>img]:object-cover">
        <BookmarkCollectSlotContext value={{ width, height }}>{children}</BookmarkCollectSlotContext>
      </div>
    </div>
  )
}

type CardsProps = { cards: ReactNode[] }

/** The stack that builds up, card by card. */
export function StackCards({ cards }: CardsProps) {
  return SPOTS.map((_, i) => (
    <Slot
      key={i}
      part="card"
      width={CARD}
      height={CARD}
      className="rounded-[20px] shadow-[0_6px_16px_rgb(0_0_0/0.45)]"
    >
      {cards[i % cards.length]}
    </Slot>
  ))
}

/** The cards that rush past during the pull. The larger one is, the nearer, the softer. */
export function StreakCards({ cards }: CardsProps) {
  return STREAKS.map(([, , size, card], i) => (
    <Slot
      key={i}
      part="streak"
      width={size}
      height={size}
      className="z-10 rounded-[18px]"
      style={{ filter: `blur(${(size / 30).toFixed(1)}px)` }}
    >
      {cards[card % cards.length]}
    </Slot>
  ))
}

/** The small white bookmark that swallows everything. */
export function Mark() {
  return (
    <div
      data-part="mark"
      className="absolute top-0 left-0 z-20 text-white opacity-0"
      style={{ width: MARK.width }}
    >
      <BookmarkGlyph className="block w-full" />
    </div>
  )
}
