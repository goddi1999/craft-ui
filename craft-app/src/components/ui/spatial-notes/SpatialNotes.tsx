import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useId } from 'react'

import { cn } from '@/lib/utils'

import { ArchiveToast } from './board/ArchiveToast'
import { BoardCard } from './board/BoardCard'
import { BoardToolbar } from './board/BoardToolbar'
import { DocumentPage } from './board/DocumentPage'
import {
  BACK_LABEL,
  BOARD_BG,
  EASE_OUT,
  NOTE_LABEL,
  OPEN,
  TOAST_MS,
} from './spatial-notes.constants'
import type { SpatialNotesProps } from './spatial-notes.types'
import { boardHint } from './spatial-notes.utils'
import { useDocumentMorph } from './use-document-morph'
import { useSpatialBoard } from './use-spatial-board'

/** A draggable board of notes; document cards open into a full page and shrink back. */
export function SpatialNotes({
  notes,
  title = 'Board',
  showTitle = true,
  showToolbar = true,
  draggable = true,
  archivable = true,
  tilt = true,
  noteLabel = NOTE_LABEL,
  backLabel = BACK_LABEL,
  imageFit = 'cover',
  imageFrame = true,
  toastDuration = TOAST_MS,
  onArchiveChange,
  onOpenChange,
  className,
}: SpatialNotesProps) {
  const reduced = useReducedMotion() ?? false
  const hintId = useId()
  const board = useSpatialBoard({ notes, toastDuration, onArchiveChange })
  const {
    boardRef,
    columnRef,
    backRef,
    open,
    openDoc,
    viewing,
    origin,
    register,
    handleOpen,
    handleClose,
    handleClosed,
  } = useDocumentMorph({ notes, onOpenChange })

  return (
    <div
      ref={boardRef}
      data-slot="spatial-notes"
      role="region"
      aria-label={title}
      className={cn(
        'relative isolate h-[34rem] w-full overflow-hidden rounded-[18px] select-none',
        className,
      )}
      style={{ background: BOARD_BG }}
    >
      <p id={hintId} className="sr-only">
        {boardHint({ draggable, archivable })}
      </p>

      <motion.div
        className="absolute inset-0"
        inert={viewing}
        style={{ transformOrigin: origin }}
        animate={
          reduced
            ? { opacity: viewing ? 0 : 1 }
            : { opacity: viewing ? 0 : 1, scale: viewing ? 1.04 : 1 }
        }
        transition={open?.closing ? { duration: 0.3, ease: EASE_OUT } : OPEN}
      >
        {showTitle ? (
          <p className="absolute top-3.5 left-4 m-0 text-[13px] font-semibold text-black/55">
            {title}
          </p>
        ) : null}

        <AnimatePresence>
          {board.visible.map((note) => (
            <BoardCard
              key={note.id}
              note={note}
              z={board.order.indexOf(note.id) + 1}
              target={board.targets?.get(note.id) ?? null}
              hidden={open?.id === note.id}
              bounds={boardRef}
              describedBy={hintId}
              draggable={draggable}
              archivable={archivable}
              tilt={tilt}
              noteLabel={noteLabel}
              imageFit={imageFit}
              imageFrame={imageFrame}
              register={register}
              onRaise={() => board.handleRaise(note.id)}
              onOpen={() => handleOpen(note.id)}
              onArchive={() => board.handleArchive(note.id)}
            />
          ))}
        </AnimatePresence>

        {showToolbar ? (
          <BoardToolbar
            archivable={archivable}
            canArchive={board.canArchive}
            onTidy={board.handleTidy}
            onArchive={board.handleArchiveSelected}
          />
        ) : null}
      </motion.div>

      <ArchiveToast toastKey={board.toastKey} onUndo={board.handleUndo} />

      {open && openDoc ? (
        <DocumentPage
          doc={openDoc}
          label={noteLabel}
          backLabel={backLabel}
          morph={open.morph}
          closing={open.closing}
          columnWidth={open.columnWidth}
          columnRef={columnRef}
          backRef={backRef}
          onBack={handleClose}
          onClosed={handleClosed}
        />
      ) : null}
    </div>
  )
}
