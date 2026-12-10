import { useReducedMotion } from 'motion/react'
import { useId, useState, type ChangeEvent } from 'react'

import { PasswordMeter } from '@/components/ui/password-meter'
import { cn } from '@/lib/utils'

import type { PasswordStrengthProps } from './password-strength.types'
import { EyeToggle } from './password-strength-parts'

/**
 * A password field with an eye that draws its own slash, and a PasswordMeter under it: strength
 * bars or a checklist.
 */
export function PasswordStrength({
  value: valueProp,
  defaultValue = '',
  onValueChange,
  visible: visibleProp,
  defaultVisible = false,
  onVisibleChange,
  label = 'Password',
  variant,
  rules,
  minLength,
  maxLength,
  hint,
  className,
  id,
  onChange,
  ...props
}: PasswordStrengthProps) {
  const [innerValue, setInnerValue] = useState(defaultValue)
  const [innerVisible, setInnerVisible] = useState(defaultVisible)
  const value = valueProp ?? innerValue
  const visible = visibleProp ?? innerVisible
  const reduced = useReducedMotion() === true
  const autoId = useId()
  const inputId = id ?? autoId
  const meterId = `${inputId}-meter`

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event)
    if (valueProp === undefined) setInnerValue(event.target.value)
    onValueChange?.(event.target.value)
  }

  const handleToggle = () => {
    const next = !visible
    if (visibleProp === undefined) setInnerVisible(next)
    onVisibleChange?.(next)
  }

  return (
    <div data-slot="password-strength" className={cn('w-full max-w-80', className)}>
      <label htmlFor={inputId} className="mb-2 ml-1 block text-[13px] text-muted-foreground">
        {label}
      </label>
      <div className="flex h-[52px] items-center rounded-2xl bg-muted pr-1.5 pl-4 has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-ring">
        <input
          autoComplete="new-password"
          spellCheck={false}
          {...props}
          id={inputId}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={handleChange}
          aria-describedby={meterId}
          className="min-w-0 flex-1 bg-transparent text-base tracking-[0.04em] text-foreground outline-none"
        />
        <EyeToggle visible={visible} controls={inputId} reduced={reduced} onToggle={handleToggle} />
      </div>
      <PasswordMeter
        id={meterId}
        value={value}
        variant={variant}
        rules={rules}
        minLength={minLength}
        maxLength={maxLength}
        hint={hint}
        className={variant === 'checklist' ? 'mt-5' : 'mt-3'}
      />
    </div>
  )
}
