import type { Palette, Rgb, StarBorderTheme } from './star-border.types'

/**
 * The agent bot's studio palette (`agent-computer-icon` BOT_COLORS), copied here so this
 * folder stays self-contained. Pass a name as `color` or `trailColor`.
 */
export const STAR_BORDER_COLORS = {
  ink: '#0a0a0c',
  brown: '#8b5e3c',
  red: '#e8483f',
  orange: '#f08a24',
  amber: '#f0b429',
  green: '#3ecf8e',
  turquoise: '#2fbfa0',
  blue: '#3b93f0',
  purple: '#8b5cf6',
  pink: '#e152b0',
  grey: '#a3a3a3',
} as const

export const STAR_BORDER_COLOR_NAMES = Object.keys(STAR_BORDER_COLORS) as Array<
  keyof typeof STAR_BORDER_COLORS
>

export const THEMES: Record<StarBorderTheme, Palette> = {
  dark: {
    surface: '#0c0c0f',
    text: '#fafafa',
    track: 'rgba(255, 255, 255, 0.1)',
    light: '#ffffff',
  },
  light: { surface: '#ffffff', text: '#18181b', track: 'rgba(24, 24, 27, 0.12)', light: '#18181b' },
}

// room around the button for the glow; the canvas overhangs by this much on every side
export const BLEED = 48
// seconds the hover "lap" takes to run once around
export const LAP = 0.9
export const PULSE_LIFE = 0.65
export const MAX_DUST = 48
export const TAU = Math.PI * 2
export const WHITE: Rgb = [255, 255, 255]

export const ROOT =
  "relative isolate m-0 inline-flex items-center justify-center gap-2 rounded-(--star-border-radius) border-0 bg-(--star-border-surface) px-6 py-3.5 leading-tight font-medium text-(--star-border-text) no-underline [-webkit-tap-highlight-color:transparent] before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:shadow-[inset_0_0_0_var(--star-border-thickness)_var(--star-border-track)] before:content-[''] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-(--star-border-track) disabled:cursor-not-allowed disabled:opacity-50"

export const CANVAS =
  'pointer-events-none absolute -top-12 -left-12 -z-10 h-[calc(100%+96px)] w-[calc(100%+96px)]'
