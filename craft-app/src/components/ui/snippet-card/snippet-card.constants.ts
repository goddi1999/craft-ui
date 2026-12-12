import type { CSSProperties } from 'react'

/**
 * The app palette, copied so this folder stays self-contained. It mirrors chart-card
 * CHART_COLORS and agent-computer-icon BOT_COLORS.
 */
export const SNIPPET_COLORS = {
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
  lime: '#8ee000',
  mint: '#00d1b2',
  lavender: '#c27aff',
} as const

const C = SNIPPET_COLORS

/**
 * The curated Shiki themes. `bg`/`fg` paint the window before the highlighter has loaded,
 * so the first frame already has the right colours and size.
 */
export const SNIPPET_THEMES = {
  'github-light': { dark: false, bg: '#ffffff', fg: '#24292e' },
  'github-dark': { dark: true, bg: '#24292e', fg: '#e1e4e8' },
  'vitesse-light': { dark: false, bg: '#ffffff', fg: '#393a34' },
  'vitesse-dark': { dark: true, bg: '#121212', fg: '#dbd7ca' },
  'one-dark-pro': { dark: true, bg: '#282c34', fg: '#abb2bf' },
  'min-light': { dark: false, bg: '#ffffff', fg: '#212121' },
  nord: { dark: true, bg: '#2e3440', fg: '#d8dee9' },
  dracula: { dark: true, bg: '#282a36', fg: '#f8f8f2' },
  'catppuccin-mocha': { dark: true, bg: '#1e1e2e', fg: '#cdd6f4' },
  'rose-pine-dawn': { dark: false, bg: '#faf4ed', fg: '#575279' },
  'tokyo-night': { dark: true, bg: '#1a1b26', fg: '#a9b1d6' },
} as const

/** Lazy theme loaders: only the themes a card uses are downloaded. */
export const THEME_LOADERS = {
  'github-light': () => import('shiki/themes/github-light.mjs'),
  'github-dark': () => import('shiki/themes/github-dark.mjs'),
  'vitesse-light': () => import('shiki/themes/vitesse-light.mjs'),
  'vitesse-dark': () => import('shiki/themes/vitesse-dark.mjs'),
  'one-dark-pro': () => import('shiki/themes/one-dark-pro.mjs'),
  'min-light': () => import('shiki/themes/min-light.mjs'),
  nord: () => import('shiki/themes/nord.mjs'),
  dracula: () => import('shiki/themes/dracula.mjs'),
  'catppuccin-mocha': () => import('shiki/themes/catppuccin-mocha.mjs'),
  'rose-pine-dawn': () => import('shiki/themes/rose-pine-dawn.mjs'),
  'tokyo-night': () => import('shiki/themes/tokyo-night.mjs'),
} as const

/** Lazy grammar loaders, with the label shown in the title bar badge. */
export const SNIPPET_LANGUAGES = {
  tsx: { label: 'TSX', load: () => import('shiki/langs/tsx.mjs') },
  typescript: { label: 'TS', load: () => import('shiki/langs/typescript.mjs') },
  jsx: { label: 'JSX', load: () => import('shiki/langs/jsx.mjs') },
  javascript: { label: 'JS', load: () => import('shiki/langs/javascript.mjs') },
  json: { label: 'JSON', load: () => import('shiki/langs/json.mjs') },
  css: { label: 'CSS', load: () => import('shiki/langs/css.mjs') },
  html: { label: 'HTML', load: () => import('shiki/langs/html.mjs') },
  bash: { label: 'Shell', load: () => import('shiki/langs/bash.mjs') },
  python: { label: 'Python', load: () => import('shiki/langs/python.mjs') },
  sql: { label: 'SQL', load: () => import('shiki/langs/sql.mjs') },
  markdown: { label: 'MD', load: () => import('shiki/langs/markdown.mjs') },
} as const

