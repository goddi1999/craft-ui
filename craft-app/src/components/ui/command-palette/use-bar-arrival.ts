import { animate, useMotionValue, useReducedMotion } from 'motion/react'
import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent, RefObject } from 'react'

import {
  getBarPose,
  getItemPresence,
  HANDLE_TRAVEL,
  HIDE_SPRING,
  INTRO_SPRING,
  SHOW_SPRING,
} from './command-palette.motion'

/** A press that moves less than this is a click. */
const DRAG_THRESHOLD = 5
/** How far ahead a flick is read, in seconds. */
const FLICK_LOOKAHEAD = 0.12

const part = (row: HTMLElement, name: string) =>
  row.querySelector<HTMLElement>(`[data-part="${name}"]`)

function writePose(row: HTMLElement, handle: HTMLElement | null, progress: number) {
  const pill = part(row, 'pill')
  const pillBubble = part(row, 'pill-bubble')
  const button = part(row, 'button')
  const buttonBubble = part(row, 'button-bubble')
  if (!pill || !pillBubble || !button || !buttonBubble) return

  const contents = Array.from(row.querySelectorAll<HTMLElement>('[data-part="content"]'))
  if (handle) handle.style.transform = `translateY(${(1 - progress) * HANDLE_TRAVEL}px)`

  // at rest the stylesheet is in charge again, so the bar follows its content
  if (progress === 1) {
    row.style.transform = ''
    delete row.dataset.moving
    for (const element of [pillBubble, button, buttonBubble, ...contents]) {
      element.removeAttribute('style')
    }
    return
  }

  const pillWidth = pill.offsetWidth
  const pillLeft = pill.getBoundingClientRect().left
  // read every place before the first write
  const presences = contents.map((element) => {
    if (!pill.contains(element)) return getItemPresence(progress, 1)
    const box = element.getBoundingClientRect()
    const middle = (box.left + box.width / 2 - pillLeft) / pillWidth
    return getItemPresence(progress, Math.min(1, Math.abs(middle - 0.5) * 2))
  })
  const pose = getBarPose(progress, {
    size: button.offsetHeight,
    pillLeft: pill.offsetLeft,
    pillWidth,
    buttonLeft: button.offsetLeft,
  })
  const drop = `scale(${1 / pose.stretch}, ${pose.stretch})`
  row.dataset.moving = ''
  row.style.transform = `translateY(${pose.y}px)`
  pillBubble.style.width = `${pose.pill.width}px`
  pillBubble.style.transform = `translateX(calc(-50% + ${pose.pill.x}px)) ${drop}`
  button.style.transform = `translateX(${pose.button.x}px)`
  buttonBubble.style.transform = drop

  contents.forEach((element, index) => {
    element.style.opacity = String(presences[index])
    element.style.transform = `scale(${0.7 + presences[index] * 0.3})`
  })
}

/** Brings the bar in as one drop that splits in two, and takes it away on the same path. */
export function useBarArrival({
  rowRef,
  handleRef,
  isOnScreen,
  playsIntro,
}: {
  rowRef: RefObject<HTMLDivElement | null>
  handleRef: RefObject<HTMLButtonElement | null>
  isOnScreen: boolean
  playsIntro: boolean
}) {
  const prefersReducedMotion = useReducedMotion() ?? false
  const hasIntro = playsIntro && !prefersReducedMotion
  const progress = useMotionValue(hasIntro ? 0 : 1)
  const [isShown, setIsShown] = useState(true)
  const dragRef = useRef<{ y: number; progress: number; isMoving: boolean } | null>(null)
  const wasDraggedRef = useRef(false)

  const write = useEffectEvent((value: number) => {
    if (rowRef.current) writePose(rowRef.current, handleRef.current, value)
  })

  useLayoutEffect(() => {
    write(progress.get())
    return progress.on('change', (value) => write(value))
  }, [progress])

  useEffect(() => {
    if (!hasIntro || !isOnScreen) return
    const intro = animate(progress, 1, INTRO_SPRING)
    return () => intro.stop()
  }, [hasIntro, isOnScreen, progress])

  const setShown = (next: boolean) => {
    setIsShown(next)
    const target = next ? 1 : 0
    if (prefersReducedMotion) progress.jump(target)
    else animate(progress, target, next ? SHOW_SPRING : HIDE_SPRING)
  }

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    wasDraggedRef.current = false
    if (event.button !== 0 || !event.isPrimary || prefersReducedMotion) return
    event.currentTarget.setPointerCapture(event.pointerId)
    dragRef.current = { y: event.clientY, progress: progress.get(), isMoving: false }
  }

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current
    if (!drag) return
    if (!drag.isMoving) {
      if (Math.abs(event.clientY - drag.y) < DRAG_THRESHOLD) return
      // grab it where it is now, not where the press began
      progress.stop()
      dragRef.current = { y: event.clientY, progress: progress.get(), isMoving: true }
      wasDraggedRef.current = true
      return
    }
    const next = drag.progress - (event.clientY - drag.y) / HANDLE_TRAVEL
    // above its place the bar gives way, but less and less
    progress.set(next > 1 ? 1 + (next - 1) * 0.08 : Math.max(0, next))
  }

  const handlePointerEnd = () => {
    const isMoving = dragRef.current?.isMoving
    dragRef.current = null
    if (isMoving) setShown(progress.get() + progress.getVelocity() * FLICK_LOOKAHEAD > 0.5)
  }

  const handleClick = () => {
    if (wasDraggedRef.current) wasDraggedRef.current = false
    else setShown(!isShown)
  }

  return {
    isShown,
    setShown,
    handleProps: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerEnd,
      onPointerCancel: handlePointerEnd,
      onClick: handleClick,
    },
  }
}
