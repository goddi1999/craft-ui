import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Check, Copy } from 'lucide-react'

import { LEAF, PATTERN } from './scratch-card.constants'

const TURNS = [0, 90, 180, 270]

export function Clover({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {TURNS.map((turn) => (
        <path key={turn} d={LEAF} transform={`rotate(${turn} 12 12)`} />
      ))}
    </svg>
  )
}

/** The printed clovers and the grain of the card. */
export function CardPrint() {
  return (
    <span aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-[inherit]">
      {PATTERN.map(([x, y, turn]) => (
        <span
          key={`${x}-${y}`}
          className="absolute w-[19%] text-(--shade) opacity-70"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            transform: `translate(-50%, -50%) rotate(${turn}deg)`,
          }}
        >
          <Clover className="w-full" />
        </span>
      ))}
      <svg className="absolute inset-0 size-full opacity-25 mix-blend-soft-light">
        <filter id="scratch-card-grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#scratch-card-grain)" />
      </svg>
    </span>
  )
}

const COPIED_MS = 1600
const ICONS = { copy: Copy, done: Check } as const

type CopyButtonProps = { code: string; onCopy?: (code: string) => void }

export function CopyButton({ code, onCopy }: CopyButtonProps) {
  const [state, setState] = useState<keyof typeof ICONS>('copy')
  const Icon = ICONS[state]

  const handleClick = async () => {
    try {
      await navigator.clipboard.writeText(code)
    } catch {
      // no access to the clipboard: the code can still be selected by hand
      return
    }
    onCopy?.(code)
    setState('done')
    window.setTimeout(() => setState('copy'), COPIED_MS)
  }

  return (
    <motion.button
      type="button"
      data-slot="scratch-card-copy"
      aria-label="Copy code"
      onClick={handleClick}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { delay: 0.25, duration: 0.2 } }}
      exit={{ opacity: 0, transition: { duration: 0.1 } }}
      className="absolute top-1/2 right-1.5 grid size-11 -translate-y-1/2 place-items-center rounded-md text-[#4d4a44] transition-[background-color,color] outline-none hover:bg-black/8 hover:text-black focus-visible:ring-2 focus-visible:ring-[#1c1b19] active:bg-black/14"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={state}
          initial={{ opacity: 0, transform: 'scale(0.8)', filter: 'blur(3px)' }}
          animate={{ opacity: 1, transform: 'scale(1)', filter: 'blur(0px)' }}
          exit={{ opacity: 0, transform: 'scale(0.8)', filter: 'blur(3px)' }}
          transition={{ duration: 0.16 }}
        >
          <Icon className="size-4.5" aria-hidden="true" />
        </motion.span>
      </AnimatePresence>
      <span role="status" className="sr-only">
        {state === 'done' && 'Copied'}
      </span>
    </motion.button>
  )
}