type BackgroundPreset = {
  /** CSS `background` shorthand. */
  background: string
  /** Pans the background slowly (off for reduced motion). */
  animated?: boolean
  /** Caption colour on top of it; `auto` follows the page's light or dark theme. */
  tone: 'dark' | 'light' | 'auto'
  /** A 1px hairline around the stage, for backgrounds close to the page colour. */
  hairline?: boolean
}

/**
 * DnD Math's calm greys, [light, dark], for the plain stage and the editor. Blue is the one
 * accent: the active field, the selected step and focus.
 */
export const PANEL = {
  surface: ['#F9F9F9', '#1C1C1E'],
  raised: ['#FFFFFF', '#2C2C2E'],
  hairline: ['#E5E5E5', '#38383A'],
  fill: ['#EFEFEF', '#2C2C2E'],
  muted: ['#8E8E93', '#8E8E93'],
  accent: ['#2F6FEB', '#4C8DFF'],
  wrong: ['#C4554D', '#E07A72'],
} as const

/** The panel greys as `--sc-*` light-dark() pairs, resolved by the root's colour scheme. */
export const PANEL_VARS = Object.fromEntries(
  Object.entries(PANEL).map(([name, [light, dark]]) => [
    `--sc-${name}`,
    `light-dark(${light}, ${dark})`,
  ]),
) as CSSProperties

const grid = (line: string) =>
  `linear-gradient(${line} 1px, transparent 1px) 0 0 / 24px 24px, linear-gradient(90deg, ${line} 1px, transparent 1px) 0 0 / 24px 24px`

/** Stage backgrounds, all built from the palette. */
export const SNIPPET_BACKGROUNDS = {
  plain: { background: 'var(--sc-surface)', tone: 'auto', hairline: true },
  'purple-pink': { background: `linear-gradient(135deg, ${C.purple}, ${C.pink})`, tone: 'dark' },
  'orange-pink': { background: `linear-gradient(135deg, ${C.orange}, ${C.pink})`, tone: 'dark' },
  'turquoise-blue': {
    background: `linear-gradient(135deg, ${C.turquoise}, ${C.blue})`,
    tone: 'dark',
  },
  green: { background: `linear-gradient(160deg, ${C.green}, ${C.turquoise})`, tone: 'dark' },
  'blue-lavender': {
    background: `linear-gradient(135deg, ${C.blue}, ${C.lavender})`,
    tone: 'dark',
  },
  'amber-red': { background: `linear-gradient(135deg, ${C.amber}, ${C.red})`, tone: 'dark' },
  ink: { background: C.ink, tone: 'dark' },
  paper: { background: '#f7f7f8', tone: 'light' },
  red: { background: C.red, tone: 'dark' },
  'grid-dark': { background: `${grid('rgba(255,255,255,0.07)')}, ${C.ink}`, tone: 'dark' },
  'grid-light': { background: `${grid('rgba(10,10,12,0.07)')}, #f7f7f8`, tone: 'light' },
  dots: {
    background: `radial-gradient(rgba(255,255,255,0.18) 1px, transparent 1.5px) 0 0 / 18px 18px, ${C.ink}`,
    tone: 'dark',
  },
  stripes: {
    background: `repeating-linear-gradient(135deg, ${C.amber} 0 16px, ${C.ink} 16px 32px)`,
    tone: 'dark',
  },
  aurora: {
    background: `linear-gradient(120deg, ${C.purple}, ${C.pink}, ${C.blue}, ${C.turquoise}, ${C.purple}) 0% 50% / 300% 300%`,
    animated: true,
    tone: 'dark',
  },
  sunset: {
    background: `linear-gradient(120deg, ${C.red}, ${C.orange}, ${C.pink}, ${C.purple}, ${C.red}) 0% 50% / 300% 300%`,
    animated: true,
    tone: 'dark',
  },
  lagoon: {
    background: `linear-gradient(120deg, ${C.mint}, ${C.blue}, ${C.lavender}, ${C.green}, ${C.mint}) 0% 50% / 300% 300%`,
    animated: true,
    tone: 'dark',
  },
  none: { background: 'transparent', tone: 'light' },
} as const satisfies Record<string, BackgroundPreset>

