import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Undo2 } from 'lucide-react'

import { EASE_OUT } from '../spatial-notes.constants'

type ArchiveToastProps = {
  /** A new key shows a new toast; null hides it. */
  toastKey: number | null
  onUndo: () => void
}

/** "Archived note", with Undo, above the toolbar. */
export function ArchiveToast({ toastKey, onUndo }: ArchiveToastProps) {
  const reduced = useReducedMotion() ?? false

  return (
    <div
      data-slot="spatial-notes-toast"
      className="pointer-events-none absolute inset-x-0 bottom-16 z-[950] flex justify-center"
      role="status"
      aria-live="polite"
    >
      <AnimatePresence>
        {toastKey !== null ? (
          <motion.div
            key={toastKey}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={
              reduced
                ? { opacity: 0 }
                : { opacity: 0, y: 6, filter: 'blur(4px)', transition: { duration: 0.15 } }
            }
            transition={{ duration: 0.24, ease: EASE_OUT }}
            className="pointer-events-auto flex h-10 min-w-56 items-center justify-between gap-4 rounded-full bg-[#1c1d20] pr-1.5 pl-4 text-[13px] text-white shadow-[0_12px_30px_-10px_rgb(0_0_0/.5)]"
          >
            Archived note
            <button
              type="button"
              onClick={onUndo}
              className="flex h-7 items-center gap-1 rounded-full bg-white/12 px-2.5 text-[12px] font-medium outline-none transition-transform duration-150 ease-out hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white/60 active:scale-[0.96]"
            >
              <Undo2 className="size-3" aria-hidden="true" /> Undo
            </button>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  )
}
