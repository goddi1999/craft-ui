import type { ComponentProps } from 'react'

import type { STATUSES } from './status-tag.constants'

export type StatusTagStatus = keyof typeof STATUSES
export type StatusTagTone =
  | 'green'
  | 'orange'
  | 'red'
  | 'violet'
  | 'cyan'
  | 'brown'
  | 'grey'
  | 'yellow'
  | 'pink'
  | 'blue'
  | 'indigo'
export type StatusTagSize = 'sm' | 'md' | 'lg'

/** How much of the badge is filled in: only its rim, its lower half, or all of it. */
export type StatusTagFill = 'ring' | 'half' | 'full'
/** What runs around the pill. */
export type StatusTagEdge = 'none' | 'solid' | 'dashed' | 'beam'

/** Strokes on a 24 px grid. `solid` ones are filled as well. */
export type StatusTagGlyph = {
  strokes: readonly { d: string; width?: number; solid?: boolean }[]
  /** Degrees it turns while it arrives. */
  turn?: number
}

export type StatusTagLook = {
  label: string
  tone: StatusTagTone
  fill: StatusTagFill
  edge?: StatusTagEdge
  glyph?: StatusTagGlyph
  /** Work is going on: an arc runs around the badge and light runs over the label. */
  busy?: boolean
}

export type StatusTagProps = Omit<ComponentProps<'span'>, 'children'> & {
  status: StatusTagStatus
  /** Another text for the same status, e.g. a translation. */
  label?: string
  /** @default 'md' */
  size?: StatusTagSize
  /** Screen readers hear each new status. Leave it off in long lists. @default false */
  announce?: boolean
}
