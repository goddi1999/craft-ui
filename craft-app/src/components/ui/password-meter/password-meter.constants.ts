import type { PasswordRule } from './password-meter.types'

// --spring-soft: each bar's width
export const BAR_SPRING = { type: 'spring', stiffness: 260, damping: 24, mass: 1 } as const
// pass.js, no token: the strength word rising in
export const WORD_SPRING = { type: 'spring', stiffness: 300, damping: 24, mass: 1 } as const

// pass.js: each bar starts a beat after the one before
export const BAR_STAGGER_MS = 60
// a bar may overshoot a little past full, the track clips it
export const BAR_OVERSHOOT = 1.05
// px the word rises from
export const WORD_RISE = 6

export const WORDS = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'] as const

// one bar per point of score; all filled bars share the colour of the current score.
// --red maps to destructive. orange, yellow and green have no shadcn token so they stay fixed;
// the word gets the source's darker light-mode text shades so it reads on a light card
export const LEVELS = [
  { bar: 'bg-destructive', text: 'text-destructive' },
  { bar: 'bg-[#ff9f0a]', text: 'text-[#c2660a] dark:text-[#ff9f0a]' },
  { bar: 'bg-[#ffd23f]', text: 'text-[#a16207] dark:text-[#ffd23f]' },
  { bar: 'bg-[#34d17a]', text: 'text-[#15803d] dark:text-[#34d17a]' },
] as const

export const DEFAULT_HINT = '8+ chars, a number (0–9), a symbol (@&$!#?)'
export const MIN_LENGTH = 8
export const MAX_LENGTH = 40

export const PASSWORD_RULES: readonly PasswordRule[] = [
  { id: 'lowercase', label: 'Lowercase letters (a–z)', test: (password) => /[a-z]/.test(password) },
  { id: 'uppercase', label: 'Uppercase letters (A–Z)', test: (password) => /[A-Z]/.test(password) },
  { id: 'digits', label: 'Digits (0–9)', test: (password) => /\d/.test(password) },
  {
    id: 'symbols',
    label: 'Symbols (@&$!#?)',
    test: (password) => /[^A-Za-z0-9\s]/.test(password),
  },
]
