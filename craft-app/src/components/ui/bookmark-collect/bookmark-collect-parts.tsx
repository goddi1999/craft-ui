import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

import { CARD, CARD_ART, ICON_START, SPOTS, STREAKS } from './bookmark-collect.constants'
import { cardBackground, iconAt } from './bookmark-collect.utils'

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
export function BookmarkGlyph({ className }: { className?: string }) {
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

export function Cards() {
  return (
    <>
      {SPOTS.map((_, i) => (
        <span
          key={i}
          data-part="card"
          className="absolute top-0 left-0 origin-center rounded-[20px] opacity-0 shadow-[0_6px_16px_rgb(0_0_0/0.45)]"
          style={{ width: CARD, height: CARD, background: cardBackground(CARD_ART[i]) }}
        />
      ))}
    </>
  )
}

/** The small white bookmark, with the streak cards that warp into it. */
export function Icon() {
  return (
    <div
      data-part="icon"
      className="absolute top-0 left-0 z-20 opacity-0"
      style={{ transform: iconAt(ICON_START, 0.5) }}
    >
      {STREAKS.map(([, , size, art], i) => (
        <span
          key={i}
          data-part="streak"
          className="absolute top-0 left-0 rounded-[18px] opacity-0 blur-[3px]"
          style={{
            width: size,
            height: size,
            margin: -size / 2,
            background: cardBackground(CARD_ART[art]),
          }}
        />
      ))}
      <BookmarkGlyph className="relative -mt-[21px] -ml-[17px] w-[34px] text-white" />
    </div>
  )
}
