import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type RefObject,
} from 'react'

import { PHYSICS } from './wheel-carousel.constants'
import type { WheelConfig } from './wheel-carousel.types'
import { arcTransform, shortestDistance, wrapIndex } from './wheel-carousel.utils'

type EngineOptions = {
  start: number
  getConfig: () => WheelConfig
  getItems: () => readonly (HTMLElement | null)[]
  onSelect: (index: number) => void
}

/**
 * The wheel's rAF loop, outside React. Each frame it either follows the drag, springs to a
 * target index, coasts on momentum, or eases onto the nearest item, then writes every
 * label's transform straight to the DOM.
 */
function createWheelEngine({ start, getConfig, getItems, onSelect }: EngineOptions) {
  let pos = start
  let velocity = 0
  let target: number | null = null
  let frame: number | null = null
  let last = 0
  let lastInput = 0
  let dragging = false
  let dragStartY = 0
  let dragStartPos = 0
  let dragMoved = false
  let prevPos = start
  let samples: number[] = []

  const apply = () => {
    const config = getConfig()
    const items = getItems()
    for (let i = 0; i < config.total; i++) {
      const el = items[i]
      if (!el) continue
      const arc = arcTransform(shortestDistance(i - pos, config.total), config)
      if (!arc) {
        if (el.style.display !== 'none') el.style.display = 'none'
        continue
      }
      if (el.style.display !== 'block') el.style.display = 'block'
      el.style.transform = arc.transform
      el.style.opacity = arc.opacity
    }
  }

  const step = (timestamp: number) => {
    const config = getConfig()
    const count = config.total
    if (!last) last = timestamp
    const dt = Math.min(Math.max(timestamp - last, 0.5), 32)
    last = timestamp
    const seconds = dt / 1000
    const frames = dt / PHYSICS.frame
    let keepGoing = false

    if (dragging) {
      keepGoing = true
    } else if (target !== null) {
      const diff = shortestDistance(target - pos, count)
      if (!config.reduced && Math.abs(diff) > PHYSICS.rest) {
        const ease = 1 - Math.exp(-PHYSICS.spring * seconds)
        pos += diff * ease
        velocity = diff * ease * 0.5
        keepGoing = true
      } else {
        pos = wrapIndex(target, count)
        target = null
        velocity = 0
      }
    } else if (Math.abs(velocity) > PHYSICS.rest) {
      pos += velocity * frames
      const decay = config.momentum ? PHYSICS.decay : PHYSICS.decayNoMomentum
      velocity *= Math.pow(decay, frames)
      keepGoing = true
    } else {
      velocity = 0
      if (config.snap) {
        const nearest = Math.round(pos)
        const diff = nearest - pos
        if (config.reduced) {
          // follow the input as it comes, then jump onto the item once it stops
          if (timestamp - lastInput < PHYSICS.reducedSettle) keepGoing = true
          else pos = nearest
        } else if (Math.abs(diff) > PHYSICS.rest) {
          pos += diff * (1 - Math.exp(-PHYSICS.snap * seconds))
          keepGoing = true
        } else {
          pos = nearest
        }
      }
    }

    apply()
    onSelect(wrapIndex(pos, count))

    if (keepGoing) {
      frame = requestAnimationFrame(step)
    } else {
      frame = null
      last = 0
    }
  }

  const schedule = () => {
    if (frame !== null) return
    last = 0
    frame = requestAnimationFrame(step)
  }

  const scrollTo = (index: number) => {
    target = index
    velocity = 0
    schedule()
  }

  return {
    apply,
    scrollTo,
    /** Moves by `by` items from the pending target, so quick presses add up. */
    move(by: number) {
      scrollTo((target ?? Math.round(pos)) + by)
    },
    wheel(deltaY: number) {
      const config = getConfig()
      target = null
      lastInput = performance.now()
      pos += deltaY * config.scrollSpeed
      velocity = config.reduced ? 0 : deltaY * config.scrollSpeed * PHYSICS.wheelCarry
      schedule()
    },
    pointerDown(y: number) {
      dragging = true
      dragMoved = false
      target = null
      velocity = 0
      dragStartY = y
      dragStartPos = pos
      prevPos = pos
      samples = []
      schedule()
    },
    /** Follows the pointer; true once the press has become a drag. */
    pointerMove(y: number) {
      if (!dragging) return false
      const config = getConfig()
      const delta = y - dragStartY
      if (Math.abs(delta) > PHYSICS.dragSlop) dragMoved = true
      const next = dragStartPos - delta * config.dragSpeed
      samples.push(next - prevPos)
      if (samples.length > PHYSICS.samples) samples.shift()
      // later moves weigh more, so the release speed matches the end of the flick
      let sum = 0
      let weights = 0
      samples.forEach((sample, index) => {
        sum += sample * (index + 1)
        weights += index + 1
      })
      velocity = (sum / weights) * PHYSICS.flickBoost
      prevPos = next
      pos = next
      lastInput = performance.now()
      schedule()
      return dragMoved
    },
    pointerUp() {
      if (!dragging) return
      dragging = false
      if (getConfig().reduced) velocity = 0
      schedule()
    },
    /** True when the last press moved far enough to count as a drag, not a click. */
    wasDrag: () => dragMoved,
    destroy() {
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
    },
  }
}

