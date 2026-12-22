import type { ContextKind } from './context-meter.types'

export const DEFAULT_KINDS: readonly ContextKind[] = [
  { id: 'sys', name: 'System', k: 4.2, hue: '#8e8e93' },
  { id: 'tools', name: 'Tools', k: 12.8, hue: '#ffb224' },
  { id: 'files', name: 'Files', k: 46.1, hue: '#38bdf8' },
  { id: 'chat', name: 'Chat', k: 108.6, hue: '#3d7bff' },
  { id: 'mem', name: 'Memory', k: 3.9, hue: '#c86ff0' },
]

export const DEFAULT_COMPACT = { id: 'chat', k: 30.4 }
export const WINDOW = 200

/* a dot per thousand, 20 across, each an exact 11 by 11 on a 3px gap, so every one is the same
   true square (fixed tracks, not fractions, or neighbours round to different sizes) */
export const COLS = 20
export const DOT = 11
export const GAP = 3

/* the whole ripple starts inside RIPPLE ms, so the swap lands as one fold rather than trailing */
export const RIPPLE = 220

/* the bar's corners: OUTER at its two ends, INNER where pieces meet */
export const OUTER = 6
export const INNER = 2

export const formatK = (k: number) => `${k.toFixed(1)}K`
