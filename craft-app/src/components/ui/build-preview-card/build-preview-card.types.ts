export type CodeTone = 'teal' | 'blue' | 'pale' | 'dot'

export type CodeToken = { tone: CodeTone; width?: number }

/** One line of skeleton code: an indent level and its tokens. An empty list is a blank line. */
export type CodeLine = { indent: number; tokens: CodeToken[] }

export type WireBox = { x: number; y: number; width: number; height: number; radius?: number }

export type BuildPhase = 'typing' | 'preview' | 'returning'

/**
 * A loading card for "building a page": an editor card types pastel code-skeleton bars line by
 * line and scrolls, then the row slides to a wireframe preview whose boxes draw in as dashed
 * blue outlines and settle to grey. Then it slides back and loops. Built from a loading-state
 * recording.
 */
export type BuildPreviewCardProps = {
  /** Text under the cards, read out as the status. @default 'Creating landing page' */
  caption?: string
  /** Editor tab title. @default 'app/page.tsx' */
  fileName?: string
  /** Outlined heading in the preview. @default 'Landing page' */
  previewTitle?: string
  /** Skeleton code to type. */
  code?: CodeLine[]
  /** Wireframe boxes in a 340 × 220 space, drawn in order. */
  boxes?: WireBox[]
  /** Milliseconds per token. @default 85 */
  tokenMs?: number
  /** Stops the loop where it is. @default true */
  playing?: boolean
  className?: string
}
