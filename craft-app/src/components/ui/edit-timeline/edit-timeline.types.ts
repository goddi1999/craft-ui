import type { ComponentProps } from 'react'

import type { EDIT_ENDINGS, EDIT_PALETTES } from './edit-timeline.constants'

/** The colours the clips take, one after another. */
export type EditPalette = keyof typeof EDIT_PALETTES
/** How far the timeline goes: it stays flat, leans back, or lets its pictures fly out. */
export type EditEnding = (typeof EDIT_ENDINGS)[number]

export type EditClip = {
  id: string
  label: string
  /** The picture at the head of the clip, and what flies out at the end. */
  src?: string
  /** When the playhead reaches the clip, in seconds. */
  start: number
  /** Any CSS hex colour, instead of the next one of the palette. */
  color?: string
}

export type EditSound = {
  id: string
  label: string
  color?: string
}

export type EditTimelineProps = Omit<ComponentProps<'section'>, 'children'> & {
  /** What the timeline shows, for screen readers. @default 'Edit timeline' */
  label?: string
  /** The video clips, first one lowest. Each gets a track of its own. */
  clips: readonly EditClip[]
  /** The sound tracks below the clips, top one first. */
  sounds?: readonly EditSound[]
  /** @default 'studio' */
  palette?: EditPalette
  /** @default 'space' */
  ending?: EditEnding
  /** Plays as soon as it is on screen. Reduced motion turns this off. @default true */
  autoPlay?: boolean
  /** Starts again after a short hold. @default false */
  loop?: boolean
  /** 1 is the speed of the original. @default 1 */
  speed?: number
}

/** What React tells the three.js scene. */
export type EditStageHandle = {
  /** Draws the moment `time`. The same time always gives the same picture. */
  draw: (time: number) => void
  setPalette: (palette: EditPalette) => void
  dispose: () => void
}
