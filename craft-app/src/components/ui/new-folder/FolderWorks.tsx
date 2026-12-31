import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { InviteCard } from '@/components/ui/invite-card'

import { EASE_OUT, PEEK, RISE, WORK, WORK_SPOTS } from './new-folder.constants'
import type { FolderWork } from './new-folder.types'

type FolderWorksProps = { works: readonly FolderWork[]; isPeeking: boolean }

/** Deep enough for a work to stand fully behind the front, in px. */
const FRONT_COVER = 92

const toTransform = (x: number, y: number, rotate: number) =>
  `translate(${x}px, ${y}px) rotate(${rotate}deg)`

/** The newest three works, rising from behind the front and making room for each other. */
export function FolderWorks({ works, isPeeking }: FolderWorksProps) {
  const reduced = useReducedMotion()
  const shown = works.slice(-3)
  const spots = WORK_SPOTS[Math.max(1, shown.length) as 1 | 2 | 3]

  return (
    <AnimatePresence initial={false}>
      {shown.map((work, index) => {
        // a work keeps its side when a fourth one pushes the oldest out
        const spot = spots[(works.length - shown.length + index) % 3] ?? spots[0]
        const y = spot.y - (isPeeking ? PEEK.works : 0)
        const rest = toTransform(spot.x, y, spot.rotate)
        const hidden = reduced ? rest : toTransform(spot.x, FRONT_COVER, 0)

        return (
          <motion.div
            key={work.id}
            aria-hidden="true"
            initial={{ transform: hidden, opacity: reduced ? 0 : 1 }}
            animate={{ transform: rest, opacity: 1 }}
            exit={{ transform: hidden, opacity: 0, transition: { duration: 0.2, ease: EASE_OUT } }}
            transition={reduced ? { duration: 0.2 } : RISE}
            className="absolute top-0 left-1/2 overflow-hidden rounded-xl bg-muted shadow-[0_1px_2px_rgb(0_0_0/0.12),0_4px_12px_rgb(0_0_0/0.1)] *:block *:size-full *:object-cover"
            style={{
              width: WORK.width,
              height: WORK.height,
              marginLeft: -WORK.width / 2,
              zIndex: works.length - shown.length + index,
            }}
          >
            {'card' in work ? <InviteCard size="mini" {...work.card} /> : work.art}
          </motion.div>
        )
      })}
    </AnimatePresence>
  )
}
