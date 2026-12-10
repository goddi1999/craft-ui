import type { ComponentProps, ReactNode } from 'react'

import type { PasswordLimits, PasswordMeterVariant } from '@/components/ui/password-meter'

export type PasswordStrengthProps = Omit<
  ComponentProps<'input'>,
  'type' | 'value' | 'defaultValue' | 'children' | keyof PasswordLimits
> &
  PasswordLimits & {
    /** How the progress shows under the field. @default 'bars' */
    variant?: PasswordMeterVariant
    /** The password, when controlled. */
    value?: string
    /** The starting password, when uncontrolled. @default '' */
    defaultValue?: string
    onValueChange?: (value: string) => void
    /** Whether the password is shown as text, when controlled. */
    visible?: boolean
    /** Whether it starts shown, when uncontrolled. @default false */
    defaultVisible?: boolean
    onVisibleChange?: (visible: boolean) => void
    /** Label above the field. @default 'Password' */
    label?: ReactNode
    /** The rules in words, under the bars. @default '8+ chars, a number (0–9), a symbol (@&$!#?)' */
    hint?: ReactNode
  }
