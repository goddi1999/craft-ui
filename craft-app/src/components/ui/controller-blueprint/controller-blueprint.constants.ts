import type { BlueprintTheme, Pose, Shot } from './controller-blueprint.types'

export const EASE_OUT = [0.23, 1, 0.32, 1] as const
export const EASE_IN_OUT = [0.77, 0, 0.175, 1] as const

/** The sheet's drawing space. Every coordinate in the SVG and every pose is in this space. */
export const SHEET = { width: 736, height: 980 } as const

/** The sheet is rendered this many times larger than the viewport and scaled back down. */
export const RESOLUTION = 3

export const BLUEPRINT_THEMES = ['dark', 'light', 'qatar'] as const

/** One set of CSS variables per theme; the drawing itself never names a colour. */
export const THEME_VARS: Record<BlueprintTheme, Record<string, string>> = {
  dark: {
    '--bp-bg': '#0b0b0c',
    '--bp-grid': 'rgb(255 255 255 / 0.06)',
    '--bp-line': '#f5f5f5',
    '--bp-dim': '#a1a1a6',
    '--bp-accent': '#5b9bff',
    '--bp-text': '#f5f5f5',
    '--bp-pattern': '0',
  },
  light: {
    '--bp-bg': '#f6f4ee',
    '--bp-grid': 'rgb(0 0 0 / 0.07)',
    '--bp-line': '#1c1c1e',
    '--bp-dim': '#6e6e73',
    '--bp-accent': '#1e5bd6',
    '--bp-text': '#1c1c1e',
    '--bp-pattern': '0',
  },
  qatar: {
    '--bp-bg': 'linear-gradient(135deg, #4a0d26, #8a1538 55%, #6d1030)',
    '--bp-grid': 'rgb(255 255 255 / 0.05)',
    '--bp-line': '#2dd4bf',
    '--bp-dim': '#f9a8c0',
    '--bp-accent': '#ff2d6f',
    '--bp-text': '#ffe9ef',
    '--bp-pattern': '1',
  },
}

/** The whole sheet, flat. */
export const FULL: Pose = { x: 50, y: 50, zoom: 1 }

// focus points on the sheet, in %
const FRONT = { x: 50, y: 30.6 }
const FACE = { x: 70.4, y: 23.9 }
const DPAD = { x: 29.6, y: 23.9 }
const TOUCHPAD = { x: 50, y: 22.4 }
const STICKS = { x: 50, y: 33.7 }
const TRIGGERS = { x: 32, y: 58.4 }

const FRONT_PARTS = ['body', 'bumpers', 'touchpad', 'dpad', 'face', 'sticks', 'details'] as const

/**
 * The reveal, after the trailer it follows: a flash, three wordless macro shots, the title over
 * the whole controller, one feature per shot, then the full sheet. Add a shot by adding an entry.
 */
