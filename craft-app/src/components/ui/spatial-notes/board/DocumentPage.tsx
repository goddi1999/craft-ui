import { motion, useReducedMotion } from 'motion/react'
import { ArrowLeft } from 'lucide-react'
import type { KeyboardEvent, RefObject } from 'react'

import { SpatialNoteDocument } from '../SpatialNoteDocument'
import { CARD_RADIUS, CLOSE, DOC_TOP, OPEN, PAPER_BG } from '../spatial-notes.constants'
import type { SpatialDoc } from '../spatial-notes.types'
import { toInset, type DocMorph } from '../spatial-notes.utils'

type DocumentPageProps = {
  doc: SpatialDoc
  label: string | null
  backLabel: string
  morph: DocMorph
  closing: DocMorph | null
  columnWidth: number
  columnRef: RefObject<HTMLDivElement | null>
  backRef: RefObject<HTMLButtonElement | null>
  onBack: () => void
  onClosed: () => void
}

/**
 * The open page. Its paper is clipped to the card's rectangle and grows to the whole board,
 * while the column starts at the card's scaled text and settles to reading size.
 */
export function DocumentPage({
  doc,
  label,
  backLabel,
  morph,
  closing,
  columnWidth,
  columnRef,
  backRef,
  onBack,
  onClosed,
}: DocumentPageProps) {
  const reduced = useReducedMotion() ?? false
  const transition = closing ? CLOSE : OPEN

  const handleAnimationComplete = () => {
    if (closing) onClosed()
  }

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape') return
    event.stopPropagation()
    onBack()
  }

  return (
    <motion.div
      data-slot="spatial-notes-page"
      role="dialog"
      aria-modal="true"
      aria-label={doc.title}
      className="absolute inset-0 z-[1000]"
      style={{ background: PAPER_BG }}
      initial={reduced ? { opacity: 0 } : { clipPath: toInset(morph.clip, CARD_RADIUS) }}
      animate={
        reduced
          ? { opacity: closing ? 0 : 1 }
          : {
              clipPath: closing
                ? toInset(closing.clip, CARD_RADIUS)
                : 'inset(0px 0px 0px 0px round 0px)',
            }
      }
      transition={reduced ? { duration: 0.2 } : transition}
      onAnimationComplete={handleAnimationComplete}
      onKeyDown={handleKeyDown}
    >
      <div className="h-full overflow-y-auto overscroll-contain [scrollbar-gutter:stable_both-edges]">
        <motion.div
          ref={columnRef}
          className="mx-auto pb-24"
          style={{ width: columnWidth, marginTop: DOC_TOP, transformOrigin: '0 0' }}
          initial={reduced ? false : { x: morph.dx, y: morph.dy, scale: morph.scale }}
          animate={
            reduced
              ? undefined
              : closing
                ? { x: closing.dx, y: closing.dy, scale: closing.scale }
                : { x: 0, y: 0, scale: 1 }
          }
          transition={transition}
        >
          <SpatialNoteDocument doc={doc} label={label} />
        </motion.div>
      </div>
      <motion.button
        ref={backRef}
        type="button"
        onClick={onBack}
        initial={{ opacity: 0 }}
        animate={{ opacity: closing ? 0 : 1 }}
        transition={{ duration: 0.18, delay: closing ? 0 : 0.16 }}
        className="absolute top-3 left-3 flex h-8 items-center gap-1.5 rounded-full bg-black/[.05] px-3 text-[13px] font-medium text-black/70 outline-none transition-transform duration-150 ease-out hover:bg-black/[.08] focus-visible:ring-2 focus-visible:ring-[#2b6cff] active:scale-[0.97]"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" /> {backLabel}
      </motion.button>
    </motion.div>
  )
}
