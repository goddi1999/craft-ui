import { GalleryHorizontalEnd, X } from 'lucide-react'
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion } from 'motion/react'
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type WheelEvent,
} from 'react'

import { cn } from '@/lib/utils'

import {
  CARD_GAP,
  CONTROL,
  DRAG_SLOP,
  EDGE_RESIST,
  FEELS,
  FLING,
  GROUND,
  ICON_SWAP,
  PAGE_GAP,
  PAGE_SWIPE,
  SURFACES,
  TINTS,
  WHEEL,
  WHEEL_COOLDOWN_MS,
  WHEEL_SETTLE_MS,
  WHEEL_STEP,
} from './history-overview.constants'
import type { HistoryOverviewProps } from './history-overview.types'
import { EdgeTurn, HistoryCard } from './history-overview-parts'

/**
 * Pages you have visited, as one zoomable strip. On a page, the button at the bottom zooms out
 * to every page side by side; drag, scroll or arrow through them, then pick one and it zooms
 * back up to fill the screen. On a page, swipe, scroll sideways or use the edge arrows to turn
 * to the page before or after without leaving it.
 */
export function HistoryOverview({
  pages,
  current: currentProp,
  defaultCurrent,
  onCurrentChange,
  overviewScale = 0.42,
  surface = 'auto',
  tint = 'none',
  feel = 'smooth',
  style,
  className,
  ...props
}: HistoryOverviewProps) {
  const reduced = useReducedMotion() ?? false
  const stage = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [inner, setInner] = useState(() => {
    const found = pages.findIndex((page) => page.id === defaultCurrent)
    return found >= 0 ? found : pages.length - 1
  })
  const controlled = currentProp ? pages.findIndex((page) => page.id === currentProp) : -1
  const current = controlled >= 0 ? controlled : Math.min(inner, pages.length - 1)

  const [overview, setOverview] = useState(false)
  const [dragging, setDragging] = useState(false)
  const zoom = useMotionValue(0)
  const focus = useMotionValue(current)
  const drag = useRef({ id: -1, x: 0, from: 0, moved: false, last: 0, time: 0, velocity: 0 })
  const wheelTimer = useRef(0)
  const wheelPage = useRef({ sum: 0, until: 0 })

  useLayoutEffect(() => {
    const node = stage.current
    if (!node) return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSize({ width, height })
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  // a controlled change from outside slides to that page
  useLayoutEffect(() => {
    if (!overview && Math.round(focus.get()) !== current) {
      animate(focus, current, reduced ? { duration: 0 } : FEELS[feel].turn)
    }
  }, [current, overview, focus, reduced, feel])

  const focusCard = (index: number) => {
    const cards = stage.current?.querySelectorAll<HTMLButtonElement>(
      '[data-slot="history-card-open"]',
    )
    cards?.[index]?.focus({ preventScroll: true })
  }

  // keep keyboard focus with the view: the centred card in the strip, the strip button on a page
  const toggle = useRef<HTMLButtonElement>(null)
  const wasOverview = useRef(false)
  useEffect(() => {
    if (overview) {
      focusCard(current)
    } else if (wasOverview.current) {
      toggle.current?.focus({ preventScroll: true })
    }
    wasOverview.current = overview
  }, [overview, current])

  const springs = FEELS[feel]
  const motionFor = (spring: (typeof springs)['snap']) => (reduced ? { duration: 0 } : spring)
  // distance between neighbours in the strip, or between full pages
  const spacing = overview ? size.width * overviewScale + CARD_GAP : size.width + PAGE_GAP
  const clampIndex = (value: number) => Math.min(pages.length - 1, Math.max(0, value))

  const choose = (index: number) => {
    setInner(index)
    onCurrentChange?.(pages[index].id)
  }

  const showOverview = () => {
    setOverview(true)
    focus.set(current)
    animate(zoom, 1, motionFor(springs.zoomOut))
  }

  const open = (index: number) => {
    setOverview(false)
    choose(index)
    animate(focus, index, motionFor(springs.open))
    animate(zoom, 0, motionFor(springs.open))
  }

  const step = (by: number) => {
    const next = clampIndex(current + by)
    if (next === current) return
    choose(next)
    animate(focus, next, motionFor(springs.turn))
  }

  const settle = (target: number) =>
    animate(focus, clampIndex(Math.round(target)), motionFor(springs.snap))

  // the first and last page give a little past the edge instead of stopping dead
  const resist = (value: number) => {
    const max = pages.length - 1
    if (value < 0) return value * EDGE_RESIST
    if (value > max) return max + (value - max) * EDGE_RESIST
    return value
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || pages.length < 2) return
    focus.stop()
    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      from: focus.get(),
      moved: false,
      last: event.clientX,
      time: event.timeStamp,
      velocity: 0,
    }
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (event.pointerId !== state.id || spacing <= 0) return
    const dx = event.clientX - state.x
    if (!state.moved && Math.abs(dx) > DRAG_SLOP) {
      state.moved = true
      setDragging(true)
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    if (!state.moved) return
    const dt = Math.max(1, event.timeStamp - state.time)
    state.velocity = (event.clientX - state.last) / dt
    state.last = event.clientX
    state.time = event.timeStamp
    const raw = state.from - dx / spacing
    focus.set(overview ? raw : resist(raw))
  }

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const state = drag.current
    if (event.pointerId !== state.id) return
    state.id = -1
    if (!state.moved) return
    setDragging(false)
    // a fling carries on in the direction it was thrown
    const thrown = focus.get() - (state.velocity * 1000 * FLING) / spacing
    if (overview) {
      settle(thrown)
      return
    }
    // a page turns one at a time: far enough, or flicked, and it commits; otherwise it springs back
    const away = thrown - state.from
    const next = clampIndex(state.from + (Math.abs(away) > PAGE_SWIPE ? Math.sign(away) : 0))
    if (next !== current) choose(next)
    animate(focus, next, motionFor(springs.turn))
  }

  const onClickCapture = (event: MouseEvent) => {
    // a drag that ends over a card must not open it
    if (drag.current.moved) {
      event.stopPropagation()
      drag.current.moved = false
    }
  }

  const onWheel = (event: WheelEvent<HTMLDivElement>) => {
    if (spacing <= 0 || pages.length < 2) return
    if (!overview) {
      // sideways only, so the page around it still scrolls; one turn per gesture
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
      const state = wheelPage.current
      window.clearTimeout(wheelTimer.current)
      wheelTimer.current = window.setTimeout(() => (state.sum = 0), WHEEL_SETTLE_MS)
      if (event.timeStamp < state.until) return
      state.sum += event.deltaX
      if (Math.abs(state.sum) < WHEEL_STEP) return
      step(Math.sign(state.sum))
      state.sum = 0
      state.until = event.timeStamp + WHEEL_COOLDOWN_MS
      return
    }
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
    focus.stop()
    focus.set(Math.min(pages.length - 0.6, Math.max(-0.4, focus.get() + (delta / spacing) * WHEEL)))
    window.clearTimeout(wheelTimer.current)
    wheelTimer.current = window.setTimeout(() => settle(focus.get()), WHEEL_SETTLE_MS)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!overview) {
      // arrows turn the page, unless the key was meant for something inside it
      if (event.target instanceof HTMLElement && event.target.closest('[data-slot="history-page"]'))
        return
      if (event.key === 'ArrowRight') step(1)
      else if (event.key === 'ArrowLeft') step(-1)
      else return
      event.preventDefault()
      return
    }
    const at = clampIndex(Math.round(focus.get()))
    const move = (to: number) => {
      const target = clampIndex(to)
      settle(target)
      // focus follows the centred card, so Enter opens what you see
      focusCard(target)
    }
    if (event.key === 'ArrowRight') move(at + 1)
    else if (event.key === 'ArrowLeft') move(at - 1)
    else if (event.key === 'Home') move(0)
    else if (event.key === 'End') move(pages.length - 1)
    else if (event.key === 'Escape') open(current)
    else return
    event.preventDefault()
  }

  const fade =
    'pointer-events-none absolute inset-y-0 z-10 w-16 from-(--hv-surface) to-transparent sm:w-28'
  const geometry = { width: size.width, height: size.height, scale: overviewScale }

  return (
    <div
      data-slot="history-overview"
      data-overview={overview || undefined}
      data-surface={surface}
      data-feel={feel}
      className={cn(
        'group/history relative isolate overflow-hidden rounded-[18px]',
        SURFACES[surface],
        GROUND,
        className,
      )}
      style={tint === 'none' ? style : { ...style, ['--hv-tint' as string]: TINTS[tint] }}
      onKeyDown={onKeyDown}
      {...props}
    >
      <div
        ref={stage}
        role="region"
        aria-label={overview ? 'All pages' : pages[current]?.title}
        className={cn(
          'absolute inset-0 touch-pan-y',
          overview && 'cursor-grab active:cursor-grabbing',
          dragging && 'cursor-grabbing select-none [&_*]:pointer-events-none',
        )}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onClickCapture={onClickCapture}
        onWheel={onWheel}
      >
        {size.width > 0 &&
          pages.map((page, index) => (
            <HistoryCard
              key={page.id}
              page={page}
              index={index}
              zoom={zoom}
              focus={focus}
              geometry={geometry}
              overview={overview}
              current={index === current}
              onOpen={() => open(index)}
            />
          ))}
        {!overview && current > 0 && (
          <EdgeTurn side="left" label="Previous page" onTurn={() => step(-1)} />
        )}
        {!overview && current < pages.length - 1 && (
          <EdgeTurn side="right" label="Next page" onTurn={() => step(1)} />
        )}
      </div>

      <motion.div
        aria-hidden
        className={cn(fade, 'left-0 bg-linear-to-r')}
        style={{ opacity: zoom }}
      />
      <motion.div
        aria-hidden
        className={cn(fade, 'right-0 bg-linear-to-l')}
        style={{ opacity: zoom }}
      />

      {/* one button, two jobs: show every page, or go back to the one you were on (Escape too) */}
      <button
        ref={toggle}
        type="button"
        onClick={overview ? () => open(current) : showOverview}
        aria-label={overview ? `Back to ${pages[current]?.title ?? 'page'}` : 'Show all pages'}
        aria-expanded={overview}
        className={cn(CONTROL, 'absolute bottom-4 left-1/2 z-20 -translate-x-1/2')}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={overview ? 'close' : 'pages'}
            className="grid place-items-center"
            initial={
              reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6, rotate: overview ? -45 : 0 }
            }
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
            transition={ICON_SWAP}
          >
            {overview ? (
              <X className="size-[18px]" strokeWidth={2.4} aria-hidden />
            ) : (
              <GalleryHorizontalEnd className="size-[18px]" strokeWidth={2.2} aria-hidden />
            )}
          </motion.span>
        </AnimatePresence>
      </button>
    </div>
  )
}
