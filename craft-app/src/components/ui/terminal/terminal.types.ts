import type {
  STATUS_SYMBOLS,
  TERMINAL_BARS,
  TERMINAL_BORDERS,
  TERMINAL_SPINNERS,
  TERMINAL_TONES,
} from './terminal.constants'

export type TerminalTone = keyof typeof TERMINAL_TONES
export type TerminalBorder = keyof typeof TERMINAL_BORDERS
export type TerminalSpinnerType = keyof typeof TERMINAL_SPINNERS
export type TerminalBarStyle = keyof typeof TERMINAL_BARS
export type TerminalStatus = keyof typeof STATUS_SYMBOLS

export type TerminalBarDatum = { label: string; value: number }
