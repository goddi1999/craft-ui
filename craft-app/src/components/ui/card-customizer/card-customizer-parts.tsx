import { motion } from 'motion/react'
import { Check, Copy } from 'lucide-react'

import { cn } from '@/lib/utils'

import { COLUMNS, EASE_OUT, ROW_STAGGER, SWATCH_IN } from './card-customizer.constants'
import type { CardColor } from './card-customizer.types'

/** A soft eight-lobed mark standing in for a brand logo. */
export function CardMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn('size-6 fill-white', className)}>
      <path d="M12 1.8c1.4 0 2.3 1.4 3.4 1.9 1.2.5 2.8.1 3.8 1.1s.6 2.6 1.1 3.8c.5 1.1 1.9 2 1.9 3.4s-1.4 2.3-1.9 3.4c-.5 1.2-.1 2.8-1.1 3.8s-2.6.6-3.8 1.1c-1.1.5-2 1.9-3.4 1.9s-2.3-1.4-3.4-1.9c-1.2-.5-2.8-.1-3.8-1.1s-.6-2.6-1.1-3.8C3.2 14.3 1.8 13.4 1.8 12s1.4-2.3 1.9-3.4c.5-1.2.1-2.8 1.1-3.8s2.6-.6 3.8-1.1C9.7 3.2 10.6 1.8 12 1.8Z" />
    </svg>
  )
}

/** The Copy Address button; flips to a check for a moment after copying. */
export function CopyAddressButton({ copied, onCopy }: { copied: boolean; onCopy: () => void }) {
  return (
    <button
      type="button"
      onClick={onCopy}
      className={cn(
        '-mr-1.5 inline-flex h-7 items-center gap-1.5 rounded-full px-1.5 text-[13px] font-semibold text-white outline-none',
        'transition-[background-color,transform] duration-150 ease-out hover:bg-white/15 active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-white/70',
      )}
    >
      <span aria-live="polite">{copied ? 'Copied' : 'Copy Address'}</span>
      {copied ? <Check aria-hidden="true" className="size-3.5" strokeWidth={2.5} /> : <Copy aria-hidden="true" className="size-3.5" strokeWidth={2.25} />}
    </button>
  )
}

type SwatchGridProps = {
  colors: CardColor[]
  value: string
  reduced: boolean
  onPick: (value: string) => void
  onFocusMove: (index: number) => void
  focusIndex: number
  buttonRef: (index: number, node: HTMLButtonElement | null) => void
}

/** Five swatches to a row. Rows fade up one after another as the grid opens. */
export function SwatchGrid({ colors, value, reduced, onPick, onFocusMove, focusIndex, buttonRef }: SwatchGridProps) {
  return (
    <div role="radiogroup" aria-label="Card colour" className="grid grid-cols-5 gap-2.5">
      {colors.map((color, index) => {
        const selected = color.value === value
        const row = Math.floor(index / COLUMNS)
        return (
          <motion.button
            key={color.value}
            ref={(node) => buttonRef(index, node)}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={color.label}
            tabIndex={index === focusIndex ? 0 : -1}
            onClick={() => onPick(color.value)}
            onKeyDown={(event) => {
              const moves: Record<string, number> = {
                ArrowRight: index + 1,
                ArrowLeft: index - 1,
                ArrowDown: index + COLUMNS,
                ArrowUp: index - COLUMNS,
              }
              const next = moves[event.key]
              if (next === undefined || next < 0 || next >= colors.length) return
              event.preventDefault()
              onFocusMove(next)
              onPick(colors[next].value)
            }}
            initial={reduced ? { opacity: 0 } : { opacity: 0, transform: 'translateY(-4px) scale(0.9)' }}
            animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
            transition={{ duration: SWATCH_IN, ease: EASE_OUT, delay: reduced ? 0 : row * ROW_STAGGER }}
            className={cn(
              'size-9 rounded-full outline-none',
              'transition-[box-shadow] duration-150 ease-out',
              'hover:brightness-110 focus-visible:shadow-[0_0_0_2px_white,0_0_0_4px_rgb(0_0_0/.5)]',
            )}
            style={{
              backgroundColor: color.value,
              // the picked swatch gets a white gap and a ring in its own colour
              boxShadow: selected ? `0 0 0 2px #fff, 0 0 0 4px ${color.value}` : undefined,
            }}
          />
        )
      })}
    </div>
  )
}
