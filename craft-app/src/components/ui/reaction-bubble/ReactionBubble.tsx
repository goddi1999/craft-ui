import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useId, useRef, useState, type KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import { BUBBLE_IN, BUBBLE_PURPLE, ICON_IN, ICON_OUT, REACTIONS } from './reaction-bubble.constants'
import type { ReactionBubbleProps } from './reaction-bubble.types'

/**
 * A black reaction bar with a coloured bubble above it. The bubble shows the picked reaction;
 * picking another melts its icon into the new one through a goo filter.
 */
export function ReactionBubble({
  reactions = REACTIONS,
  value: valueProp,
  defaultValue,
  onValueChange,
  color = BUBBLE_PURPLE,
  label = 'Reaction',
  className,
  ...props
}: ReactionBubbleProps) {
  const reduced = useReducedMotion() ?? false
  const [uncontrolled, setUncontrolled] = useState(defaultValue ?? reactions[Math.min(1, reactions.length - 1)]?.id)
  const value = valueProp ?? uncontrolled
  const picked = reactions.find((reaction) => reaction.id === value) ?? reactions[0]
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  // url(#…) cannot take the colons in a React id
  const gooId = `goo-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`

  const pick = (id: string) => {
    if (valueProp === undefined) setUncontrolled(id)
    onValueChange?.(id)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (delta === undefined) return
    event.preventDefault()
    const next = (index + delta + reactions.length) % reactions.length
    pick(reactions[next].id)
    buttons.current[next]?.focus()
  }

  return (
    <div data-slot="reaction-bubble" className={cn('inline-flex flex-col items-center', className)} {...props}>
      <svg aria-hidden="true" className="absolute size-0">
        <filter id={gooId}>
          <feGaussianBlur in="SourceGraphic" stdDeviation="2.4" result="blur" />
          <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9" />
        </filter>
      </svg>

      <motion.div
        aria-hidden="true"
        className="relative grid size-[5.25rem] origin-bottom place-items-center rounded-full"
        style={{ backgroundColor: color }}
        initial={reduced ? { opacity: 0 } : { opacity: 0, transform: 'translateY(8px) scale(0.85)' }}
        animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
        transition={reduced ? { duration: 0.2 } : BUBBLE_IN}
      >
        {/* both icons sit under one goo filter, so the crossfade reads as one shape melting */}
        <div className="relative size-12 text-white" style={{ filter: reduced ? undefined : `url(#${gooId})` }}>
          <AnimatePresence initial={false}>
            <motion.span
              key={picked.id}
              className="absolute inset-0 [&>svg]:size-full"
              initial={reduced ? { opacity: 0 } : { opacity: 0, transform: 'scale(0.72)' }}
              animate={{ opacity: 1, transform: 'scale(1)' }}
              // the old icon shrinks at full strength and only fades at the very end, so for a
              // few frames both shapes overlap and the filter fuses them into one blob
              exit={reduced ? { opacity: 0 } : { opacity: [1, 1, 0], transform: 'scale(0.72)', transition: ICON_OUT }}
              transition={reduced ? { duration: 0.15 } : { ...ICON_IN, opacity: { duration: 0.06 } }}
            >
              {picked.icon}
            </motion.span>
          </AnimatePresence>
        </div>
      </motion.div>

      <div className="relative mt-2.5">
        {/* the bar's tail, pointing up at the bubble */}
        <svg aria-hidden="true" viewBox="0 0 20 10" className="absolute -top-[9px] left-1/2 h-2.5 w-5 -translate-x-1/2 fill-black">
          <path d="M0 10C4 10 6.6 8.6 8.2 1.6 8.6 0.2 11.4 0.2 11.8 1.6 13.4 8.6 16 10 20 10Z" />
        </svg>
        <div
          role="radiogroup"
          aria-label={label}
          className="flex items-center gap-1.5 rounded-full bg-black p-1.5 shadow-[0_12px_28px_-12px_rgb(0_0_0/.5)]"
        >
          {reactions.map((reaction, index) => {
            const selected = reaction.id === picked.id
            return (
              <button
                key={reaction.id}
                ref={(node) => {
                  buttons.current[index] = node
                }}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={reaction.label}
                tabIndex={selected ? 0 : -1}
                onClick={() => pick(reaction.id)}
                onKeyDown={(event) => onKeyDown(event, index)}
                className={cn(
                  'grid size-11 place-items-center rounded-full outline-none [&>svg]:size-[22px]',
                  'transition-[background-color,color,transform] duration-200 ease-out active:scale-[0.94]',
                  'focus-visible:ring-2 focus-visible:ring-white/60',
                  selected ? 'bg-[#3a3a3a] text-white' : 'text-[#8a8a8a] hover:bg-[#232323] hover:text-[#a9a9a9]',
                )}
              >
                {reaction.icon}
              </button>
            )
          })}
        </div>
      </div>
      <span className="sr-only" aria-live="polite">
        {`${picked.label} picked`}
      </span>
    </div>
  )
}
