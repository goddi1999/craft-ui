export type SpatialDoc = {
  title: string
  lede?: string
  todos?: string[]
  sections?: { heading: string; text: string }[]
}

type NoteBase = {
  id: string
  /** Top-left corner in px, measured from the centre of the board. */
  x: number
  y: number
  /** Degrees; photos look better a touch off-square. @default 0 */
  rotate?: number
}

export type SpatialNote =
  | (NoteBase & { kind: 'doc'; doc: SpatialDoc })
  | (NoteBase & { kind: 'sticky'; text: string; tone?: 'lime' | 'mint' | 'grey' })
  | (NoteBase & { kind: 'photo'; src: string; alt: string; caption?: string })

/**
 * A board of note cards you can drag around. Click a document card and it opens into a full
 * page: the card's paper grows to fill the board while its text scales up into the reading
 * column, and the rest of the board falls away behind it. Back (or Escape) shrinks it home.
 * Delete a card to archive it, with an "Archived note" toast to undo; Tidy snaps the photos
 * into a grid. Built from a spatial notes app recording.
 */
export type SpatialNotesProps = {
  notes: SpatialNote[]
  /** Shown top left on the board. @default 'Board' */
  title?: string
  /** Called when a card is archived or restored. */
  onArchiveChange?: (archivedIds: string[]) => void
  /** Set a height here; the board fills it. */
  className?: string
}
