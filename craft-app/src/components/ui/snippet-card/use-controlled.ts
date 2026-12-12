import { useState } from 'react'

/** A value that is controlled when `value` is given, and kept here when it is not. */
export function useControlled<T>(value: T | undefined, fallback: T, onChange?: (next: T) => void) {
  const [inner, setInner] = useState(fallback)
  const current = value === undefined ? inner : value
  const set = (next: T) => {
    if (value === undefined) setInner(next)
    onChange?.(next)
  }
  return [current, set] as const
}
