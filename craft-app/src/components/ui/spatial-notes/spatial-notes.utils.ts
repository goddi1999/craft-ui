import { DOC_COLUMN, DOC_SIDE_MIN, DOC_TOP, SIZES, TIDY_GAP } from './spatial-notes.constants'
import type { SpatialNote } from './spatial-notes.types'

/** Where the open page starts or ends: the card's rectangle and the column's offset and scale. */
export type DocMorph = {
  /** top, right, bottom, left insets of the card inside the board, in px */
  clip: [number, number, number, number]
  dx: number
  dy: number
  scale: number
}

export const toInset = ([top, right, bottom, left]: DocMorph['clip'], radius: number) =>
  `inset(${top}px ${right}px ${bottom}px ${left}px round ${radius}px)`

export const columnWidthFor = (boardWidth: number) =>
  Math.min(DOC_COLUMN, boardWidth - DOC_SIDE_MIN * 2)

/** Measures the card against the board for the start of the open morph. */
export function measureOpen(board: HTMLElement, card: HTMLElement, column: HTMLElement): DocMorph {
  const b = board.getBoundingClientRect()
  const c = card.getBoundingClientRect()
  const col = column.getBoundingClientRect()
  const width = columnWidthFor(b.width)
  return {
    clip: [c.top - b.top, b.right - c.right, b.bottom - c.bottom, c.left - b.left],
    dx: col.left - b.left - (b.width - width) / 2,
    dy: col.top - b.top - DOC_TOP,
    scale: col.width / width,
  }
}

/** Measures the card against the open column (which may be scrolled) for the close morph. */
export function measureClose(
  board: HTMLElement,
  card: HTMLElement,
  column: HTMLElement,
  open: HTMLElement,
): DocMorph {
  const b = board.getBoundingClientRect()
  const c = card.getBoundingClientRect()
  const col = column.getBoundingClientRect()
  const now = open.getBoundingClientRect()
  return {
    clip: [c.top - b.top, b.right - c.right, b.bottom - c.bottom, c.left - b.left],
    dx: col.left - now.left,
    dy: col.top - now.top,
    scale: col.width / now.width,
  }
}

/** Where a card should travel to on the board. */
export type CardTarget = { x: number; y: number; rotate: number }

/** Tells screen readers what the keys do, for the options that are on. */
export function boardHint({ draggable, archivable }: { draggable: boolean; archivable: boolean }) {
  return [
    draggable ? 'Drag to move. Arrow keys move the focused card.' : '',
    archivable ? 'Delete archives the focused card.' : '',
    'Enter opens a document.',
  ]
    .filter(Boolean)
    .join(' ')
}

/** Two-column grid for the photos, to the right of the board's centre. */
export function tidyTargets(notes: SpatialNote[]): Map<string, CardTarget> {
  const photos = notes.filter((note) => note.kind === 'photo')
  const { width, height } = SIZES.photo
  const rows = Math.ceil(photos.length / 2)
  const top = -((rows * height + (rows - 1) * TIDY_GAP) / 2)
  return new Map(
    photos.map((note, index) => [
      note.id,
      {
        x: 40 + (index % 2) * (width + TIDY_GAP),
        y: top + Math.floor(index / 2) * (height + TIDY_GAP),
        rotate: 0,
      },
    ]),
  )
}
