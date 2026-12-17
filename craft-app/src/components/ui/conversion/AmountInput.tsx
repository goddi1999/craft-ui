import { useState } from 'react'

import { cn } from '@/lib/utils'

import { toNumber } from './conversion.utils'

type AmountInputProps = {
  label: string
  value: number
  /** How the value is written while nobody types in it. */
  format: (value: number) => string
  onValueChange: (value: number) => void
  className?: string
}

/** A number that may be half typed: the text stays as it is until the field is left. */
export function AmountInput({ label, value, format, onValueChange, className }: AmountInputProps) {
  const [draft, setDraft] = useState<string>()

  const handleChange = (text: string) => {
    setDraft(text)
    const next = toNumber(text)
    if (next !== undefined) onValueChange(next)
  }

  return (
    <input
      type="text"
      inputMode="decimal"
      aria-label={label}
      aria-invalid={draft !== undefined && toNumber(draft) === undefined}
      value={draft ?? format(value).replaceAll(',', '')}
      className={cn('min-w-0 bg-transparent tabular-nums outline-none', className)}
      onChange={(event) => handleChange(event.target.value)}
      onBlur={() => setDraft(undefined)}
    />
  )
}
