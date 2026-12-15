import { useState } from 'react'

type UseFieldValueOptions = {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

/** The field's text: the caller's when `value` is given, its own otherwise. */
export function useFieldValue({ value, defaultValue = '', onValueChange }: UseFieldValueOptions) {
  const [inner, setInner] = useState(defaultValue)

  const setValue = (next: string) => {
    setInner(next)
    onValueChange?.(next)
  }

  return [value ?? inner, setValue] as const
}
