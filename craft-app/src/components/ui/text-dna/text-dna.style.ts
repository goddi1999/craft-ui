import type { CSSProperties } from 'react'

import { PALETTE, readableOn, type PaletteColor } from '@/lib/colors'

/** The two variables that every block paints with. Set them on a parent to colour many at once. */
export const ACCENT_BG = 'bg-[var(--text-accent,var(--primary))]'
export const ACCENT_INK = 'text-[var(--text-on-accent,var(--primary-foreground))]'
export const ACCENT_COLOR = 'var(--text-accent, var(--primary))'

export const accentStyle = (accent?: PaletteColor, style?: CSSProperties): CSSProperties | undefined =>
  accent
    ? ({
        '--text-accent': PALETTE[accent],
        '--text-on-accent': readableOn(PALETTE[accent]),
        ...style,
      } as CSSProperties)
    : style