type WheelEngine = ReturnType<typeof createWheelEngine>

type UseWheelPhysicsOptions = {
  config: WheelConfig
  initialIndex: number
  /** The element that takes the mouse wheel. */
  surfaceRef: RefObject<HTMLElement | null>
  /** The labels, in order. */
  itemRefs: RefObject<(HTMLElement | null)[]>
}

/** Runs the wheel: the selected index, plus the handlers and commands that spin it. */
export function useWheelPhysics({
  config,
  initialIndex,
  surfaceRef,
  itemRefs,
}: UseWheelPhysicsOptions) {
  const [selectedIndex, setSelectedIndex] = useState(() => wrapIndex(initialIndex, config.total))
  const configRef = useRef(config)
  const engineRef = useRef<WheelEngine | null>(null)
  const startRef = useRef(selectedIndex)

  useLayoutEffect(() => {
    const engine = createWheelEngine({
      start: startRef.current,
      getConfig: () => configRef.current,
      getItems: () => itemRefs.current,
      onSelect: (index) => setSelectedIndex((prev) => (prev === index ? prev : index)),
    })
    engineRef.current = engine
    engine.apply()
    return () => {
      engine.destroy()
      engineRef.current = null
    }
  }, [itemRefs])

  // new props reach the loop, and the labels move to match them before paint
  useLayoutEffect(() => {
    configRef.current = config
    engineRef.current?.apply()
  }, [config])

  // not passive, so the page does not scroll while the pointer is over the wheel
  useEffect(() => {
    const node = surfaceRef.current
    if (!node) return
    const handleWheel = (event: WheelEvent) => {
      event.preventDefault()
      engineRef.current?.wheel(event.deltaY)
    }
    node.addEventListener('wheel', handleWheel, { passive: false })
    return () => node.removeEventListener('wheel', handleWheel)
  }, [surfaceRef])

  const scrollToIndex = useCallback((index: number) => engineRef.current?.scrollTo(index), [])
  const next = useCallback(() => engineRef.current?.move(1), [])
  const prev = useCallback(() => engineRef.current?.move(-1), [])
  const wasDrag = useCallback(() => engineRef.current?.wasDrag() ?? false, [])

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return
    engineRef.current?.pointerDown(event.clientY)
  }

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const isDrag = engineRef.current?.pointerMove(event.clientY) ?? false
    // capture only once it is a drag, so a plain click still lands on its label
    const node = event.currentTarget
    if (isDrag && !node.hasPointerCapture?.(event.pointerId)) {
      node.setPointerCapture?.(event.pointerId)
    }
  }

  const handlePointerUp = (event: PointerEvent<HTMLElement>) => {
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    engineRef.current?.pointerUp()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const keys: Record<string, () => void> = {
      ArrowDown: next,
      ArrowRight: next,
      ArrowUp: prev,
      ArrowLeft: prev,
      Home: () => scrollToIndex(0),
      End: () => scrollToIndex(config.total - 1),
    }
    const action = keys[event.key]
    if (!action) return
    event.preventDefault()
    action()
  }

  return {
    selectedIndex: Math.min(selectedIndex, config.total - 1),
    scrollToIndex,
    next,
    prev,
    wasDrag,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleKeyDown,
  }
}
