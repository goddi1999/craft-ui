import { useRef, useState, type CSSProperties } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { RotateCcw } from 'lucide-react'

import { cn } from '@/lib/utils'

import { CardPrint, Clover, CopyButton } from './scratch-card-parts'
import { TONES } from './scratch-card.tones'
import type { ScratchCardProps } from './scratch-card.types'
import { useScratch } from './use-scratch'

const EASE_OUT = [0.23, 1, 0.32, 1] as const
const SWAP = {
  initial: { opacity: 0, filter: 'blur(4px)' },
  animate: { opacity: 1, filter: 'blur(0px)' },
  exit: { opacity: 0, filter: 'blur(4px)' },
  transition: { duration: 0.18, ease: EASE_OUT },
}

/** A gift card with a code under foil that is rubbed off with the pointer. */
export function ScratchCard({
  code,
  brand,
  mark,
  tone = 'blue',
  hint = 'Scratch to reveal your code',
  revealedHint = 'Your code',
  threshold = 0.6,
  brush = 30,
  canReset = true,
  onReveal,
  onCopy,
  className,
  style,
  ...props
}: ScratchCardProps) {
  const root = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [revealed, setRevealed] = useState(false)
  const { light, base, shade, text } = TONES[tone]

  /** Puts the focus on the button that took the place of the one just pressed. */
  const focusNext = (slot: string) =>
    requestAnimationFrame(() =>
      root.current?.querySelector<HTMLElement>(`[data-slot=${slot}]`)?.focus(),
    )

  const reveal = () => {
    setRevealed(true)
    onReveal?.()
  }

  const { canvas, handlers } = useScratch({
    covered: !revealed,
    brush,
    threshold,
    onClear: reveal,
  })

  return (
    <div
      ref={root}
      data-slot="scratch-card"
      data-revealed={revealed || undefined}
      className={cn('flex w-full max-w-sm flex-col items-center gap-5', className)}
      style={
        {
          '--light': light,
          '--base': base,
          '--shade': shade,
          '--text': text,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      <div className="relative flex aspect-[1.6] min-h-46 w-full flex-col justify-between rounded-2xl bg-(--base) bg-[radial-gradient(90%_120%_at_62%_10%,var(--light),transparent_70%),linear-gradient(120deg,var(--shade),transparent_45%)] p-5 text-(--text) shadow-[inset_0_-3px_2px_rgb(0_0_0/0.35),inset_0_1px_1px_rgb(255_255_255/0.25),0_14px_24px_-8px_rgb(0_0_0/0.35)] transition-colors duration-300">
        <CardPrint />
        <AnimatePresence>
          {revealed && !reduced && (
            <span aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-[inherit]">
              <motion.span
                className="absolute inset-y-0 left-0 w-4/5 bg-[linear-gradient(105deg,transparent_28%,rgb(255_255_255/0.24)_50%,transparent_72%)]"
                initial={{ transform: 'translateX(-110%)' }}
                animate={{ transform: 'translateX(130%)' }}
                transition={{ duration: 0.8, delay: 0.15, ease: [0.45, 0, 0.4, 1] }}
              />
            </span>
          )}
        </AnimatePresence>

        <p className="relative flex items-center gap-2 text-xl font-semibold tracking-tight">
          {mark ?? <Clover className="size-7" />}
          {brand}
        </p>

        <div className="relative flex flex-col gap-1.5">
          <div className="flex h-8 items-center justify-between text-sm">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p key={revealed ? 'done' : 'hint'} {...SWAP}>
                {revealed ? revealedHint : hint}
              </motion.p>
            </AnimatePresence>
            {!revealed && (
              <button
                type="button"
                data-slot="scratch-card-reveal"
                onClick={() => {
                  reveal()
                  focusNext('scratch-card-copy')
                }}
                className="relative -mr-2 h-8 before:absolute before:inset-x-0 before:-inset-y-1.5 rounded-full px-3 font-medium underline decoration-current/50 underline-offset-4 outline-none hover:decoration-current focus-visible:ring-2 focus-visible:ring-current"
              >
                Reveal
              </button>
            )}
          </div>

          <div className="relative h-14 overflow-hidden rounded-md bg-[#efede8] shadow-[inset_0_1px_2px_rgb(0_0_0/0.25)]">
            <span
              aria-hidden="true"
              className="absolute inset-0 flex flex-wrap content-around justify-around gap-x-3 px-1 text-(--light) opacity-16"
            >
              {Array.from({ length: 24 }, (_, index) => (
                <Clover key={index} className="size-3.5 odd:rotate-20 even:-rotate-12" />
              ))}
            </span>
            <span
              aria-hidden={!revealed}
              className={cn(
                'absolute inset-0 grid place-items-center font-mono text-xl font-semibold tracking-wide text-[#1c1b19] transition-[filter] duration-300 ease-out',
                revealed ? 'select-all' : 'blur-[1.5px] select-none',
              )}
            >
              {code}
            </span>
            <canvas
              ref={canvas}
              aria-hidden="true"
              className={cn(
                'absolute inset-0 size-full touch-none cursor-grab transition-opacity duration-300 ease-out active:cursor-grabbing',
                revealed && 'pointer-events-none opacity-0',
              )}
              {...handlers}
            />
            <AnimatePresence>
              {revealed && <CopyButton code={code} onCopy={onCopy} />}
            </AnimatePresence>
          </div>
        </div>
        <p role="status" className="sr-only">
          {revealed && `${revealedHint}: ${code}`}
        </p>
      </div>

      {canReset && (
        <div className="h-11">
          <AnimatePresence>
            {revealed && (
              <motion.button
                type="button"
                onClick={() => {
                  setRevealed(false)
                  focusNext('scratch-card-reveal')
                }}
                initial={{ opacity: 0, transform: `translateY(${reduced ? 0 : -6}px)` }}
                animate={{
                  opacity: 1,
                  transform: 'translateY(0px)',
                  transition: { delay: 0.5, duration: 0.22, ease: EASE_OUT },
                }}
                exit={{ opacity: 0, transition: { duration: 0.1 } }}
                className="group flex h-11 items-center gap-2 rounded-full bg-foreground/7 px-4 text-sm font-medium text-foreground/75 transition-colors outline-none hover:bg-foreground/12 focus-visible:ring-2 focus-visible:ring-foreground"
              >
                <RotateCcw
                  aria-hidden="true"
                  className="size-4 transition-transform duration-300 group-hover:-rotate-60 motion-reduce:transition-none"
                />
                Scratch again
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}
