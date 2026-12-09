import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from 'react'

import {
  AUTO_RAMP_MS,
  COLUMN_DEPTH,
  DRAG_GAIN,
  DRAG_THRESHOLD,
  FOCUS_Z,
  FOG_START,
  FRICTION_MS,
  IDLE_MS,
  KEY_PUSH,
  NEAR_Z,
  PASS_FADE,
  SCREEN_TURN,
  VELOCITY_WINDOW,
  WHEEL_GAIN,
  WORD_DEPTH,
} from './tunnel-gallery.constants'
import type { TunnelScreen } from './tunnel-gallery.types'
import { clamp, lightAt, wrapDepth } from './tunnel-gallery.utils'

/** Writes a frame's styles straight to the element, outside React. */
function setStyles(
  el: HTMLElement,
  styles: Partial<Record<'transform' | 'opacity' | 'visibility', string>>,
) {
  Object.assign(el.style, styles)
}

type Options = {
  screens: readonly TunnelScreen[]
  loop: number
  words: number
  floorY: number
  speed: number
  reduced: boolean
  /** Holds the walk still, e.g. while a photo is open. */
  paused: boolean
  stage: RefObject<HTMLDivElement | null>
  screenRefs: RefObject<(HTMLDivElement | null)[]>
  wordRefs: RefObject<(HTMLDivElement | null)[]>
}

/**
 * Walks the corridor: a slow idle walk, scroll and drag that push you along and glide out, and
 * arrow keys. One rAF loop moves every screen and floor word straight in the DOM, looping them
 * so the corridor never ends; React only hears when the highlighted screen changes. The loop
 * sleeps while the gallery is off screen.
 */
