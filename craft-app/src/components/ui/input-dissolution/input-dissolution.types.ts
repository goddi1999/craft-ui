import type { KeyboardEvent, Ref } from 'react'

import type { ACCENT_TOKENS } from './input-dissolution.constants'

export type InputDissolutionNoise = 'fractalNoise' | 'turbulence'

/** A theme accent token (`--oklch-*` in index.css). */
export type InputDissolutionAccent = (typeof ACCENT_TOKENS)[number]

/** What a correct submit plays: the noise dissolve, a lift with an elastic settle, or nothing: the text stays. */
export type InputDissolutionEffect = 'dissolve' | 'bounce' | 'keep'

/** field: the standalone email field with its submit button. inline: fills its container and takes the surrounding font, for a word inside a sentence. */
export type InputDissolutionLayout = 'field' | 'inline'

/** Drive the field from outside. */
export type InputDissolutionHandle = {
  /** Dissolves whatever is in the field, then clears it. Resolves once it is empty. */
  dissolve: () => Promise<void>
  focus: () => void
  /** Submits the field, for a button outside it. */
  submit: () => void
}

export type InputDissolutionProps = {
  /** @default 'field' */
  layout?: InputDissolutionLayout
  /** @default 'email' */
  type?: 'email' | 'text'
  /** A text area that grows with its text: Enter sends, Shift+Enter starts a new line. @default false */
  multiline?: boolean
  /** Controlled text. */
  value?: string
  /** Text the field starts with. @default '' */
  defaultValue?: string
  onValueChange?: (value: string) => void
  onKeyDown?: (event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) => void
  /** Controlled invalid state: tints the underline and sets `aria-invalid`. @default from the last submit */
  invalid?: boolean
  /** Placeholder shown in the empty field. @default 'rockstar@ui.dev' */
  placeholder?: string
  /** Accessible name for the email field. @default 'Email address' */
  label?: string
  /** Submit button text, rendered as `[LABEL]`. `null` leaves the button out. @default 'Enlist' */
  submitLabel?: string | null
  /** Called with the email when a valid value is submitted, before its effect plays. */
  onSubmit?: (value: string) => void
  /** Correct: dissolve the text, bounce and clear it, or keep it. @default 'dissolve' */
  effect?: InputDissolutionEffect
  /** Wrong: a small shake. Off: only the invalid state shows. @default true */
  shake?: boolean
  /** Decides what counts as correct. @default the field's own email check */
  validate?: (value: string) => boolean
  /** Dissolve right-to-left instead of left-to-right. @default false */
  rtl?: boolean
  /** Seconds the dissolve sweep takes. @default 2 */
  speed?: number
  /** Run the text copy through the blur + displacement filter. @default true */
  filtered?: boolean
  /** Freeze the sweep and drive it from `progress` instead. @default false */
  debug?: boolean
  /** In debug, tilt the stage and pull each pass apart in 3D. @default false */
  explode?: boolean
  /** Manual sweep position (0–100) used in debug. @default 0 */
  progress?: number
  /** Text colour. Any CSS colour. @default 'var(--foreground)' */
  color?: string
  /**
   * The block caret and the text selection. A theme token name (`'blue'`, `'pink'`, …) uses
   * that `--oklch-*` colour; anything else is taken as a CSS colour. @default '#ff1e1e'
   */
  accent?: InputDissolutionAccent | (string & {})
  /** A line under the field, darker while focused. Set `--idis-line` to colour it from outside. @default false */
  underline?: boolean
  /** Colour of the underline after a wrong submit. @default 'var(--destructive)' */
  invalidColor?: string
  /** feTurbulence base frequency — higher means finer grains. @default 1.8 */
  baseFrequency?: number
  /** feTurbulence octaves. @default 10 */
  numOctaves?: number
  /** feTurbulence seed. @default 1 */
  seed?: number
  /** feTurbulence noise type. @default 'fractalNoise' */
  noiseType?: InputDissolutionNoise
  /** feDisplacementMap scale — how far the grains scatter. @default 20 */
  displacementScale?: number
  className?: string
  ref?: Ref<InputDissolutionHandle>
}
