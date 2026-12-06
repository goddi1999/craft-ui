import { useLayoutEffect, useRef, useState } from 'react'

const PROBE_CHARS = 20

/**
 * Width of one monospace column in px, measured in the real font (and again once web fonts
 * load). Attach `probe` to a hidden span holding `PROBE_TEXT`.
 */
export function useCharWidth(fontSize: number, fontFamily: string) {
  const probe = useRef<HTMLSpanElement>(null)
  const [width, setWidth] = useState(fontSize * 0.6)

  useLayoutEffect(() => {
    const measure = () => {
      const el = probe.current
      if (el) setWidth(el.getBoundingClientRect().width / PROBE_CHARS)
    }
    measure()
    let alive = true
    document.fonts?.ready.then(() => alive && measure())
    return () => {
      alive = false
    }
  }, [fontSize, fontFamily])

  return [width, probe] as const
}

export const PROBE_TEXT = '0'.repeat(PROBE_CHARS)
