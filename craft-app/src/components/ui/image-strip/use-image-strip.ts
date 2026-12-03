import { animate, useMotionValue, useMotionValueEvent, type AnimationPlaybackControls } from 'motion/react'
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from 'react'

import {
  BAR_SPACE,
  CAPTION_GAP,
  DRAG_RESISTANCE,
  GAP,
  INERTIA,
  MEAN_SCALE,
  STEP_SPRING,
  TAP_PX,
} from './image-strip.constants'
import { clamp, placeAll, resist } from './image-strip.utils'

type Options = {
  count: number
  defaultIndex: number
  panelWidth: number
  aspect: number
  minScale: number
  focus: number
  reduced: boolean
  onIndexChange?: (index: number) => void
}

type Drag = { pointer: number; startX: number; startP: number; moved: number }

/**
 * Scroll position, drag, flick, wheel and layout for the strip. The position is a float
 * (1.5 = halfway between the second and third item at the focus) and every frame writes
 * transforms straight onto the panels, so nothing re-renders while it moves.
 */
export function useImageStrip({
  count,
  defaultIndex,
  panelWidth,
  aspect,
  minScale,
  focus,
  reduced,
  onIndexChange,
}: Options) {
  const last = Math.max(count - 1, 0)
  const start = clamp(defaultIndex, 0, last)
  const position = useMotionValue(start)
  const [index, setIndex] = useState(start)

  const rootRef = useRef<HTMLElement>(null)
  const panels = useRef<(HTMLElement | null)[]>([])
  const captions = useRef<(HTMLElement | null)[]>([])
  const thumbRef = useRef<HTMLSpanElement>(null)
  const width = useRef(0)
  const drag = useRef<Drag | null>(null)
  const motion = useRef<AnimationPlaybackControls | null>(null)

  const geometry = useCallback(() => {
    const w = width.current
    const panel = (panelWidth / 100) * w
    const gap = (GAP / 100) * w
    return { w, panel, gap, slot: panel * MEAN_SCALE + gap, height: panel / aspect }
  }, [panelWidth, aspect])

  const layout = useCallback(
    (p: number) => {
      const { w, panel, gap, slot, height } = geometry()
      if (!w) return
      const places = placeAll(count, p, w, { panel, gap, focus, minScale, slot })
      const bottom = (BAR_SPACE / 100) * w
      places.forEach(({ x, scale, visible }, i) => {
        const element = panels.current[i]
        const caption = captions.current[i]
        if (element) {
          element.style.transform = `translate3d(${x}px, 0, 0) scale(${scale})`
          element.style.visibility = visible ? 'visible' : 'hidden'
        }
        if (caption) {
          const lift = bottom + scale * height + (CAPTION_GAP / 100) * w
          caption.style.transform = `translate3d(${x}px, ${-lift}px, 0)`
          caption.style.visibility = visible ? 'visible' : 'hidden'
        }
      })
      const thumb = thumbRef.current
      if (thumb) {
        const share = clamp(1 / Math.max(count, 1), 0.08, 1)
        const progress = last ? clamp(p / last, 0, 1) : 0
        thumb.style.width = `${share * 100}%`
        thumb.style.transform = `translateX(${(progress * (1 - share)) / share * 100}%)`
      }
    },
    [count, focus, geometry, last, minScale],
  )

  // measure, then lay out before paint, and again whenever the strip changes size
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const measure = () => {
      width.current = root.clientWidth
      layout(position.get())
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    return () => observer.disconnect()
  }, [layout, position])

  useMotionValueEvent(position, 'change', (value) => {
    layout(value)
    const next = clamp(Math.round(value), 0, last)
    if (next !== index) {
      setIndex(next)
      onIndexChange?.(next)
    }
  })

  const stop = () => {
    motion.current?.stop()
    motion.current = null
  }

  const go = (next: number) => {
    stop()
    const target = clamp(next, 0, last)
    if (reduced) position.jump(target)
    else motion.current = animate(position, target, STEP_SPRING)
  }

  const onPointerDown = (event: ReactPointerEvent<HTMLElement>) => {
    if (event.button !== 0 || drag.current) return
    stop()
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { pointer: event.pointerId, startX: event.clientX, startP: position.get(), moved: 0 }
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    const active = drag.current
    if (!active || active.pointer !== event.pointerId) return
    const dx = event.clientX - active.startX
    active.moved = Math.max(active.moved, Math.abs(dx))
    const { slot } = geometry()
    if (!slot) return
    position.set(resist(active.startP - dx / slot, 0, last, DRAG_RESISTANCE))
  }

  /** Returns true when the press was a tap rather than a drag. */
  const onPointerUp = (event: ReactPointerEvent<HTMLElement>) => {
    const active = drag.current
    if (!active || active.pointer !== event.pointerId) return false
    drag.current = null
    if (active.moved < TAP_PX) return true
    const p = position.get()
    if (reduced || p < 0 || p > last) {
      go(Math.round(p))
      return false
    }
    motion.current = animate(position, p, {
      ...INERTIA,
      velocity: position.getVelocity(),
      min: 0,
      max: last,
    })
    return false
  }

  // wheel and trackpad: sideways always, vertical only while the strip can still move
  const wheelState = useRef({ geometry, last })
  useEffect(() => {
    wheelState.current = { geometry, last }
  })
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const onWheel = (event: WheelEvent) => {
      const sideways = Math.abs(event.deltaX) > Math.abs(event.deltaY)
      const delta = sideways ? event.deltaX : event.deltaY
      const { slot } = wheelState.current.geometry()
      const max = wheelState.current.last
      if (!delta || !slot) return
      const p = position.get()
      if (!sideways && ((delta < 0 && p <= 0) || (delta > 0 && p >= max))) return
      event.preventDefault()
      motion.current?.stop()
      const scale = event.deltaMode === 1 ? 40 : 1
      position.set(clamp(p + (delta * scale) / slot, 0, max))
    }
    root.addEventListener('wheel', onWheel, { passive: false })
    return () => root.removeEventListener('wheel', onWheel)
  }, [position])

  useEffect(() => () => motion.current?.stop(), [])

  return {
    rootRef,
    panels,
    captions,
    thumbRef,
    index,
    go,
    handlers: { onPointerDown, onPointerMove, onPointerUp },
  }
}
