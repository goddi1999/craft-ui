/** One labelled value in the detail panel, e.g. `Date · 2026-01-26`. */
export type KnowledgeGraphProperty = { label: string; value: string }

/** One note in the graph. Links are undirected: listing a link on either note is enough. */
export type KnowledgeGraphNote = {
  id: string
  title: string
  /** Group heading this note sits under in another note's related list, e.g. `Projects`. @default 'Notes' */
  kind?: string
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
 * small force simulation. Hovering a note lights it and its neighbours in purple; clicking one
 * recentres the graph on it and swaps the detail panel. Notes can be dragged.
 */
export type KnowledgeGraphProps = {
  notes: readonly KnowledgeGraphNote[]
  /** Note in the centre first. @default the first note */
  defaultFocusId?: string
  /** Name in the header bar. @default 'Notes Graph' */
  title?: string
  /** Height in px. @default 560 */
  height?: number
  /** Highlight colour for hover. @default '#7c4dff' */
  accent?: string
  /** Called when the centred note changes. */
  onFocusChange?: (id: string) => void
  className?: string
}