/** Traffic lights, from the palette. */
export const TRAFFIC_LIGHTS = [C.red, C.amber, C.green] as const

/** Row metrics: rows are `fontSize × LINE_RATIO`, rounded so overlays sit on whole pixels. */
export const LINE_RATIO = 1.7
export const CODE_PAD_Y = 16
export const CODE_PAD_X = 20
export const TITLE_BAR_HEIGHT = 40
export const MIN_WINDOW_WIDTH = 260
/** Room the overlay caption needs under the window. */
export const OVERLAY_CAPTION_SPACE = 56

export const MONO_FONT =
  "ui-monospace, SFMono-Regular, 'SF Mono', 'JetBrains Mono', Menlo, Consolas, monospace"

/**
 * When each part of a step change runs, as fractions of the morph `duration` (default 800 ms),
 * measured on the reference at 50 fps: the window resizes and kept tokens slide first, the
 * focus shifts, leaving tokens fade out, then new tokens fade in in place. The caption fades
 * out with the resize and the new one fades in while the new tokens arrive.
 */
export const PHASES = {
  move: { delay: 0, duration: 0.35 },
  mute: { delay: 0.1, duration: 0.31 },
  leave: { delay: 0.33, duration: 0.17 },
  enter: { delay: 0.55, duration: 0.45 },
  captionOut: { delay: 0.025, duration: 0.375 },
  captionIn: { delay: 0.475, duration: 0.475 },
  highlight: { delay: 0.15, duration: 0.2 },
  /** Highlight waits for the tokens to settle when the code changed. */
  highlightAfterMorph: { delay: 0.55, duration: 0.25 },
} as const

/** Reduced motion: no travel, a short crossfade. */
export const REDUCED_MS = 150

/** CSS `ease`, which is what the reference's resize and token slide fit best. */
export const DEFAULT_EASING = 'cubic-bezier(0.25, 0.1, 0.25, 1)'
export const DEFAULT_EASING_ARRAY = [0.25, 0.1, 0.25, 1] as const

/**
 * Transition rules for the shiki-magic-move DOM. They replace the package's stylesheet so
 * every phase has its own delay and length (`--sc-*` variables are set on the code box).
 */
export const SNIPPET_CSS = `
[data-slot=snippet-card-code] .shiki-magic-move-container{--smm-stagger:0ms !important;position:relative;white-space:pre;margin:0;background:transparent;font:inherit;line-height:inherit;overflow:visible}
[data-slot=snippet-card-code] .shiki-magic-move-item{display:inline-block;transition:color var(--sc-move-ms) ease var(--sc-move-delay)}
[data-slot=snippet-card-code] .shiki-magic-move-move{transition-property:transform,color;transition-duration:var(--sc-move-ms);transition-timing-function:var(--sc-ease);transition-delay:calc(var(--sc-move-delay) + var(--smm-stagger, 0ms));z-index:1}
[data-slot=snippet-card-code] .shiki-magic-move-leave-active{transition:opacity var(--sc-leave-ms) ease;transition-delay:calc(var(--sc-leave-delay) + var(--smm-stagger, 0ms))}
[data-slot=snippet-card-code] .shiki-magic-move-enter-active{transition:opacity var(--sc-enter-ms) var(--sc-ease);transition-delay:calc(var(--sc-enter-delay) + var(--smm-stagger, 0ms));z-index:1}
[data-slot=snippet-card-code] .shiki-magic-move-enter-from,[data-slot=snippet-card-code] .shiki-magic-move-leave-to{opacity:0}
[data-slot=snippet-card-code] br.shiki-magic-move-leave-active{display:none}
@keyframes snippet-card-pan{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
[data-slot=snippet-card-stage][data-animated=true]{animation:snippet-card-pan 14s ease-in-out infinite}
@media (prefers-reduced-motion: reduce){[data-slot=snippet-card-stage][data-animated=true]{animation:none}}
`
