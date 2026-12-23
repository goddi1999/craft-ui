import { useCallback, useRef, useState } from 'react'

import { SIZES } from './spatial-notes.constants'
import type { SpatialNote } from './spatial-notes.types'
import { columnWidthFor, measureClose, measureOpen, type DocMorph } from './spatial-notes.utils'

type DocumentMorphOptions = {
  notes: SpatialNote[]
  onOpenChange?: (openId: string | null) => void
}

type Open = { id: string; morph: DocMorph; closing: DocMorph | null; columnWidth: number }
type CardElements = { card: HTMLDivElement | null; column: HTMLDivElement | null }

/** Opens a note card into the full page and back, measuring the card for both morphs. */
export function useDocumentMorph({ notes, onOpenChange }: DocumentMorphOptions) {
  const boardRef = useRef<HTMLDivElement>(null)
  const columnRef = useRef<HTMLDivElement>(null)
  const backRef = useRef<HTMLButtonElement>(null)
  const elements = useRef(new Map<string, CardElements>())
  const [open, setOpen] = useState<Open | null>(null)

  // stable, because every card registers itself in an effect that depends on it
  const register = useCallback(
    (id: string, card: HTMLDivElement | null, column: HTMLDivElement | null) => {
      if (card) elements.current.set(id, { card, column })
      else elements.current.delete(id)
    },
    [],
  )

  const handleOpen = (id: string) => {
    const board = boardRef.current
    const el = elements.current.get(id)
    if (!board || !el?.card || !el.column) return
    setOpen({
      id,
      morph: measureOpen(board, el.card, el.column),
      closing: null,
      columnWidth: columnWidthFor(board.clientWidth),
    })
    onOpenChange?.(id)
    requestAnimationFrame(() => backRef.current?.focus({ preventScroll: true }))
  }

  const handleClose = () => {
    const board = boardRef.current
    const el = open ? elements.current.get(open.id) : undefined
    if (!open || open.closing || !board || !el?.card || !el.column || !columnRef.current) return
    setOpen({ ...open, closing: measureClose(board, el.card, el.column, columnRef.current) })
  }

  const handleClosed = () => {
    const id = open?.id
    setOpen(null)
    onOpenChange?.(null)
    if (id) {
      requestAnimationFrame(() => elements.current.get(id)?.card?.focus({ preventScroll: true }))
    }
  }

  const note = open ? notes.find((candidate) => candidate.id === open.id) : undefined
  const [clipTop, , , clipLeft] = open ? open.morph.clip : [0, 0, 0, 0]

  return {
    boardRef,
    columnRef,
    backRef,
    open,
    openDoc: note?.kind === 'doc' ? note.doc : null,
    /** True while the page covers the board; false again as soon as it starts to close. */
    viewing: open !== null && open.closing === null,
    /** The board falls away from the centre of the card that opened. */
    origin: open
      ? `${clipLeft + SIZES.doc.width / 2}px ${clipTop + SIZES.doc.height / 2}px`
      : '50% 50%',
    register,
    handleOpen,
    handleClose,
    handleClosed,
  }
}
