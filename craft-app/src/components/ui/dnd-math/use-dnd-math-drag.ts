import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
  type PointerEvent,
} from 'react'
import { flushSync } from 'react-dom'
import { animate, useMotionValue, type AnimationPlaybackControls } from 'motion/react'

import {
  DRAG_THRESHOLD,
  FADE,
  LAND,
  RETURN,
  SETTLE,
  SETTLE_FROM,
  SHAKE,
  SHAKE_X,
} from './dnd-math.constants'
import type { DnDMathBlock, DnDMathValue } from './dnd-math.types'

/** What is being carried: a new block from the palette, or a worked-out value. */
export type DragPayload =
  { type: 'block'; block: DnDMathBlock } | { type: 'value'; from: string; value: DnDMathValue }

/** Where it would land: between rows (with the line's y in the canvas), or onto a row. */
export type DropTarget =
  { type: 'gap'; index: number; y: number } | { type: 'row'; rowId: string; accept: boolean }

/** dragging → (rejected →) returning, or dragging → landing. */
export type DragPhase = 'dragging' | 'rejected' | 'returning' | 'landing'

export type DragSession = {
  payload: DragPayload
  /** Size of the picked-up element, so the floating copy matches it. */
  width: number
  height: number
  phase: DragPhase
}

/**
 * A drop that landed: `find` returns the element the copy flies into once the drop is
 * committed. `hidden` keeps a new element invisible until the copy arrives; otherwise the copy
 * lands on the element's end (a value joining a step).
 */
export type DropLanding = { find: () => HTMLElement | null; hidden: boolean }

type DragState = { session: DragSession | null; target: DropTarget | null }

export type DragStore = {
  get: () => DragState
  subscribe: (listener: () => void) => () => void
}

/**
 * The live drag lives outside React state: the canvas never re-renders while something is
 * dragged. Only the pieces that show it (the copy, the drop line, a hovered row) subscribe.
 */