export function useTunnelWalk({
  screens,
  loop,
  words,
  floorY,
  speed,
  reduced,
  paused,
  stage,
  screenRefs,
  wordRefs,
}: Options) {
  const [front, setFront] = useState(-1)
  const [touched, setTouched] = useState(false)
  const state = useRef({
    walked: 0,
    velocity: 0,
    dragging: false,
    press: null as null | { id: number; y: number; moved: boolean },
    samples: [] as { t: number; y: number }[],
    lastTouch: -Infinity,
    front: -1,
    suppressClick: false,
    paused: false,
  })

  useEffect(() => {
    state.current.paused = paused
  }, [paused])

  const paint = useEffectEvent(() => {
    const s = state.current
    let best = -1
    let bestGap = Infinity
    screens.forEach((screen, index) => {
      const el = screenRefs.current[index]
      if (!el) return
      const z = wrapDepth(screen.z, s.walked, loop, NEAR_Z)
      const light = lightAt(z, loop, NEAR_Z, PASS_FADE, FOG_START)
      setStyles(el, {
        transform: `translate3d(${screen.x}px, ${screen.y}px, ${z.toFixed(1)}px) rotateY(${-screen.side * SCREEN_TURN}deg)`,
        opacity: light.toFixed(3),
        visibility: light > 0.01 ? 'visible' : 'hidden',
      })
      const gap = Math.abs(z - FOCUS_Z)
      if (light > 0.5 && gap < bestGap) {
        bestGap = gap
        best = index
      }
    })
    for (let index = 0; index < words; index += 1) {
      const el = wordRefs.current[index]
      if (!el) continue
      const z = wrapDepth(-index * WORD_DEPTH, s.walked, words * WORD_DEPTH, NEAR_Z)
      const light = lightAt(z, words * WORD_DEPTH, NEAR_Z, PASS_FADE, FOG_START)
      setStyles(el, {
        transform: `translate3d(0, ${floorY}px, ${z.toFixed(1)}px) rotateX(90deg)`,
        opacity: light.toFixed(3),
      })
    }
    if (best !== s.front) {
      s.front = best
      setFront(best)
    }
  })

  const step = useEffectEvent((now: number, dt: number) => {
    const s = state.current
    if (paused) {
      s.velocity = 0
      s.lastTouch = now
    } else if (!s.dragging) {
      s.walked += s.velocity * dt
      s.velocity *= Math.exp(-dt / FRICTION_MS)
      const idle = now - s.lastTouch - IDLE_MS
      if (!reduced && speed && idle > 0) {
        const ramp = clamp(idle / AUTO_RAMP_MS, 0, 1)
        s.walked += ((speed * dt) / 1000) * ramp * ramp * (3 - 2 * ramp)
      }
    }
    paint()
  })

  useEffect(() => {
    const el = stage.current
    if (!el) return
    let frame = 0
    let last = 0
    const run = (now: number) => {
      const dt = last ? Math.min(now - last, 48) : 16
      last = now
      step(now, dt)
      frame = requestAnimationFrame(run)
    }
    const start = () => {
      if (frame) return
      last = 0
      frame = requestAnimationFrame(run)
    }
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }
    const observer = new IntersectionObserver(([entry]) =>
      entry?.isIntersecting ? start() : stop(),
    )
    observer.observe(el)
    paint()

    // scrolling over the corridor walks it; a non-passive listener so the page stays put
    const handleWheel = (event: globalThis.WheelEvent) => {
      event.preventDefault()
      if (state.current.paused) return
      const delta = event.deltaMode === 1 ? event.deltaY * 32 : event.deltaY
      const s = state.current
      if (reduced) s.walked += delta * 1.2
      else s.velocity = clamp(s.velocity + delta * WHEEL_GAIN, -4, 4)
      s.lastTouch = performance.now()
      setTouched(true)
    }
    el.addEventListener('wheel', handleWheel, { passive: false })
    return () => {
      observer.disconnect()
      el.removeEventListener('wheel', handleWheel)
      stop()
    }
  }, [stage, screens, words, reduced])

  const touch = () => {
    state.current.lastTouch = performance.now()
    if (!touched) setTouched(true)
  }

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || state.current.press) return
    const s = state.current
    s.press = { id: event.pointerId, y: event.clientY, moved: false }
    s.samples = [{ t: event.timeStamp, y: event.clientY }]
    s.suppressClick = false
    s.velocity = 0
    touch()
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const s = state.current
    const press = s.press
    if (!press || press.id !== event.pointerId) return
    if (!press.moved) {
      if (Math.abs(event.clientY - press.y) < DRAG_THRESHOLD) return
      press.moved = true
      s.dragging = true
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    // pulling the floor towards you walks forward
    const last = s.samples[s.samples.length - 1]
    s.walked += (event.clientY - last.y) * DRAG_GAIN
    s.samples.push({ t: event.timeStamp, y: event.clientY })
    while (s.samples.length > 2 && event.timeStamp - s.samples[0].t > VELOCITY_WINDOW) {
      s.samples.shift()
    }
    touch()
  }

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const s = state.current
    const press = s.press
    if (!press || press.id !== event.pointerId) return
    s.press = null
    if (!press.moved) return
    s.dragging = false
    s.suppressClick = true
    const first = s.samples[0]
    const last = s.samples[s.samples.length - 1]
    const span = last.t - first.t
    if (!reduced && span > 0 && event.timeStamp - last.t < 60) {
      s.velocity = clamp(((last.y - first.y) / span) * DRAG_GAIN, -4, 4)
    }
    touch()
  }

  const handleClickCapture = (event: {
    preventDefault: () => void
    stopPropagation: () => void
  }) => {
    if (!state.current.suppressClick) return
    state.current.suppressClick = false
    event.preventDefault()
    event.stopPropagation()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const direction = { ArrowUp: 1, ArrowDown: -1, w: 1, s: -1 }[event.key]
    if (!direction) return
    event.preventDefault()
    const s = state.current
    if (reduced) s.walked += direction * COLUMN_DEPTH
    else s.velocity = clamp(s.velocity + direction * KEY_PUSH, -4, 4)
    touch()
  }

  return {
    front,
    touched,
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerUp,
      onPointerCancel: handlePointerUp,
      onClickCapture: handleClickCapture,
      onKeyDown: handleKeyDown,
    },
  }
}
