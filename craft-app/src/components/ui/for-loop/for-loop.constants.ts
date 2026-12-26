import type { CSSProperties } from 'react'

import { NEUTRALS } from '@/lib/colors'

/** The app's accent tokens (`--oklch-*`). One of them colours the run button, badges and focus. */
export const FOR_LOOP_COLORS = [
  'violet',
  'indigo',
  'blue',
  'cyan',
  'teal',
  'green',
  'lime',
  'orange',
  'pink',
  'darkblue',
  'black',
] as const

/** Accents dark enough for white text; the light ones get dark text. */
export const DARK_ACCENTS: readonly string[] = ['darkblue', 'black']

/** DnD Math's calm greys. Each entry is [light, dark]. */
export const PALETTE = {
  surface: ['#F9F9F9', '#1C1C1E'],
  raised: ['#FFFFFF', '#2C2C2E'],
  hairline: [NEUTRALS[200], '#38383A'],
  muted: ['#8E8E93', '#8E8E93'],
  wrong: ['#C4554D', '#E07A72'],
} as const

/** The palette as `--loop-*` light-dark() pairs, resolved by the root's colour scheme. */
export const PALETTE_VARS = Object.fromEntries(
  Object.entries(PALETTE).map(([name, [light, dark]]) => [
    `--loop-${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`,
    `light-dark(${light}, ${dark})`,
  ]),
) as CSSProperties

export const DEFAULT_START = 0
export const DEFAULT_END = 5
export const MAX_ITERATIONS = 100
export const LINE_MS = 120
/** A long loop never takes much longer than this to print. */
export const MAX_PLAY_MS = 2400
