import { useEffect, useLayoutEffect, useRef } from 'react'

import { cn } from '@/lib/utils'

import { RULER_TICKS } from './blob-card-rail.constants'
import type { BlobCardRailItemProps, BlobCardRailProps } from './blob-card-rail.types'

/**
 * A sideways-scrolling rail of cards with a tick ruler above it; the outlined box in the
 * ruler is the stretch in view. Scroll it with a trackpad, the wheel, the scroll bar or,
 * once focused, the arrow keys.
 */
export function BlobCardRail({
  label = 'Cards',
  ticks = RULER_TICKS,
  className,
  children,
  ...props
}: BlobCardRailProps) {
  const scrollerRef = useRef<HTMLDivElement>(null)
  const windowRef = useRef<HTMLSpanElement>(null)

  // the ruler box follows the scroll position; written straight to the DOM, no re-render
  useLayoutEffect(() => {
    const scroller = scrollerRef.current
    const box = windowRef.current
    if (!scroller || !box) return
    const sync = () => {
      const total = scroller.scrollWidth || 1
      box.style.width = `${(scroller.clientWidth / total) * 100}%`
      box.style.left = `${(scroller.scrollLeft / total) * 100}%`
    }
    sync()
    scroller.addEventListener('scroll', sync, { passive: true })
    const observer = new ResizeObserver(sync)
    observer.observe(scroller)
    return () => {
      scroller.removeEventListener('scroll', sync)
      observer.disconnect()
    }
  }, [])

  // a vertical wheel scrolls the rail sideways while it can still move that way
  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller) return
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return
      const max = scroller.scrollWidth - scroller.clientWidth
      const atEdge =
        (event.deltaY < 0 && scroller.scrollLeft <= 0) ||
        (event.deltaY > 0 && scroller.scrollLeft >= max - 1)
      if (atEdge) return
      event.preventDefault()
      scroller.scrollLeft += event.deltaY * (event.deltaMode === 1 ? 40 : 1)
    }
    scroller.addEventListener('wheel', onWheel, { passive: false })
    return () => scroller.removeEventListener('wheel', onWheel)
  }, [])

  return (
    <section
      data-slot="blob-card-rail"
      aria-label={label}
      className={cn('relative flex w-full flex-col bg-[#e9e9e9] font-sans text-[#111]', className)}
      {...props}
    >
      <div aria-hidden className="relative mx-auto mt-6 mb-8 flex h-4 w-48 items-stretch justify-between">
        {Array.from({ length: ticks }, (_, i) => (
          <span key={i} className="w-px bg-[#8a8a8a]" />
        ))}
        <span ref={windowRef} className="absolute inset-y-0 border border-[#6f6f6f] bg-[#e9e9e9]/70" />
      </div>

      <div
        ref={scrollerRef}
        role="region"
        aria-label={`${label}, scrolls sideways`}
        tabIndex={0}
        className="flex h-[27rem] snap-x snap-proximity gap-6 overflow-x-auto overscroll-x-contain px-[max(1.5rem,8vw)] pb-8 outline-none [scrollbar-width:thin] focus-visible:ring-2 focus-visible:ring-black/30 focus-visible:ring-inset"
      >
        {children}
      </div>
    </section>
  )
}

/** One stop on the rail: a small grey caption above a white card. */
export function BlobCardRailItem({
  title,
  width = 28,
  className,
  style,
  children,
  ...props
}: BlobCardRailItemProps) {
  return (
    <div
      data-slot="blob-card-rail-item"
      className="flex shrink-0 snap-start flex-col"
      style={{ width: `${width}rem` }}
    >
      <p className="m-0 mb-2 h-4 truncate text-xs text-[#6b6b6b]">{title}</p>
      <div
        className={cn('relative min-h-0 flex-1 overflow-hidden bg-white [container-type:inline-size]', className)}
        style={style}
        {...props}
      >
        {children}
      </div>
    </div>
  )
}