export const SHOTS: readonly Shot[] = [
  { id: 'flash', name: 'Flash', kind: 'flash', from: FULL, to: FULL, duration: 0.9, parts: [] },
  {
    id: 'macro-face',
    name: 'Macro: buttons',
    from: { ...FACE, zoom: 5, rotate: -20, tiltX: 34, tiltY: -10 },
    to: { ...FACE, x: 69, zoom: 5.5, rotate: -15, tiltX: 30, tiltY: -6 },
    duration: 1.6,
    parts: ['face', 'body'],
  },
  {
    id: 'macro-dpad',
    name: 'Macro: D-pad',
    from: { ...DPAD, zoom: 4.8, rotate: 16, tiltX: 38, tiltY: 12 },
    to: { ...DPAD, x: 31, zoom: 5.2, rotate: 11, tiltX: 34, tiltY: 8 },
    duration: 1.4,
    parts: ['dpad'],
  },
  {
    id: 'macro-triggers',
    name: 'Macro: triggers',
    from: { x: 19, y: 57.4, zoom: 5, rotate: -10, tiltX: -30, tiltY: 14 },
    to: { x: 21, y: 57.8, zoom: 5.4, rotate: -5, tiltX: -26, tiltY: 10 },
    duration: 1.4,
    parts: ['triggers', 'rear'],
  },
  {
    id: 'title',
    name: 'Title',
    from: { ...FRONT, zoom: 1.35, tiltX: 18 },
    to: { ...FRONT, zoom: 1.5, tiltX: 6 },
    duration: 2.6,
    parts: FRONT_PARTS,
    callout: ['DUALSENSE', 'WIRELESS CONTROLLER'],
    calloutSide: 'bottom',
  },
  {
    id: 'dpad',
    name: 'D-pad',
    from: { ...DPAD, x: 36, zoom: 3.1, rotate: 8, tiltY: 16 },
    to: { ...DPAD, x: 38, zoom: 3.3, rotate: 5, tiltY: 10 },
    duration: 2.2,
    parts: ['dpad'],
    callout: ['DIRECTIONAL PAD', '8-way precision'],
    calloutSide: 'right',
  },
  {
    id: 'face',
    name: 'Action buttons',
    from: { ...FACE, x: 64, zoom: 3.1, rotate: -8, tiltY: -16 },
    to: { ...FACE, x: 62, zoom: 3.3, rotate: -5, tiltY: -10 },
    duration: 2.2,
    parts: ['face'],
    callout: ['ACTION BUTTONS', 'triangle · circle · cross · square'],
    calloutSide: 'left',
  },
  {
    id: 'touchpad',
    name: 'Touch pad',
    from: { ...TOUCHPAD, y: 26, zoom: 2.7, tiltX: 30 },
    to: { ...TOUCHPAD, y: 27, zoom: 2.9, tiltX: 20 },
    duration: 2.2,
    parts: ['touchpad', 'details'],
    callout: ['TOUCH PAD', 'multi-touch, clickable'],
    calloutSide: 'bottom',
  },
  {
    id: 'sticks',
    name: 'Analog sticks',
    from: { ...STICKS, y: 31, zoom: 2.7, rotate: -4, tiltX: -24 },
    to: { ...STICKS, y: 30, zoom: 2.9, rotate: 0, tiltX: -16 },
    duration: 2.2,
    parts: ['sticks'],
    callout: ['ANALOG STICKS', 'ø 18 mm · 12 mm tall'],
    calloutSide: 'bottom',
  },
  {
    id: 'triggers',
    name: 'Triggers',
    from: { ...TRIGGERS, y: 62, zoom: 2.5, rotate: 4, tiltX: -22 },
    to: { ...TRIGGERS, y: 63, zoom: 2.7, rotate: 1, tiltX: -14 },
    duration: 2.2,
    parts: ['rear', 'triggers'],
    callout: ['ADAPTIVE TRIGGERS', 'L2 · R2 with variable tension'],
    calloutSide: 'bottom',
  },
  {
    id: 'sheet',
    name: 'Full sheet',
    kind: 'sheet',
    from: { ...FULL, zoom: 1.12, tiltX: 10 },
    to: FULL,
    duration: 3,
    parts: [],
  },
]

export const BLUEPRINT_CSS = `
[data-slot=controller-blueprint] [data-draw]{fill:none;stroke:var(--bp-line);stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:0}
[data-slot=controller-blueprint] [data-draw][data-dim]{stroke:var(--bp-dim);stroke-width:.8}
[data-slot=controller-blueprint] [data-draw][data-fine]{stroke-width:.9}
[data-slot=controller-blueprint] [data-pattern]{stroke:var(--bp-accent);opacity:var(--bp-pattern)}
[data-slot=controller-blueprint] text{fill:var(--bp-text);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;letter-spacing:.06em}
[data-slot=controller-blueprint] text[data-dim]{fill:var(--bp-dim);font-size:10px}
@keyframes controller-blueprint-caret{50%{opacity:0}}
[data-slot=controller-blueprint] [data-part=callout][data-typing] [data-last]::after{content:'';display:inline-block;width:.55em;height:1em;margin-left:.15em;vertical-align:-.12em;background:var(--bp-accent);animation:controller-blueprint-caret .7s steps(1) infinite}
@media (prefers-reduced-motion: reduce){[data-slot=controller-blueprint] [data-last]::after{animation:none}}
`
