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
  DRAG_THRESHOLD,
  FACE_FULL,
  FACE_GONE,
  FRICTION_MS,
  IDLE_MS,
  KEY_SETTLE_MS,
  PITCH_LIMIT,
  SETTLE_MS,
  VELOCITY_WINDOW,
} from './sphere-gallery.constants'
import type { SphereTile } from './sphere-gallery.types'
import { clamp, facing, frontTile, neighbour, turn } from './sphere-gallery.utils'

type Options = {
  tiles: readonly SphereTile[]
  radius: number
  /** Px on screen per px on the sphere, after fitting. */
  scale: number
  autoRotate: number
  reduced: boolean
  stage: RefObject<HTMLDivElement | null>
  sphere: RefObject<HTMLDivElement | null>
  tileRefs: RefObject<(HTMLButtonElement | null)[]>
  onOpen: (index: number) => void
}

/** Writes a frame's styles straight to the element, outside React. */
function setStyles(
  el: HTMLElement,
  styles: Partial<Record<'transform' | 'opacity' | 'visibility', string>>,
) {
  Object.assign(el.style, styles)
}

type Target = { yaw: number; pitch: number; tau: number; open: number | null }

/** Past the pitch limit the sphere follows the finger less and less, like iOS overscroll. */
function band(pitch: number) {
  const over = Math.abs(pitch) - PITCH_LIMIT
  if (over <= 0) return pitch
  return Math.sign(pitch) * (PITCH_LIMIT + (over * PITCH_LIMIT) / (PITCH_LIMIT + over * 2.2))
}

/**
 * Turns the sphere: direct drag (the surface stays under the finger), a flick that glides out,
 * a slow idle spin, and a smooth turn that brings a picked tile to the front. One rAF loop writes
 * the sphere's transform and each tile's light straight to the DOM; React only hears when the
 * front tile changes. The loop sleeps while the gallery is off screen.
 */
