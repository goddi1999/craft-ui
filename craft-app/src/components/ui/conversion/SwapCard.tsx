import { ArrowDownUp } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useState, type ReactNode } from 'react'

const TURN = { type: 'spring', visualDuration: 0.3, bounce: 0.15 } as const
/** How far a half comes from the other side, in px. */
const REACH = 28

type SwapCardProps = {
  source: ReactNode
  result: ReactNode
  swapLabel: string
  onSwap: () => void
}

/** Two halves and the key between them: a press lets them trade places. */
export function SwapCard({ source, result, swapLabel, onSwap }: SwapCardProps) {
  const reduced = useReducedMotion() === true
  const [turns, setTurns] = useState(0)

  const handleSwap = () => {
    setTurns(turns + 1)
    onSwap()
  }

  return (
    <div data-slot="swap-card" className="relative rounded-3xl border bg-card shadow-xs">
      {/* the picker of the upper half opens over the lower one */}
      <Half turns={turns} from={REACH} reduced={reduced} className="relative z-20">
        {source}
      </Half>
      <div className="relative z-10 h-px bg-border">
        <button
          type="button"
          aria-label={swapLabel}
          className="absolute top-1/2 left-1/2 grid size-9 -translate-1/2 place-items-center rounded-full border bg-card text-muted-foreground transition-[color,scale] duration-150 ease-out outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring active:scale-95"
          onClick={handleSwap}
        >
          <motion.span
            initial={false}
            animate={{ rotate: reduced ? 0 : turns * 180 }}
            transition={TURN}
          >
            <ArrowDownUp className="size-4" />
          </motion.span>
        </button>
      </div>
      <Half turns={turns} from={-REACH} reduced={reduced} className="relative">
        {result}
      </Half>
    </div>
  )
}

type HalfProps = {
  turns: number
  from: number
  reduced: boolean
  className: string
  children: ReactNode
}

function Half({ turns, from, reduced, className, children }: HalfProps) {
  const away = reduced ? { opacity: 0 } : { opacity: 0, y: from, scale: 0.97, filter: 'blur(4px)' }
  return (
    <div className={className}>
      <AnimatePresence initial={false} mode="popLayout">
        <motion.div
          key={turns}
          className="p-4"
          initial={away}
          animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
          transition={TURN}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
