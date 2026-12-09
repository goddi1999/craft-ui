import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import {
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from 'react'

import { cn } from '@/lib/utils'

import {
  STACK_FLY_MS,
  STACK_STAGGER_MAX,
  STACK_STAGGER_MS,
  SWIPE_DISTANCE,
  SWIPE_VELOCITY,
  VIEWER_EASE,
} from './tunnel-gallery.constants'
import { cardSize, deckPose, poseFrom } from './tunnel-gallery.search'
import type { TunnelGalleryItem } from './tunnel-gallery.types'

/** A screen a card flew out of: its index, and where it is now in stage px. */
export type StackSource = {
  index: number
  rect: { left: number; top: number; width: number; height: number }
}

type TunnelStackProps = {
  id: number
  items: readonly TunnelGalleryItem[]
  /** Width over height of each item's screen, by item id. */
  ratios: ReadonlyMap<string, number>
  stage: { width: number; height: number }
  leaving: boolean
  reduced: boolean
  /** Finds a visible screen showing `item`, skipping `taken`. */
  locate: (item: TunnelGalleryItem, taken: ReadonlySet<number>) => StackSource | null
  /** Where screen `index` is now, for the flight back. */
  rectOf: (index: number) => StackSource['rect'] | null
  onClaim: (id: number, screens: number[]) => void
  onLeft: (id: number) => void
  onDismiss: () => void
}

const EASE_OUT = 'cubic-bezier(0.23, 1, 0.32, 1)'

/**
 * The search results as a stack in the middle of the corridor. Each match flies out of its screen
 * on an S-curve, one after another, and lands in the pile; the top card swipes left for the next
 * and right for the one before. When the search clears, every card flies back to its own screen.
 */
export function TunnelStack({
  id,
  items,
  ratios,
  stage,
  leaving,
  reduced,
  locate,
  rectOf,
  onClaim,
  onLeft,
  onDismiss,
}: TunnelStackProps) {
  const [active, setActive] = useState(0)
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const sources = useRef<(StackSource | null)[]>([])
  const drag = useRef<null | { id: number; x: number; t: number; dx: number; v: number }>(null)
  const [dragging, setDragging] = useState(false)

  const sizes = items.map((item) => cardSize(ratios.get(item.id) ?? 16 / 10, stage))
  const findSources = useEffectEvent(() => {
    const taken = new Set<number>()
    sources.current = items.map((item) => {
      const found = locate(item, taken)
      if (found) taken.add(found.index)
      return found
    })
    onClaim(id, [...taken])
  })

  // arrive: out of each screen (or up from the far end) into the pile
  useLayoutEffect(() => {
    findSources()
    cards.current.forEach((el, index) => {
      if (!el) return
      const source = sources.current[index]
      const pose = deckPose(index, stage.width)
      const delay = Math.min(index, STACK_STAGGER_MAX) * STACK_STAGGER_MS
      if (reduced) {
        el.animate([{ opacity: 0 }, { opacity: pose.opacity }], {
          duration: 160,
          delay,
          fill: 'backwards',
        })
        return
      }
      const from = source
        ? { transform: poseFrom(source.rect, sizes[index], stage), opacity: 1 }
        : { transform: 'translate3d(0, -40px, 0) scale(0.35)', opacity: 0 }
      el.animate([from, pose], {
        duration: STACK_FLY_MS,
        delay,
        easing: VIEWER_EASE,
        fill: 'backwards',
      })
    })
    // runs once, when the stack mounts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const finishLeaving = useEffectEvent(() => onLeft(id))

  // leave: every card back to its screen, last in first out
  useLayoutEffect(() => {
    if (!leaving) return
    const flights = cards.current.map((el, index) => {
      if (!el) return null
      const source = sources.current[index]
      const rect = source ? rectOf(source.index) : null
      const delay = Math.min(items.length - 1 - index, STACK_STAGGER_MAX) * (STACK_STAGGER_MS * 0.6)
      const to =
        rect && !reduced
          ? { transform: poseFrom(rect, sizes[index], stage), opacity: 1 }
          : { transform: 'translate3d(0, -40px, 0) scale(0.35)', opacity: 0 }
      return el.animate([to], {
        duration: reduced ? 160 : STACK_FLY_MS * 0.85,
        delay: reduced ? 0 : delay,
        easing: VIEWER_EASE,
        fill: 'forwards',
      }).finished
    })
    let cancelled = false
    Promise.allSettled(flights).then(() => {
      if (!cancelled) finishLeaving()
    })
    return () => {
      cancelled = true
    }
    // the sizes and stage at the moment the search cleared
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaving])

  const go = (next: number) => setActive(Math.max(0, Math.min(items.length - 1, next)))

  /** The top card's transform, written straight to the DOM while it follows the finger. */
  const setTopTransform = (transform: string) => {
    const top = cards.current[active]
    if (top) top.style.transform = transform
  }

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    // the corridor must not walk while a card is being swiped
    event.stopPropagation()
    if (leaving || event.button !== 0 || drag.current) return
    drag.current = { id: event.pointerId, x: event.clientX, t: event.timeStamp, dx: 0, v: 0 }
    event.currentTarget.setPointerCapture(event.pointerId)
    setDragging(true)
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (!state || state.id !== event.pointerId) return
    const dx = event.clientX - state.x
    const dt = Math.max(1, event.timeStamp - state.t)
    state.v = (dx - state.dx) / dt
    state.dx = dx
    state.t = event.timeStamp
    // past the ends the card follows less and less
    const atEnd = (dx < 0 && active === items.length - 1) || (dx > 0 && active === 0)
    const x = atEnd ? dx / (1 + Math.abs(dx) / 80) : dx
    setTopTransform(`translate3d(${x}px, 0, 0) rotate(${x * 0.04}deg)`)
  }

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (!state || state.id !== event.pointerId) return
    drag.current = null
    setDragging(false)
    const width = sizes[active]?.width ?? 1
    const far = Math.abs(state.dx) > width * SWIPE_DISTANCE
    const fast = Math.abs(state.v) > SWIPE_VELOCITY
    // back to its pose; if the swipe wins, the next render moves it on from there
    setTopTransform(deckPose(0, stage.width).transform)
    if (far || fast) {
      if (state.dx < 0) go(active + 1)
      else go(active - 1)
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') go(active + 1)
    else if (event.key === 'ArrowLeft') go(active - 1)
    else if (event.key === 'Escape') onDismiss()
    else return
    event.preventDefault()
    event.stopPropagation()
  }

  const current = items[active]

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Search results"
      onKeyDown={handleKeyDown}
      onPointerDown={(event) => event.stopPropagation()}
      className={cn('absolute inset-0 z-10', leaving && 'pointer-events-none')}
    >
      {items.map((item, index) => {
        const k = index - active
        const pose = deckPose(k, stage.width)
        const size = sizes[index]
        const isTop = k === 0
        return (
          <div
            key={item.id}
            ref={(el) => {
              cards.current[index] = el
            }}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${items.length}: ${item.title}`}
            aria-hidden={!isTop}
            onPointerDown={isTop ? handlePointerDown : undefined}
            onPointerMove={isTop ? handlePointerMove : undefined}
            onPointerUp={isTop ? handlePointerUp : undefined}
            onPointerCancel={isTop ? handlePointerUp : undefined}
            onClick={k > 0 ? () => go(index) : undefined}
            className={cn(
              'absolute top-1/2 left-1/2 overflow-hidden rounded-xl bg-neutral-950 shadow-[0_24px_60px_-20px_rgb(0_0_0/0.9),0_0_60px_-12px_rgb(200_215_255/0.35)] ring-1 ring-white/15 select-none',
              isTop ? 'cursor-grab touch-none active:cursor-grabbing' : 'cursor-pointer',
              k < 0 && 'pointer-events-none',
            )}
            style={{
              width: size.width,
              height: size.height,
              marginLeft: -size.width / 2,
              marginTop: -size.height / 2,
              zIndex: items.length - Math.abs(k),
              transform: pose.transform,
              opacity: pose.opacity,
              transition:
                (dragging && isTop) || reduced
                  ? 'opacity 160ms ease'
                  : `transform 380ms ${EASE_OUT}, opacity 240ms ${EASE_OUT}`,
            }}
          >
            <img
              src={item.src}
              alt=""
              draggable={false}
              className="pointer-events-none size-full object-cover"
            />
          </div>
        )
      })}

      {/* caption, counter and controls under the pile */}
      <div
        className={cn(
          'absolute inset-x-0 flex flex-col items-center gap-2 transition-opacity duration-200',
          leaving && 'opacity-0',
        )}
        style={{ top: `calc(50% + ${(sizes[0]?.height ?? 0) / 2 + 22}px)` }}
      >
        <p aria-live="polite" className="max-w-[80%] truncate text-sm font-semibold text-white">
          {current?.title}
        </p>
        <div className="flex items-center gap-1.5">
          <StackButton label="Previous" disabled={active === 0} onClick={() => go(active - 1)}>
            <ChevronLeft className="size-4" aria-hidden />
          </StackButton>
          <span className="min-w-14 text-center font-mono text-xs text-white/70 tabular-nums">
            {active + 1} / {items.length}
          </span>
          <StackButton
            label="Next"
            disabled={active === items.length - 1}
            onClick={() => go(active + 1)}
          >
            <ChevronRight className="size-4" aria-hidden />
          </StackButton>
          <StackButton label="Close results" onClick={onDismiss}>
            <X className="size-4" aria-hidden />
          </StackButton>
        </div>
      </div>
    </div>
  )
}

function StackButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string
  disabled?: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-8 place-items-center rounded-full bg-white/10 text-white backdrop-blur-md outline-none transition-[background-color,scale,opacity] duration-150 ease-out hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-white active:scale-[0.94] disabled:opacity-30"
    >
      {children}
    </button>
  )
}
