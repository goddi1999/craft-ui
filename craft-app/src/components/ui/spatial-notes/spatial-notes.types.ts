import type { ComponentProps, Ref } from 'react'

export type SpatialDoc = {
  title: string
  lede?: string
  todos?: string[]
  sections?: { heading: string; text: string }[]
}

export type SpatialStickyTone = 'lime' | 'mint' | 'grey'
export type SpatialImageFit = 'cover' | 'contain'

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
  | (NoteBase & { kind: 'sticky'; text: string; tone?: SpatialStickyTone })
  | (NoteBase & { kind: 'photo'; src: string; alt: string; caption?: string })

/** The note at reading size: a small label, the title, a lede, to-dos and sections. */
export type SpatialNoteDocumentProps = Omit<ComponentProps<'div'>, 'children'> & {
  doc: SpatialDoc
  /** The small line above the title. `null` leaves it out. @default 'Untitled' */
  label?: string | null
}

/** A sheet of paper showing a note scaled down to fit. Works by itself, outside a board. */
export type SpatialNoteCardProps = Omit<ComponentProps<'div'>, 'children'> & {
  doc: SpatialDoc
  /** The small line above the title. `null` leaves it out. @default 'Untitled' */
  label?: string | null
  /** In px. @default 168 */
  width?: number
  /** In px. @default 212 */
  height?: number
  /** Space between the paper's edge and the text, in px. @default 14 */
  padding?: number
  /** Corner radius in px. @default 14 */
  radius?: number
  /** Fades the text out at the bottom edge. @default true */
  fade?: boolean
  /** Drop shadow under the card. @default true */
  elevated?: boolean
  /** Makes the card a button: click, Enter or Space call this. */
  onOpen?: () => void
  /** The scaled text column, for measuring a morph into the open page. */
  columnRef?: Ref<HTMLDivElement>
}

/** A photo in a white frame. Works by itself, outside a board. */
export type SpatialImageCardProps = Omit<ComponentProps<'figure'>, 'children'> & {
  src: string
  /** Describes the picture. Pass '' when something around it already does. */
  alt: string
  /** One line under the picture. */
  caption?: string
  /** In px. @default 184 */
  width?: number
  /** In px. @default 124 */
  height?: number
  /** Fill the card and crop, or show the whole picture. @default 'cover' */
  fit?: SpatialImageFit
  /** White border around the picture. @default true */
  frame?: boolean
  /** Corner radius in px. @default 14 */
  radius?: number
  /** Drop shadow under the card. @default true */
  elevated?: boolean
}

/** A square of coloured paper with a few words in monospace. */
export type SpatialStickyCardProps = Omit<ComponentProps<'div'>, 'children'> & {
  text: string
  /** @default 'lime' */
  tone?: SpatialStickyTone
  /** In px. @default 108 */
  width?: number
  /** In px. @default 96 */
  height?: number
  /** Drop shadow under the card. @default true */
  elevated?: boolean
}

/**
 * A board of note cards you can drag around. Click a document card and it opens into a full
 * page: the card's paper grows to fill the board while its text scales up into the reading
 * column, and the rest of the board falls away behind it. Back (or Escape) shrinks it home.
 * Delete a card to archive it, with an "Archived note" toast to undo; Tidy snaps the photos
 * into a grid. Built from a spatial notes app recording.
 */
export type SpatialNotesProps = {
  notes: SpatialNote[]
  /** Names the board, top left and for screen readers. @default 'Board' */
  title?: string
  /** Shows the title top left. @default true */
  showTitle?: boolean
  /** Shows the Tidy and Archive pill at the bottom. @default true */
  showToolbar?: boolean
  /** Cards can be dragged and nudged with the arrow keys. @default true */
  draggable?: boolean
  /** Cards can be archived with Delete or the toolbar. @default true */
  archivable?: boolean
  /** Cards keep their `rotate`. Off, every card sits square. @default true */
  tilt?: boolean
  /** The small line above every note's title. `null` leaves it out. @default 'Untitled' */
  noteLabel?: string | null
  /** The button that closes an open note. @default 'Board' */
  backLabel?: string
  /** How photos fill their cards. @default 'cover' */
  imageFit?: SpatialImageFit
  /** White border around photos. @default true */
  imageFrame?: boolean
  /** How long the "Archived note" toast stays, in ms. @default 3600 */
  toastDuration?: number
  /** Called when a card is archived or restored. */
  onArchiveChange?: (archivedIds: string[]) => void
  /** Called with a note's id when it opens, and with null once it has closed. */
  onOpenChange?: (openId: string | null) => void
  /** Set a height here; the board fills it. */
  className?: string
}
