import { useEffect, useRef, useState } from 'react'

type Options = {
  hasMore: boolean
  loadAhead: number
  onLoadMore?: () => void | Promise<void>
}

/**
 * Watches a sentinel after the last card and asks for the next page once it comes within
 * `loadAhead` px of view, one request at a time. After each page lands the sentinel is observed
 * afresh, so a feed still shorter than the viewport keeps asking until it fills it.
 */
export function useInfiniteLoad({ hasMore, loadAhead, onLoadMore }: Options) {
  const sentinelRef = useRef<HTMLDivElement>(null)
  const [loading, setLoading] = useState(false)
  // Bumped when a page lands, to re-create the observer (its first callback reports the
  // sentinel's current state even if it never left view).
  const [round, setRound] = useState(0)
  const loadRef = useRef(onLoadMore)
  const busyRef = useRef(false)

  useEffect(() => {
    loadRef.current = onLoadMore
  })

  useEffect(() => {
    const sentinel = sentinelRef.current
    if (!sentinel || !hasMore) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        const load = loadRef.current
        if (!entry.isIntersecting || busyRef.current || !load) return
        busyRef.current = true
        setLoading(true)
        Promise.resolve(load()).finally(() => {
          busyRef.current = false
          setLoading(false)
          setRound((current) => current + 1)
        })
      },
      { rootMargin: `0px 0px ${loadAhead}px 0px` },
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, loadAhead, round])

  return { sentinelRef, loading: loading && hasMore }
}
