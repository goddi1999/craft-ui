import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useState, type MouseEvent } from 'react'

import { Badge } from '@/components/ui/badge'

import { BADGE_MOTION } from './study-deck.constants'

type TopicBadgesProps = {
  topics: readonly string[]
  /** How many are shown before the rest fold into "+n". */
  shown: number
}

/** The topics of a deck. The first few are always there; "+n" opens the rest in place. */
export function TopicBadges({ topics, shown }: TopicBadgesProps) {
  const [open, setOpen] = useState(false)
  const reduced = useReducedMotion() ?? false
  const always = topics.slice(0, Math.max(shown, 0))
  const rest = topics.slice(always.length)
  const visible = open ? topics : always

  const handleToggle = (event: MouseEvent) => {
    // the card around it also opens on click; this click is for the badges only
    event.stopPropagation()
    setOpen((current) => !current)
  }

  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      <AnimatePresence initial={false}>
        {visible.map((topic, index) => (
          <motion.span
            key={topic}
            layout={!reduced}
            initial={reduced ? { opacity: 0 } : BADGE_MOTION.from}
            animate={{ opacity: 1, scale: 1 }}
            exit={reduced ? { opacity: 0 } : BADGE_MOTION.gone}
            transition={{
              duration: reduced ? 0.1 : BADGE_MOTION.duration,
              ease: BADGE_MOTION.ease,
              delay: open ? Math.max(index - always.length, 0) * BADGE_MOTION.stagger : 0,
            }}
          >
            <Badge variant="secondary" size="sm">
              {topic}
            </Badge>
          </motion.span>
        ))}
      </AnimatePresence>
      {rest.length > 0 ? (
        <motion.span
          layout={!reduced}
          transition={{ duration: BADGE_MOTION.duration, ease: BADGE_MOTION.ease }}
        >
          <Badge
            asChild
            variant="outline"
            size="sm"
            className="cursor-pointer transition-[transform,background-color] duration-150 hover:bg-accent active:scale-95"
          >
            <button type="button" aria-expanded={open} onClick={handleToggle}>
              {open ? 'Less' : `+${rest.length}`}
            </button>
          </Badge>
        </motion.span>
      ) : null}
    </div>
  )
}
