import type { PasswordVariantProps } from './password-meter.types'
import { checkPassword } from './password-meter.utils'
import { LengthBar, RuleRow } from './password-meter-parts'

/** A bar for the length and a box per rule, each ticking itself as the password meets it. */
export function PasswordChecklist({ value, rules, minLength, maxLength }: PasswordVariantProps) {
  const check = checkPassword(value, { rules, minLength, maxLength })
  const met = check.rules.filter((rule) => rule.met).length

  return (
    <div className="text-sm">
      <LengthBar length={value.length} min={minLength} max={maxLength} />
      <ul className="mt-4 space-y-2 border-t pt-4">
        {check.rules.map((rule) => (
          <RuleRow key={rule.id} label={rule.label} met={rule.met} />
        ))}
      </ul>
      <p aria-live="polite" className="sr-only">
        {check.valid ? 'Password is valid' : `${met} of ${check.rules.length} rules met`}
      </p>
    </div>
  )
}
