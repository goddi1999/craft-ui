import type { LucideIcon } from 'lucide-react'

import type { PaletteColor } from '@/lib/colors'

/** How one kind of note looks. */
export type KnowledgeGraphKind = { color?: PaletteColor; icon?: LucideIcon }

/** A note's colour as hex, and its icon, once kinds and defaults are applied. */
export type NoteLook = { color: string; icon: LucideIcon }

/** One labelled value in the detail panel, e.g. `Date · 2026-01-26`. */
export type KnowledgeGraphProperty = { label: string; value: string }

/** One note in the graph. Links are undirected: listing a link on either note is enough. */
export type KnowledgeGraphNote = {
  id: string
  title: string
  /** Group this note belongs to, e.g. `Projects`: sets its colour, its icon and its heading in lists. @default 'Notes' */
  kind?: string
  /** Any palette colour, over the one of its kind. */
  color?: PaletteColor
  /** Icon in the node, over the one of its kind. */
  icon?: LucideIcon
  /** Small chip under the title in the panel, e.g. `graph.notes`. */
  tag?: string
  properties?: readonly KnowledgeGraphProperty[]
  /** Bold first line of the content section. */
  heading?: string
  summary?: string
  bullets?: readonly string[]
  /** Ids of the notes this one links to. */
  links: readonly string[]
}

/**
 * An Obsidian-style local graph: the focused note and every note it links to, laid out by a
 * small force simulation. Every note is a disc in its own colour, with its icon and its name.
 * Hovering a note keeps it and its neighbours and dims the rest; clicking one recentres
 * the graph on it and swaps the detail panel. Notes can be dragged.
 */
export type KnowledgeGraphProps = {
  notes: readonly KnowledgeGraphNote[]
  /** Note in the centre first. @default the first note */
  defaultFocusId?: string
  /** Name in the header bar. @default 'Notes Graph' */
  title?: string
  /** Height in px. @default 560 */
  height?: number
  /** Colour and icon per kind. A kind without a colour gets the next free one. */
  kinds?: Readonly<Record<string, KnowledgeGraphKind>>
  /** One colour per kind, or a different one for every note. @default 'kind' */
  colorBy?: 'kind' | 'note'
  /** Called when the centred note changes. */
  onFocusChange?: (id: string) => void
  className?: string
}
