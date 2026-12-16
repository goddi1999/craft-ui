import type { BlueprintTheme, ModelFinish, ModelLook, ModelView } from './xbox-controller.types'

export const BLUEPRINT_THEMES = ['dark', 'blue', 'light', 'qatar'] as const
export const MODEL_LOOKS = ['solid', 'blueprint'] as const satisfies readonly ModelLook[]
export const MODEL_FINISHES = ['carbon', 'white', 'red'] as const satisfies readonly ModelFinish[]
export const MODEL_VIEWS = [
  'hero',
  'front',
  'rear',
  'top',
  'bottom',
  'left',
  'right',
  'sticks',
  'dpad',
  'buttons',
  'guide',
  'triggers',
  'exploded',
] as const satisfies readonly ModelView[]

/** Paper, ink and one accent per theme; every other shade is mixed from these three. */
export const THEME_COLORS: Record<BlueprintTheme, { paper: string; ink: string; accent: string }> =
  {
    dark: { paper: '#0a0b0d', ink: '#f2f4f7', accent: '#6ba4ff' },
    blue: { paper: '#0c2f66', ink: '#eaf2ff', accent: '#ffd166' },
    light: { paper: '#f6f4ee', ink: '#1b1d22', accent: '#1e5bd6' },
    qatar: { paper: '#6d1030', ink: '#ffe9ef', accent: '#2dd4bf' },
  }

/** The theme as CSS variables; the drawings never name a colour. */
export function themeVars(theme: BlueprintTheme) {
  const { paper, ink, accent } = THEME_COLORS[theme]
  const mix = (share: number) => `color-mix(in oklab, ${ink} ${share}%, ${paper})`
  return {
    '--bp-paper': paper,
    '--bp-ink': ink,
    '--bp-accent': accent,
    '--bp-text': mix(78),
    '--bp-mesh': mix(30),
    '--bp-grid': mix(9),
  }
}

/** Squared paper: a fine grid with every fifth line a little stronger. */
export const PAPER_STYLE = {
  backgroundColor: 'var(--bp-paper)',
  backgroundImage: [100, 20]
    .flatMap((step) =>
      ['to right', 'to bottom'].map(
        (way) =>
          `repeating-linear-gradient(${way}, var(--bp-grid) 0 1px, transparent 1px ${step}px)`,
      ),
    )
    .join(','),
} as const
