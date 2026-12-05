import { useCallback, useLayoutEffect, useRef, useState } from 'react'

type Updater<T> = T | ((previous: T) => T)

/**
 * State that is controlled when `value` is passed and uncontrolled otherwise.
 * Accepts updater functions, which chain correctly even before the parent
 * re-renders with the new value.
 */
export function useControllableState<T>(
  value: T | undefined,
  defaultValue: T,
  onChange: ((next: T) => void) | undefined,
) {
  const [inner, setInner] = useState(defaultValue)
  const controlled = value !== undefined
  const current = controlled ? value : inner

  const latest = useRef({ current, onChange })
  useLayoutEffect(() => {
    latest.current = { current, onChange }
  })

  const set = useCallback(
    (update: Updater<T>) => {
      const previous = latest.current.current
      const next = typeof update === 'function' ? (update as (previous: T) => T)(previous) : update
      if (Object.is(next, previous)) return
      latest.current.current = next
      if (!controlled) setInner(next)
      latest.current.onChange?.(next)
    },
    [controlled],
  )

  return [current, set] as const
}
