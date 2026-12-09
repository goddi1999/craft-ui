import { useRef, useState } from 'react'

import { HISTORY_LIMIT } from './dnd-math.constants'
import type { DnDMathRow } from './dnd-math.types'

type Rows = DnDMathRow[]
type History = { past: Rows[]; rows: Rows; future: Rows[] }

/**
 * The canvas rows with undo and redo. Undo takes back the newest change first; past
 * `HISTORY_LIMIT` the oldest one drops out. Consecutive changes with the same `group` (typing in
 * one step, one reorder drag) count as a single change.
 *
 * Every function returns the rows now on the canvas, or `null` when nothing changed.
 */
export function useDnDMathHistory(initial: () => Rows) {
  const [history, setHistory] = useState<History>(() => ({
    past: [],
    rows: initial(),
    future: [],
  }))
  // handlers read the newest rows here: a row animating out still holds callbacks from an old render
  const latest = useRef(history)
  const openGroup = useRef<string | null>(null)

  const show = (next: History) => {
    latest.current = next
    setHistory(next)
    return next.rows
  }

  const commit = (change: (rows: Rows) => Rows, group: string | null = null) => {
    const { past, rows } = latest.current
    const next = change(rows)
    if (next === rows) return null
    const merges = group !== null && group === openGroup.current
    openGroup.current = group
    return show({
      past: merges ? past : [...past, rows].slice(-HISTORY_LIMIT),
      rows: next,
      future: [],
    })
  }

  const undo = () => {
    const { past, rows, future } = latest.current
    if (past.length === 0) return null
    openGroup.current = null
    return show({ past: past.slice(0, -1), rows: past[past.length - 1], future: [rows, ...future] })
  }

  const redo = () => {
    const { past, rows, future } = latest.current
    if (future.length === 0) return null
    openGroup.current = null
    return show({ past: [...past, rows], rows: future[0], future: future.slice(1) })
  }

  /** The next change starts a new undo step, whatever its group. */
  const endGroup = () => {
    openGroup.current = null
  }

  return {
    rows: history.rows,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    commit,
    undo,
    redo,
    endGroup,
  }
}
