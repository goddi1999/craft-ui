import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Archive, LayoutGrid, Undo2 } from 'lucide-react'
import { useCallback, useEffect, useId, useRef, useState } from 'react'

import { cn } from '@/lib/utils'

import { DocView, NoteCard } from './spatial-notes-parts'
import { BOARD_BG, EASE_OUT, OPEN, TOAST_MS } from './spatial-notes.constants'
import type { SpatialNote, SpatialNotesProps } from './spatial-notes.types'
import { columnWidthFor, measureClose, measureOpen, tidyTargets, type DocMorph } from './spatial-notes.utils'

type Open = { id: string; morph: DocMorph; closing: DocMorph | null; columnWidth: number }
type Toast = { key: number; ids: string[] }

/** A draggable board of notes; document cards open into a full page and shrink back. */
export function SpatialNotes({ notes, title = 'Board', onArchiveChange, className }: SpatialNotesProps) {
  const reduced = useReducedMotion() ?? false
  const hintId = useId()
  const boardRef = useRef<HTMLDivElement>(null)
  const columnRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLButtonElement>(null)
  const toastCount = useRef(0)
  const elements = useRef(new Map<string, { card: HTMLDivElement | null; column: HTMLDivElement | null }>())

  const [order, setOrder] = useState(() => notes.map((note) => note.id))
  const [archived, setArchived] = useState<string[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [targets, setTargets] = useState<ReturnType<typeof tidyTargets> | null>(null)
  const [open, setOpen] = useState<Open | null>(null)
  const [toast, setToast] = useState<Toast | null>(null)

  const visible = notes.filter((note) => !archived.includes(note.id))

  const register = useCallback((id: string, card: HTMLDivElement | null, column: HTMLDivElement | null) => {
    if (card) elements.current.set(id, { card, column })
    else elements.current.delete(id)
  }, [])

  const raise = (id: string) => {
    setSelected(id)
    setOrder((current) => (current[current.length - 1] === id ? current : [...current.filter((x) => x !== id), id]))
  }

  const archive = (id: string) => {
    const next = [...archived, id]
    setArchived(next)
    setSelected(null)
    toastCount.current += 1
    setToast({ key: toastCount.current, ids: [id] })
    onArchiveChange?.(next)
  }

  const undo = () => {
    if (!toast) return
    const next = archived.filter((id) => !toast.ids.includes(id))
    setArchived(next)
    setToast(null)
    onArchiveChange?.(next)
  }

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), TOAST_MS)
    return () => clearTimeout(timer)
  }, [toast])

  const openDoc = (id: string) => {
    const board = boardRef.current
    const el = elements.current.get(id)
    if (!board || !el?.card || !el.column) return
    setOpen({ id, morph: measureOpen(board, el.card, el.column), closing: null, columnWidth: columnWidthFor(board.clientWidth) })
    requestAnimationFrame(() => backRef.current?.focus({ preventScroll: true }))
  }

  const closeDoc = () => {
    const board = boardRef.current
    const el = open ? elements.current.get(open.id) : undefined
    if (!open || open.closing || !board || !el?.card || !el.column || !columnRef.current) return
    setOpen({ ...open, closing: measureClose(board, el.card, el.column, columnRef.current) })
  }

  const closed = () => {
    const id = open?.id
    setOpen(null)
    if (id) requestAnimationFrame(() => elements.current.get(id)?.card?.focus({ preventScroll: true }))
  }

  const openNote = open ? notes.find((note) => note.id === open.id) : undefined
  const viewing = open !== null && open.closing === null
  const origin = open ? `${open.morph.clip[3] + 84}px ${open.morph.clip[0] + 106}px` : '50% 50%'

  return (
    <div
      ref={boardRef}
      data-slot="spatial-notes"
      role="region"
      aria-label={title}
      className={cn('relative isolate h-[34rem] w-full overflow-hidden rounded-[18px] select-none', className)}
      style={{ background: BOARD_BG }}
    >
      <p id={hintId} className="sr-only">
        Drag to move. Arrow keys move the focused card, Delete archives it, Enter opens a document.
      </p>

      <motion.div
        className="absolute inset-0"
        inert={viewing}
        style={{ transformOrigin: origin }}
        animate={reduced ? { opacity: viewing ? 0 : 1 } : { opacity: viewing ? 0 : 1, scale: viewing ? 1.04 : 1 }}
        transition={open?.closing ? { duration: 0.3, ease: EASE_OUT } : OPEN}
      >
        <p className="absolute top-3.5 left-4 m-0 text-[13px] font-semibold text-black/55">{title}</p>

        <AnimatePresence>
          {visible.map((note: SpatialNote) => (
            <NoteCard
              key={note.id}
              note={note}
              z={order.indexOf(note.id) + 1}
              target={targets?.get(note.id) ?? null}
              hidden={open?.id === note.id}
              bounds={boardRef}
              describedBy={hintId}
              register={register}
              onRaise={() => raise(note.id)}
              onOpen={() => openDoc(note.id)}
              onArchive={() => archive(note.id)}
            />
          ))}
        </AnimatePresence>

        <div
          role="toolbar"
          aria-label="Board tools"
          className="absolute bottom-4 left-1/2 z-[900] flex -translate-x-1/2 items-center gap-1 rounded-full bg-[#1c1d20] p-1 text-white shadow-[0_10px_30px_-10px_rgb(0_0_0/.5)]"
        >
          <button
            type="button"
            onClick={() => setTargets(tidyTargets(notes))}
            className="flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium outline-none transition-transform duration-150 ease-out hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/60 active:scale-[0.97]"
          >
            <LayoutGrid className="size-3.5" aria-hidden="true" /> Tidy photos
          </button>
          <button
            type="button"
            disabled={!selected || archived.includes(selected)}
            onPointerDown={(event) => event.preventDefault()}
            onClick={() => selected && archive(selected)}
            className="flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium outline-none transition-transform duration-150 ease-out hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white/60 active:scale-[0.97] disabled:opacity-40 disabled:hover:bg-transparent"
          >
            <Archive className="size-3.5" aria-hidden="true" /> Archive
          </button>
        </div>
      </motion.div>

      <div className="pointer-events-none absolute inset-x-0 bottom-16 z-[950] flex justify-center" role="status" aria-live="polite">
        <AnimatePresence>
          {toast ? (
            <motion.div
              key={toast.key}
              initial={reduced ? { opacity: 0 } : { opacity: 0, y: 10, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, y: 6, filter: 'blur(4px)', transition: { duration: 0.15 } }}
              transition={{ duration: 0.24, ease: EASE_OUT }}
              className="pointer-events-auto flex h-10 min-w-56 items-center justify-between gap-4 rounded-full bg-[#1c1d20] pr-1.5 pl-4 text-[13px] text-white shadow-[0_12px_30px_-10px_rgb(0_0_0/.5)]"
            >
              Archived note
              <button
                type="button"
                onClick={undo}
                className="flex h-7 items-center gap-1 rounded-full bg-white/12 px-2.5 text-[12px] font-medium outline-none transition-transform duration-150 ease-out hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white/60 active:scale-[0.96]"
              >
                <Undo2 className="size-3" aria-hidden="true" /> Undo
              </button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {open && openNote?.kind === 'doc' ? (
        <DocView
          doc={openNote.doc}
          morph={open.morph}
          closing={open.closing}
          columnWidth={open.columnWidth}
          columnRef={columnRef}
          backRef={backRef}
          onBack={closeDoc}
          onClosed={closed}
        />
      ) : null}
    </div>
  )
}
