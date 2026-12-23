import { useEffect, useRef, useState } from 'react'

import type { SpatialNote } from './spatial-notes.types'
import { tidyTargets, type CardTarget } from './spatial-notes.utils'

type SpatialBoardOptions = {
  notes: SpatialNote[]
  toastDuration: number
  onArchiveChange?: (archivedIds: string[]) => void
}

type Toast = { key: number; ids: string[] }

/** What is on the board: stacking order, the selected card, the archive with its undo toast, Tidy. */
export function useSpatialBoard({ notes, toastDuration, onArchiveChange }: SpatialBoardOptions) {
  const toastCount = useRef(0)
  const [order, setOrder] = useState(() => notes.map((note) => note.id))
  const [archived, setArchived] = useState<string[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [targets, setTargets] = useState<Map<string, CardTarget> | null>(null)
  const [toast, setToast] = useState<Toast | null>(null)

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), toastDuration)
    return () => clearTimeout(timer)
  }, [toast, toastDuration])

  const handleRaise = (id: string) => {
    setSelected(id)
    setOrder((current) =>
      current[current.length - 1] === id ? current : [...current.filter((x) => x !== id), id],
    )
  }

  const handleArchive = (id: string) => {
    const next = [...archived, id]
    setArchived(next)
    setSelected(null)
    toastCount.current += 1
    setToast({ key: toastCount.current, ids: [id] })
    onArchiveChange?.(next)
  }

  const handleArchiveSelected = () => {
    if (selected) handleArchive(selected)
  }

  const handleUndo = () => {
    if (!toast) return
    const next = archived.filter((id) => !toast.ids.includes(id))
    setArchived(next)
    setToast(null)
    onArchiveChange?.(next)
  }

  const handleTidy = () => setTargets(tidyTargets(notes))

  return {
    visible: notes.filter((note) => !archived.includes(note.id)),
    order,
    targets,
    toastKey: toast ? toast.key : null,
    canArchive: selected !== null && !archived.includes(selected),
    handleRaise,
    handleArchive,
    handleArchiveSelected,
    handleUndo,
    handleTidy,
  }
}
