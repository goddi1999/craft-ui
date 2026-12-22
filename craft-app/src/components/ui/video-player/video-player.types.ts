import type { ComponentProps } from 'react'

export type VideoCaption = {
  /** URL of a WebVTT file. Same origin, or served with CORS and `crossOrigin` set. */
  src: string
  srcLang: string
  label: string
  /** Captions start on. */
  default?: boolean
}

export type VideoChapter = {
  /** Seconds from the start. A gap before the first chapter becomes an untitled one. */
  start: number
  title: string
}

export type VideoPlayerProps = Omit<ComponentProps<'video'>, 'controls' | 'children' | 'title'> & {
  /** Shown top left, and the frame's accessible name. */
  title?: string
  /** Adds a "Watch on YouTube" chip top right. */
  youtubeUrl?: string
  /** Subtitle tracks. Only the first one is read; with none there is no captions button. */
  captions?: VideoCaption[]
  /** Splits the seek bar into one segment per chapter, and Shift+arrows jump between them. */
  chapters?: VideoChapter[]
}

/** A chapter with where it ends. */
export type Section = VideoChapter & { end: number }

/** Where the pointer is over the seek bar: `at` as a fraction, `shift` in px from its middle. */
export type Aim = { at: number | null; shift: number; hovering: boolean }
