import { useDndMonitor, useDraggable } from '@dnd-kit/core'
import { animate, useMotionValue, useMotionValueEvent, useReducedMotion } from 'motion/react'
import {
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  type KeyboardEvent,
  type RefObject,
  type SyntheticEvent,
} from 'react'

import { CAMERA_SPRING } from './vision-browser.cameras'

type Place = { x: number; y: number }
type Limits = { left: number; right: number; top: number; bottom: number }

const HOME: Place = { x: 0, y: 0 }
/** Comes to rest where it was let go, or springs back from the edge. */
const DROP = { type: 'spring', duration: 0.45, bounce: 0.15 } as const
/** Pixels that stay free at the edges. */
const MARGIN = 16
/** Past the edge it follows only this much. */
const RESISTANCE = 0.3
/** Inside a field a drag selects text. */
const FIELD = 'input, textarea, select, [contenteditable]'

const clamp = (value: number, low: number, high: number) =>
  // larger than its room: the middle
  low > high ? (low + high) / 2 : Math.min(high, Math.max(low, value))

const resist = (value: number, low: number, high: number) => {
  const inside = clamp(value, low, high)
  return inside + (value - inside) * RESISTANCE
}

/** How far the browser may move before an edge of it leaves the box around `root`. */
function limitsOf(root: HTMLElement, body: HTMLElement, at: Place): Limits {
  const box = (root.offsetParent ?? document.documentElement).getBoundingClientRect()
  const own = body.getBoundingClientRect()
  return {
    left: at.x + box.left + MARGIN - own.left,
    right: at.x + box.right - MARGIN - own.right,
    top: at.y + box.top + MARGIN - own.top,
    bottom: at.y + box.bottom - MARGIN - own.bottom,
  }
}

type Options = {
  rootRef: RefObject<HTMLElement | null>
  bodyRef: RefObject<HTMLElement | null>
  /** Off, the browser glides home; on again, back to where it was dropped. */
  isOn: boolean
  /** Width around the browser. In a new one the old place means nothing. */
  space: number
}

/** Moves `rootRef` with a drag and drops it anywhere in the box around it. Needs a `BrowserDragContext`. */
export function useBrowserDrag({ rootRef, bodyRef, isOn, space }: Options) {
  const id = useId()
  const isStill = useReducedMotion() === true
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const dropped = useRef(HOME)
  const start = useRef<{ at: Place; limits: Limits } | null>(null)

  const { listeners, attributes, isDragging, setNodeRef, setActivatorNodeRef } = useDraggable({
    id,
    disabled: !isOn,
  })

  useEffect(() => setNodeRef(bodyRef.current), [setNodeRef, bodyRef])

  const write = () => {
    if (!rootRef.current) return
    const isHome = x.get() === 0 && y.get() === 0
    rootRef.current.style.translate = isHome ? '' : `${x.get()}px ${y.get()}px`
  }
  useMotionValueEvent(x, 'change', write)
  useMotionValueEvent(y, 'change', write)

  const glideTo = (place: Place, spring: typeof DROP | typeof CAMERA_SPRING) => {
    const transition = isStill ? { duration: 0 } : spring
    animate(x, place.x, transition)
    animate(y, place.y, transition)
  }
  const drop = () => {
    if (!start.current) return
    const { limits } = start.current
    start.current = null
    dropped.current = {
      x: clamp(x.get(), limits.left, limits.right),
      y: clamp(y.get(), limits.top, limits.bottom),
    }
    glideTo(dropped.current, DROP)
  }

  useDndMonitor({
    onDragStart: () => {
      if (!rootRef.current || !bodyRef.current) return
      x.stop()
      y.stop()
      const at = { x: x.get(), y: y.get() }
      start.current = { at, limits: limitsOf(rootRef.current, bodyRef.current, at) }
    },
    onDragMove: ({ delta }) => {
      if (!start.current) return
      const { at, limits } = start.current
      x.set(resist(at.x + delta.x, limits.left, limits.right))
      y.set(resist(at.y + delta.y, limits.top, limits.bottom))
    },
    onDragEnd: drop,
    onDragCancel: () => {
      start.current = null
      glideTo(dropped.current, DROP)
    },
  })

  const follow = useEffectEvent(() => glideTo(isOn ? dropped.current : HOME, CAMERA_SPRING))
  useEffect(() => follow(), [isOn])

  const reset = useEffectEvent(() => {
    dropped.current = HOME
    glideTo(HOME, CAMERA_SPRING)
  })
  useEffect(() => reset(), [space])

  /** Starts a drag, except in a field. */
  const press = (name: 'onMouseDown' | 'onTouchStart') => (event: SyntheticEvent) => {
    if (!(event.target as Element).closest(FIELD)) listeners?.[name]?.(event)
  }

  return {
    isDragging,
    /** For the whole browser. */
    surface: { onMouseDown: press('onMouseDown'), onTouchStart: press('onTouchStart') },
    /** For the handle: it is what the keyboard takes hold of. */
    handle: {
      ref: setActivatorNodeRef,
      onKeyDown: (event: KeyboardEvent) => listeners?.onKeyDown?.(event),
      ...attributes,
    },
  }
}
