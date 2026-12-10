import type { ComponentProps, ReactNode } from 'react'

/** One thing a password must have. */
export type PasswordRule = {
  id: string
  label: string
  test: (password: string) => boolean
}

/** The limits a password is checked against. */
export type PasswordLimits = {
  /** What the checklist asks for. @default lowercase, uppercase, digits, symbols */
  rules?: readonly PasswordRule[]
  /** Fewest characters the checklist accepts. @default 8 */
  minLength?: number
  /** Most characters the checklist accepts. @default 40 */
  maxLength?: number
}

/** Add a name here and TypeScript asks for its component in PasswordMeter's VARIANTS. */
export type PasswordMeterVariant = 'bars' | 'checklist'

/** What every variant gets; each reads what it needs. */
export type PasswordVariantProps = Required<PasswordLimits> & {
  value: string
  /** Base for the ids of the variant's texts. */
  id: string
  hint: ReactNode
}

export type PasswordMeterProps = Omit<ComponentProps<'div'>, 'children'> &
  PasswordLimits & {
    /** The password to judge. */
    value: string
    /** bars: four strength bars and a word. checklist: a length bar and a tick per rule. @default 'bars' */
    variant?: PasswordMeterVariant
    /** The rules in words, under the bars. @default '8+ chars, a number (0–9), a symbol (@&$!#?)' */
    hint?: ReactNode
  }
