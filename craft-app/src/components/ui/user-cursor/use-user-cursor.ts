import { useEffect, useRef, useState, type RefObject } from 'react'
import { animate, useMotionValue, useSpring } from 'motion/react'

import {
  ARROW_HEADING,
  EXIT,
  EXIT_SCALE,
  HEADING_MIN_SPEED,
  HOLD_MS,
  STIFF_SPRING,
  TILT_MIN_SPEED,
  VELOCITY_TAU,
} from './user-cursor.constants'
import type { UserCursorSpring, UserCursorTrigger } from './user-cursor.types'
import { labelLean, turn } from './user-cursor.utils'

type Options = {
  enabled: boolean
  trigger: UserCursorTrigger
  tilt: number
  directionalTilt: boolean
  pressScale: number
  labelTiltStrength: number
  cursorSpring: UserCursorSpring
  labelSpring: UserCursorSpring
  reduced: boolean
}

/** True on devices with a mouse or trackpad; touch screens keep their own behaviour. */
export function useFinePointer() {
  const [fine, setFine] = useState(false)
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)')
    const sync = () => setFine(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  return fine
}

/**
 * Pointer tracking for the cursor: the arrow and the tag chase the pointer on
 * their own springs, the arrow turns to face the way it moves, and the tag tips
 * up or down with the vertical direction. Everything runs on motion values, so
 * moving the pointer never re-renders React.
 */
export function useUserCursor(root: RefObject<HTMLDivElement | null>, options: Options) {
  const {
    enabled,
    trigger,
    tilt,
    directionalTilt,
    pressScale,
    labelTiltStrength,
    cursorSpring,
    labelSpring,
    reduced,
  } = options
  const arrowConfig = reduced ? STIFF_SPRING : cursorSpring
  const labelConfig = reduced ? STIFF_SPRING : labelSpring
  const turning = directionalTilt && !reduced

  const pointerX = useMotionValue(0)
  const pointerY = useMotionValue(0)
  const heading = useMotionValue(tilt)
  const labelTilt = useMotionValue(0)
  const press = useMotionValue(1)
  const opacity = useMotionValue(0)
  const fadeScale = useMotionValue(1)

  const arrowX = useSpring(pointerX, arrowConfig)
  const arrowY = useSpring(pointerY, arrowConfig)
  const labelX = useSpring(pointerX, labelConfig)
  const labelY = useSpring(pointerY, labelConfig)
  const rotate = useSpring(heading, arrowConfig)
  const labelRotate = useSpring(labelTilt, labelConfig)
  const scale = useSpring(press, arrowConfig)

  // latest settings for the listeners, without re-binding them on every change
  const live = useRef({ tilt, turning, pressScale, labelTiltStrength, trigger, reduced })
  useEffect(() => {
    live.current = { tilt, turning, pressScale, labelTiltStrength, trigger, reduced }
    if (!turning) labelTilt.set(0)
    heading.set(heading.get() + turn(heading.get(), tilt))
  }, [tilt, turning, pressScale, labelTiltStrength, trigger, reduced, heading, labelTilt])

  useEffect(() => {
    const node = root.current
    if (!node || !enabled) return

    const springs = [arrowX, arrowY, labelX, labelY]
    let last: { x: number; y: number; t: number } | null = null
    let vx = 0
    let vy = 0
    let hold = 0

    const local = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect()
      return { x: event.clientX - rect.left, y: event.clientY - rect.top }
    }

    const jumpTo = (x: number, y: number) => {
      pointerX.jump(x)
      pointerY.jump(y)
      springs.forEach((spring, index) => spring.jump(index % 2 === 0 ? x : y))
    }

    const show = () => {
      opacity.stop()
      fadeScale.stop()
      opacity.jump(1)
      fadeScale.jump(1)
    }

    const settle = () => {
      heading.set(heading.get() + turn(heading.get(), live.current.tilt))
      labelTilt.set(0)
    }

    // `always` parks the cursor in the middle until the pointer first comes in
    if (live.current.trigger === 'always') {
      jumpTo(node.clientWidth / 2, node.clientHeight / 2)
      show()
    }

    const arrive = (event: PointerEvent) => {
      const { x, y } = local(event)
      jumpTo(x, y)
      last = { x, y, t: event.timeStamp }
      vx = 0
      vy = 0
      show()
    }

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') arrive(event)
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      // the pointer was already inside when the listeners were attached
      if (!last) return arrive(event)

      const { x, y } = local(event)
      pointerX.set(x)
      pointerY.set(y)

      const dt = Math.max(1, event.timeStamp - last.t)
      const blend = 1 - Math.exp(-dt / VELOCITY_TAU)
      vx += (((x - last.x) / dt) * 1000 - vx) * blend
      vy += (((y - last.y) / dt) * 1000 - vy) * blend
      last = { x, y, t: event.timeStamp }

      if (!live.current.turning) return
      const speed = Math.hypot(vx, vy)
      if (speed < TILT_MIN_SPEED) return

      if (speed >= HEADING_MIN_SPEED) {
        const facing = (Math.atan2(vy, vx) * 180) / Math.PI - ARROW_HEADING
        heading.set(heading.get() + turn(heading.get(), facing))
      }
      labelTilt.set(live.current.labelTiltStrength * labelLean(vx, vy, speed))

      window.clearTimeout(hold)
      hold = window.setTimeout(settle, HOLD_MS)
    }

    const onLeave = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      window.clearTimeout(hold)
      settle()
      press.set(1)
      last = null
      if (live.current.trigger === 'always') return
      animate(opacity, 0, EXIT)
      animate(fadeScale, live.current.reduced ? 1 : EXIT_SCALE, EXIT)
    }

    const onDown = (event: PointerEvent) => {
      if (event.pointerType !== 'touch') press.set(live.current.pressScale)
    }
    const onUp = () => press.set(1)

    node.addEventListener('pointerenter', onEnter)
    node.addEventListener('pointermove', onMove)
    node.addEventListener('pointerleave', onLeave)
    node.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onUp)
    return () => {
      window.clearTimeout(hold)
      node.removeEventListener('pointerenter', onEnter)
      node.removeEventListener('pointermove', onMove)
      node.removeEventListener('pointerleave', onLeave)
      node.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onUp)
    }
  }, [
    root,
    enabled,
    pointerX,
    pointerY,
    arrowX,
    arrowY,
    labelX,
    labelY,
    heading,
    labelTilt,
    press,
    opacity,
    fadeScale,
  ])

  // switching to `always` shows the cursor straight away; back to `hover` hides it until the next visit
  useEffect(() => {
    if (!enabled) return
    if (trigger === 'always') {
      const node = root.current
      // never visited yet: park it in the middle rather than the corner
      if (node && arrowX.get() === 0 && arrowY.get() === 0) {
        const x = node.clientWidth / 2
        const y = node.clientHeight / 2
        ;[pointerX, arrowX, labelX].forEach((value) => value.jump(x))
        ;[pointerY, arrowY, labelY].forEach((value) => value.jump(y))
      }
      opacity.jump(1)
      fadeScale.jump(1)
    } else if (!root.current?.matches(':hover')) {
      opacity.jump(0)
    }
  }, [
    enabled,
    trigger,
    root,
    opacity,
    fadeScale,
    pointerX,
    pointerY,
    arrowX,
    arrowY,
    labelX,
    labelY,
  ])

  return { arrowX, arrowY, labelX, labelY, rotate, labelRotate, scale, opacity, fadeScale }
}
