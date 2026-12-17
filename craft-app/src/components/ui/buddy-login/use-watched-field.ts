import { useEffect, useState, type FocusEvent, type FormEvent } from 'react'

import type { GazePoint } from '@/components/ui/buddy-avatar'

import { endOfText } from './buddy-login.utils'

type Watched = { field: HTMLInputElement; at: GazePoint }

const isField = (target: EventTarget): target is HTMLInputElement =>
  target instanceof HTMLInputElement

/** The field someone is in and where its text ends, kept right while typing and scrolling. */
export function useWatchedField() {
  const [watched, setWatched] = useState<Watched>()
  const field = watched?.field

  useEffect(() => {
    if (!field) return
    const handleMove = () => setWatched({ field, at: endOfText(field) })
    window.addEventListener('scroll', handleMove, { passive: true, capture: true })
    window.addEventListener('resize', handleMove)
    return () => {
      window.removeEventListener('scroll', handleMove, { capture: true })
      window.removeEventListener('resize', handleMove)
    }
  }, [field])

  const watch = ({ target }: FocusEvent | FormEvent) => {
    if (isField(target)) setWatched({ field: target, at: endOfText(target) })
  }

  return {
    watched,
    /** For the element around the fields. */
    handlers: { onFocus: watch, onInput: watch, onBlur: () => setWatched(undefined) },
  }
}
