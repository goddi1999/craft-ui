import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

type Options = {
  /**
   * Paths that reopen where they were left even when reached by a link (a push), not only by
   * the browser's back button, e.g. a list you return to with an "All examples" link.
   */
  rememberPaths?: readonly string[]
}

const STORAGE_KEY = 'scroll-memory'
/** How long to keep retrying a restore while the page grows into its height, in frames. */
const RESTORE_FRAMES = 40

type Positions = Record<string, number>

function readPositions(): Positions {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '{}') as Positions
  } catch {
    return {}
  }
}

function writePositions(positions: Positions) {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(positions))
  } catch {
    // Storage full or blocked: positions just won't survive a reload.
  }
}

/** Scrolls to `top` once the page is tall enough to reach it, giving lazy content a moment. */
function restoreTo(top: number) {
  let frame = 0
  let handle = 0
  const attempt = () => {
    const reachable = document.documentElement.scrollHeight - window.innerHeight
    window.scrollTo({ top: Math.min(top, reachable), behavior: 'instant' })
    frame += 1
    if (reachable < top && frame < RESTORE_FRAMES) handle = requestAnimationFrame(attempt)
  }
  attempt()
  return () => cancelAnimationFrame(handle)
}

/**
 * Window scroll memory for a BrowserRouter app (React Router's own ScrollRestoration needs a
 * data router). Back and forward return to the exact spot of that history entry; `rememberPaths`
 * also return to their last spot when reached by a link; every other navigation starts at the top.
 */
export function useScrollMemory({ rememberPaths = [] }: Options = {}) {
  const location = useLocation()
  const navigationType = useNavigationType()
  // The entry whose scroll may be recorded. Switched before the new page scrolls, so the
  // previous page's listener can't record the new page's jump to the top as its own.
  const activeKeyRef = useRef(location.key)

  useEffect(() => {
    const previous = window.history.scrollRestoration
    window.history.scrollRestoration = 'manual'
    return () => {
      window.history.scrollRestoration = previous
    }
  }, [])

  // Record this entry's position (by history key and by path) as the reader scrolls.
  useEffect(() => {
    let pending = 0
    const isActive = () => activeKeyRef.current === location.key
    const save = () => {
      pending = 0
      if (!isActive()) return
      const positions = readPositions()
      positions[`key:${location.key}`] = window.scrollY
      positions[`path:${location.pathname}`] = window.scrollY
      writePositions(positions)
    }
    const handleScroll = () => {
      if (isActive() && !pending) pending = requestAnimationFrame(save)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', handleScroll)
      if (pending) cancelAnimationFrame(pending)
    }
  }, [location.key, location.pathname])

  // Before paint, so a new page never flashes at the old page's scroll position.
  useLayoutEffect(() => {
    activeKeyRef.current = location.key
    const positions = readPositions()
    if (navigationType === 'POP') {
      const saved = positions[`key:${location.key}`] ?? positions[`path:${location.pathname}`]
      return restoreTo(saved ?? 0)
    }
    if (rememberPaths.includes(location.pathname)) {
      return restoreTo(positions[`path:${location.pathname}`] ?? 0)
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
    // rememberPaths is configuration; re-running on its identity would restore mid-page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key, location.pathname, navigationType])
}
