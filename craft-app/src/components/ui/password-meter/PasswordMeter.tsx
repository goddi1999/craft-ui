import { useId, type ComponentType } from 'react'

import { cn } from '@/lib/utils'

import { DEFAULT_HINT, MAX_LENGTH, MIN_LENGTH, PASSWORD_RULES } from './password-meter.constants'
import type {
  PasswordMeterProps,
  PasswordMeterVariant,
  PasswordVariantProps,
} from './password-meter.types'
import { PasswordBars } from './PasswordBars'
import { PasswordChecklist } from './PasswordChecklist'

// a new way to show a password's progress is one component and one line here
const VARIANTS: Record<PasswordMeterVariant, ComponentType<PasswordVariantProps>> = {
  bars: PasswordBars,
  checklist: PasswordChecklist,
}

/** Shows how a password is coming along. It holds no input: give it the value from any field. */
export function PasswordMeter({
  value,
  variant = 'bars',
  rules = PASSWORD_RULES,
  minLength = MIN_LENGTH,
  maxLength = MAX_LENGTH,
  hint = DEFAULT_HINT,
  id,
  className,
  ...props
}: PasswordMeterProps) {
  const autoId = useId()
  const meterId = id ?? autoId
  const Variant = VARIANTS[variant]

  return (
    <div
      {...props}
      id={meterId}
      data-slot="password-meter"
      data-variant={variant}
      className={cn('w-full [--meter-accent:#006875]', className)}
    >
      <Variant
        id={meterId}
        value={value}
        rules={rules}
        minLength={minLength}
        maxLength={maxLength}
        hint={hint}
      />
    </div>
  )
}
