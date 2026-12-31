import type { CSSProperties } from 'react'

import { contrast, mixColors, mixUntilReadable, PALETTE, type PaletteColor } from '@/lib/colors'

/** `paper` is the plain grey that follows the theme; the others are the shared palette. */
export type FolderColor = 'paper' | PaletteColor

const WHITE = '#ffffff'
const BLACK = '#000000'
/** From here on a colour takes white print; a brighter one takes ink. */
const TAKES_WHITE = 3.4

export type FolderTone = { back: string; front: string; ink: string; quiet: string }

/** Turns one palette colour into a folder on which name and count can be read. */
function toTone(color: string): FolderTone {
  const takesWhite = contrast(color, WHITE) >= TAKES_WHITE
  const ink = takesWhite ? WHITE : PALETTE.ink
  const front = takesWhite ? mixUntilReadable(color, BLACK, WHITE) : color
  // behind a nearly black front, a darker back would be invisible
  const isDark = contrast(front, WHITE) > 13
  return {
    front,
    back: isDark ? mixColors(front, WHITE, 0.24) : mixColors(front, BLACK, 0.24),
    ink,
    quiet: mixUntilReadable(mixColors(ink, front, 0.3), ink, front),
  }
}

export const FOLDER_TONES: Record<FolderColor, FolderTone> = {
  paper: { back: '#dfdfe1', front: '#f3f3f4', ink: PALETTE.ink, quiet: '#62626a' },
  ...(Object.fromEntries(
    Object.entries(PALETTE).map(([name, color]) => [name, toTone(color)]),
  ) as Record<PaletteColor, FolderTone>),
}

/** The variables of a coloured folder. `paper` keeps those of the list, which know the theme. */
export function toFolderStyle(color: FolderColor) {
  if (color === 'paper') return undefined
  const { back, front, ink, quiet } = FOLDER_TONES[color]
  return {
    '--folder-back': back,
    '--folder-front': front,
    '--folder-edge': 'rgb(255 255 255 / 0.35)',
    '--folder-ink': ink,
    '--folder-on-ink': front,
    '--folder-quiet': quiet,
  } as CSSProperties
}
