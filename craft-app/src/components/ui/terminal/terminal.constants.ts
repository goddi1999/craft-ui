import { PALETTE } from '@/lib/colors'

/**
 * A dark terminal palette. Components take these names, never raw colours. Green, yellow and
 * purple are the studio palette's green, amber and purple.
 */
export const TERMINAL_TONES = {
  default: '#E6E6E6',
  muted: '#8A8A8E',
  green: PALETTE.green,
  red: '#F05252',
  yellow: PALETTE.amber,
  blue: '#3B82F6',
  purple: PALETTE.purple,
  cyan: '#22D3EE',
} as const

/** Box-drawing sets: corners, edges and the joins a table needs. */
export const TERMINAL_BORDERS = {
  single: {
    tl: '┌',
    tr: '┐',
    bl: '└',
    br: '┘',
    h: '─',
    v: '│',
    t: '┬',
    b: '┴',
    l: '├',
    r: '┤',
    x: '┼',
  },
  rounded: {
    tl: '╭',
    tr: '╮',
    bl: '╰',
    br: '╯',
    h: '─',
    v: '│',
    t: '┬',
    b: '┴',
    l: '├',
    r: '┤',
    x: '┼',
  },
  double: {
    tl: '╔',
    tr: '╗',
    bl: '╚',
    br: '╝',
    h: '═',
    v: '║',
    t: '╦',
    b: '╩',
    l: '╠',
    r: '╣',
    x: '╬',
  },
  heavy: {
    tl: '┏',
    tr: '┓',
    bl: '┗',
    br: '┛',
    h: '━',
    v: '┃',
    t: '┳',
    b: '┻',
    l: '┣',
    r: '┫',
    x: '╋',
  },
} as const

/** Spinner frames, with the ms each frame stays up. */
export const TERMINAL_SPINNERS = {
  dots: { interval: 80, frames: ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'] },
  line: { interval: 130, frames: ['-', '\\', '|', '/'] },
  arc: { interval: 100, frames: ['◜', '◠', '◝', '◞', '◡', '◟'] },
  pulse: { interval: 120, frames: ['·', '•', '●', '•'] },
} as const

/** Filled and empty cells for a bar. */
export const TERMINAL_BARS = {
  block: { fill: '█', track: '░' },
  shade: { fill: '▓', track: '░' },
  dots: { fill: '●', track: '·' },
  line: { fill: '━', track: '─' },
} as const

/** The symbol in front of an alert or a tool call. */
export const STATUS_SYMBOLS = {
  success: '✓',
  info: 'i',
  warning: '!',
  error: '✗',
} as const

export const STATUS_TONES = {
  success: 'green',
  info: 'blue',
  warning: 'yellow',
  error: 'red',
} as const