export function useSphereRotation({
  tiles,
  radius,
  scale,
  autoRotate,
  reduced,
  stage,
  sphere,
  tileRefs,
  onOpen,
}: Options) {
  const [front, setFront] = useState(0)
  const [touched, setTouched] = useState(false)
  const state = useRef({
    yaw: 0,
    pitch: 0,
    rawPitch: 0,
    vYaw: 0,
    vPitch: 0,
    dragging: false,
    press: null as null | { id: number; x: number; y: number; moved: boolean },
    samples: [] as { t: number; x: number; y: number }[],
    target: null as Target | null,
    lastTouch: -Infinity,
    front: 0,
    suppressClick: false,
  })

  const paint = useEffectEvent(() => {
    const s = state.current
    const pitch = s.pitch
    if (sphere.current) {
      setStyles(sphere.current, {
        transform: `translateZ(${-radius}px) rotateX(${-pitch}deg) rotateY(${-s.yaw}deg)`,
      })
    }
    tiles.forEach((tile, index) => {
      const el = tileRefs.current[index]
      if (!el) return
      const face = facing(tile, s.yaw, pitch)
      const light = clamp((face - FACE_GONE) / (FACE_FULL - FACE_GONE), 0, 1)
      setStyles(el, { opacity: light.toFixed(3), visibility: light > 0 ? 'visible' : 'hidden' })
    })
    const next = frontTile(tiles, s.yaw, pitch)
    if (next !== s.front) {
      s.front = next
      setFront(next)
    }
  })

  const step = useEffectEvent((now: number, dt: number) => {
    const s = state.current
    if (s.target) {
      const k = reduced ? 1 : 1 - Math.exp(-dt / s.target.tau)
      const dYaw = turn(s.yaw, s.target.yaw)
      const dPitch = s.target.pitch - s.pitch
      s.yaw += dYaw * k
      s.pitch += dPitch * k
      if (Math.abs(dYaw) < 0.08 && Math.abs(dPitch) < 0.08) {
        s.yaw = s.target.yaw
        s.pitch = s.target.pitch
        const open = s.target.open
        s.target = null
        s.lastTouch = now
        if (open !== null) onOpen(open)
      }
    } else if (!s.dragging) {
      s.yaw += s.vYaw * dt
      s.pitch += s.vPitch * dt
      const decay = Math.exp(-dt / FRICTION_MS)
      s.vYaw *= decay
      s.vPitch *= decay
      // a pitch pulled past the limit springs back inside it
      const limit = clamp(s.pitch, -PITCH_LIMIT, PITCH_LIMIT)
      if (limit !== s.pitch) {
        s.pitch += (limit - s.pitch) * (1 - Math.exp(-dt / 110))
        s.vPitch = 0
      }
      const idle = now - s.lastTouch - IDLE_MS
      if (!reduced && autoRotate && idle > 0 && Math.abs(s.vYaw) < 0.002) {
        const ramp = clamp(idle / AUTO_RAMP_MS, 0, 1)
        s.yaw += ((autoRotate * dt) / 1000) * ramp * ramp * (3 - 2 * ramp)
      }
    }
    s.yaw = ((s.yaw % 360) + 360) % 360
    paint()
  })

  useEffect(() => {
    const el = stage.current
    if (!el) return
    let frame = 0
    let last = 0
    const loop = (now: number) => {
      const dt = last ? Math.min(now - last, 48) : 16
      last = now
      step(now, dt)
      frame = requestAnimationFrame(loop)
    }
    const start = () => {
      if (frame) return
      last = 0
      frame = requestAnimationFrame(loop)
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
    return () => {
      observer.disconnect()
      stop()
    }
  }, [stage, tiles])

  const touch = () => {
    state.current.lastTouch = performance.now()
    if (!touched) setTouched(true)
  }

  /** Turns `index` to the front; opens it on arrival when `open`. */
  const bringToFront = (index: number, open: boolean, tau = SETTLE_MS) => {
    const tile = tiles[index]
    if (!tile) return
    const s = state.current
    s.vYaw = 0
    s.vPitch = 0
    s.target = {
      yaw: tile.lon,
      pitch: clamp(tile.lat, -PITCH_LIMIT, PITCH_LIMIT),
      tau,
      open: open ? index : null,
    }
    touch()
  }

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || state.current.press) return
    const s = state.current
    s.press = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false }
    s.samples = [{ t: event.timeStamp, x: event.clientX, y: event.clientY }]
    s.suppressClick = false
    // catching a spinning sphere stops it, like a hand on a globe
    s.vYaw = 0
    s.vPitch = 0
    touch()
  }

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const s = state.current
    const press = s.press
    if (!press || press.id !== event.pointerId) return
    const last = s.samples[s.samples.length - 1]
    if (!press.moved) {
      if (Math.hypot(event.clientX - press.x, event.clientY - press.y) < DRAG_THRESHOLD) return
      press.moved = true
      s.dragging = true
      s.target = null
      s.rawPitch = s.pitch
      event.currentTarget.setPointerCapture(event.pointerId)
    }
    // the surface stays under the finger: px on screen → degrees on the sphere
    const perDegree = (radius * scale * Math.PI) / 180
    s.yaw -= (event.clientX - last.x) / perDegree
    s.rawPitch += (event.clientY - last.y) / perDegree
    s.pitch = band(s.rawPitch)
    s.samples.push({ t: event.timeStamp, x: event.clientX, y: event.clientY })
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
      const perDegree = (radius * scale * Math.PI) / 180
      s.vYaw = -(last.x - first.x) / span / perDegree
      s.vPitch = (last.y - first.y) / span / perDegree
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
    const keys = {
      ArrowLeft: 'left',
      ArrowRight: 'right',
      ArrowUp: 'up',
      ArrowDown: 'down',
    } as const
    const direction = keys[event.key as keyof typeof keys]
    if (direction) {
      event.preventDefault()
      bringToFront(neighbour(tiles, state.current.front, direction), false, KEY_SETTLE_MS)
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onOpen(state.current.front)
    }
  }

  const handleWheel = (event: { deltaX: number; deltaY: number }) => {
    // only sideways scrolling turns the sphere, so the page still scrolls past it
    if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return
    const s = state.current
    s.target = null
    s.yaw += event.deltaX / ((radius * scale * Math.PI) / 180)
    touch()
  }

  /** A tile press: open it if it already faces you, otherwise turn it to the front and open it. */
  const handleTilePress = (index: number) => {
    if (index === state.current.front && !state.current.target) onOpen(index)
    else bringToFront(index, true)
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
      onWheel: handleWheel,
    },
    handleTilePress,
  }
}