function createDragStore() {
  let state: DragState = { session: null, target: null }
  const listeners = new Set<() => void>()
  return {
    get: () => state,
    set: (patch: Partial<DragState>) => {
      state = { ...state, ...patch }
      listeners.forEach((listener) => listener())
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
  }
}

/** One slice of the drag; the caller re-renders only when that slice changes. */
export function useDragSlice<T>(store: DragStore, select: (state: DragState) => T) {
  const read = () => select(store.get())
  return useSyncExternalStore(store.subscribe, read, read)
}

const sameTarget = (a: DropTarget | null, b: DropTarget | null) =>
  a === b ||
  (a !== null &&
    b !== null &&
    (a.type === 'gap' && b.type === 'gap'
      ? a.index === b.index && a.y === b.y
      : a.type === 'row' && b.type === 'row' && a.rowId === b.rowId && a.accept === b.accept))

type Options<Layout> = {
  /** Reads the layout drop targets are resolved against; once per drag and after a scroll. */
  measure: () => Layout
  /** Where the pointer would drop the payload right now, or `null` for nowhere. */
  resolveTarget: (payload: DragPayload, x: number, y: number, layout: Layout) => DropTarget | null
  /** Applies the drop (committed synchronously). `false` rejects it: the copy shakes and goes home. */
  onDrop: (payload: DragPayload, target: DropTarget) => DropLanding | false
  /** The copy has arrived on `element`. */
  onLand?: (element: HTMLElement) => void
  disabled?: boolean
  reducedMotion?: boolean
}

/**
 * Pointer drag for the canvas. A press becomes a drag after a few pixels; the floating copy
 * follows the pointer 1:1 from where it was grabbed (motion values, no React render per move);
 * drop targets are resolved against layout measured once per drag. A drop flies the copy into
 * its landing spot; a rejected drop shakes it, and a drop nowhere (or Escape) springs it home.
 * A press that never moves is a click, so every source also works by tap and keyboard.
 */
export function useDnDMathDrag<Layout>(options: Options<Layout>) {
  const { disabled } = options
  const [store] = useState(createDragStore)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const shake = useMotionValue(0)
  const draggedRef = useRef(false)
  const cleanupRef = useRef<(() => void) | null>(null)
  /** Finishes a landing or a return still in flight, at once. */
  const settleRef = useRef<(() => void) | null>(null)
  const latest = useRef(options)

  useEffect(() => {
    latest.current = options
  })
  useEffect(
    () => () => {
      cleanupRef.current?.()
      settleRef.current?.()
    },
    [],
  )

  const setPhase = (phase: DragPhase) => {
    const { session } = store.get()
    if (session) store.set({ session: { ...session, phase } })
  }

  const startPress = (event: PointerEvent<HTMLElement>, payload: DragPayload) => {
    // one pointer at a time; a second finger mid-drag is ignored
    if (disabled || cleanupRef.current || event.button !== 0) return
    // a new pick-up never waits for the last copy to arrive
    settleRef.current?.()
    const source = event.currentTarget
    const origin = source.getBoundingClientRect()
    const grabX = event.clientX - origin.left
    const grabY = event.clientY - origin.top
    let started = false
    let current: DropTarget | null = null
    let layout: Layout | null = null
    draggedRef.current = false

    const end = () => {
      settleRef.current = null
      delete source.dataset.lifted
      store.set({ session: null })
    }

    const move = (moveEvent: globalThis.PointerEvent) => {
      if (moveEvent.pointerId !== event.pointerId) return
      const { clientX, clientY } = moveEvent
      if (!started) {
        if (Math.hypot(clientX - event.clientX, clientY - event.clientY) < DRAG_THRESHOLD) return
        started = true
        draggedRef.current = true
        document.documentElement.dataset.dndMathDragging = 'true'
        source.dataset.lifted = ''
        shake.jump(0)
        store.set({
          session: { payload, width: origin.width, height: origin.height, phase: 'dragging' },
        })
      }
      moveEvent.preventDefault()
      x.jump(clientX - grabX)
      y.jump(clientY - grabY)
      layout ??= latest.current.measure()
      const next = latest.current.resolveTarget(payload, clientX, clientY, layout)
      if (!sameTarget(next, current)) {
        current = next
        store.set({ target: next })
      }
    }

    const goHome = (rejected: boolean) => {
      if (latest.current.reducedMotion) return end()
      const home = source.isConnected ? source.getBoundingClientRect() : origin
      let stopped = false
      let timer = 0
      const running: AnimationPlaybackControls[] = []
      settleRef.current = () => {
        stopped = true
        window.clearTimeout(timer)
        running.forEach((controls) => controls.stop())
        shake.jump(0)
        end()
      }
      const back = () => {
        if (stopped) return
        setPhase('returning')
        running.push(animate(x, home.left, RETURN), animate(y, home.top, RETURN))
        // hand back when it visually arrives, not when the spring's tail comes to rest
        timer = window.setTimeout(end, RETURN.visualDuration * 1000)
      }
      if (!rejected) return back()
      setPhase('rejected')
      const shaking = animate(shake, SHAKE_X, SHAKE)
      running.push(shaking)
      shaking.then(back)
    }

    const land = ({ find, hidden }: DropLanding) => {
      const element = find()
      const { session } = store.get()
      if (!element || !session || latest.current.reducedMotion) return end()
      const rect = element.getBoundingClientRect()
      if (hidden) element.style.opacity = '0'
      setPhase('landing')
      const flight = [
        animate(x, hidden ? rect.left : rect.right - session.width, LAND),
        animate(y, rect.top + (rect.height - session.height) / 2, LAND),
      ]
      const arrive = (celebrate: boolean) => {
        window.clearTimeout(timer)
        element.style.opacity = ''
        animate(
          element,
          hidden ? { opacity: [0, 1], scale: [SETTLE_FROM, 1] } : { scale: [0.96, 1] },
          { ...SETTLE, opacity: FADE },
        )
        if (celebrate) latest.current.onLand?.(element)
        end()
      }
      // hand over when the copy visually arrives; its spring tail plays out under the fade
      const timer = window.setTimeout(() => arrive(true), LAND.visualDuration * 1000)
      settleRef.current = () => {
        flight.forEach((controls) => controls.stop())
        arrive(false)
      }
    }

    const finish = (commit: boolean) => {
      cleanup()
      if (!started) return
      // the drag's own click fires right after pointerup; any later click is a real one,
      // even when the drag ended over another element and the source never saw that click
      window.setTimeout(() => {
        draggedRef.current = false
      })
      const target = current
      store.set({ target: null })
      // committed synchronously, so the landing spot can be measured straight away
      const landing =
        commit && target !== null && flushSync(() => latest.current.onDrop(payload, target))
      if (landing) land(landing)
      else goHome(commit && target !== null)
    }

    const up = (upEvent: globalThis.PointerEvent) => {
      if (upEvent.pointerId === event.pointerId) finish(true)
    }
    const cancel = (cancelEvent: globalThis.PointerEvent) => {
      if (cancelEvent.pointerId === event.pointerId) finish(false)
    }
    const key = (keyEvent: KeyboardEvent) => {
      if (keyEvent.key === 'Escape') finish(false)
    }
    const remeasure = () => {
      layout = null
    }
    const cleanup = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', cancel)
      window.removeEventListener('keydown', key)
      window.removeEventListener('scroll', remeasure, true)
      window.removeEventListener('resize', remeasure)
      delete document.documentElement.dataset.dndMathDragging
      cleanupRef.current = null
    }

    window.addEventListener('pointermove', move, { passive: false })
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', cancel)
    window.addEventListener('keydown', key)
    window.addEventListener('scroll', remeasure, true)
    window.addEventListener('resize', remeasure)
    cleanupRef.current = cleanup
  }

  /** Props for anything that can be picked up. `onActivate` runs on a plain click or Enter. */
  const sourceProps = (payload: DragPayload, onActivate: () => void) => ({
    onPointerDown: (event: PointerEvent<HTMLElement>) => startPress(event, payload),
    onClick: (event: MouseEvent<HTMLElement>) => {
      // the click that ends a drag is not an activation
      if (draggedRef.current) {
        draggedRef.current = false
        event.preventDefault()
        return
      }
      if (!disabled) onActivate()
    },
  })

  return { store: store as DragStore, x, y, shake, sourceProps }
}
