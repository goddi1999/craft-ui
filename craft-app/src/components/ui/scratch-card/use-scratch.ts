import { useEffect, useRef, type PointerEvent } from 'react'

import { createBrush, createCounter, paintFoil } from './foil'

type ScratchOptions = {
  /** The foil is on. */
  covered: boolean
  brush: number
  threshold: number
  onClear: () => void
}

type Stroke = { x: number; y: number; draw: ReturnType<typeof createBrush> }

/** Lays the foil on the canvas and takes off what the pointer rubs over. */
export function useScratch({ covered, brush, threshold, onClear }: ScratchOptions) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const stroke = useRef<Stroke | null>(null)
  const counter = useRef<ReturnType<typeof createCounter> | null>(null)

  useEffect(() => {
    const element = canvas.current
    const context = element?.getContext('2d')
    if (!element || !context || !covered) return

    const lay = () => {
      const { clientWidth: width, clientHeight: height } = element
      if (!width) return
      const scale = Math.min(window.devicePixelRatio, 2)
      element.width = width * scale
      element.height = height * scale
      context.scale(scale, scale)
      paintFoil(context, width, height)
      counter.current = createCounter()
    }
    // a new width starts the foil afresh: a stretched one would show its pixels
    let last = 0
    const observer = new ResizeObserver(() => {
      if (element.clientWidth === last) return
      last = element.clientWidth
      lay()
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [covered])

  const toPoint = (event: PointerEvent) => {
    const box = event.currentTarget.getBoundingClientRect()
    return { x: event.clientX - box.left, y: event.clientY - box.top }
  }

  const rub = (event: PointerEvent, to: { x: number; y: number }) => {
    if (!stroke.current) return
    const { draw, ...from } = stroke.current
    draw(from, to)
    counter.current?.add(from, to, brush, {
      width: event.currentTarget.clientWidth,
      height: event.currentTarget.clientHeight,
    })
    stroke.current = { ...to, draw }
  }

  const handleDown = (event: PointerEvent<HTMLCanvasElement>) => {
    const context = event.currentTarget.getContext('2d')
    if (!covered || !context || event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    const at = toPoint(event)
    stroke.current = { ...at, draw: createBrush(context, brush) }
    rub(event, at)
  }

  const handleMove = (event: PointerEvent) => {
    if (!stroke.current) return
    rub(event, toPoint(event))
    if ((counter.current?.share() ?? 0) >= threshold) {
      stroke.current = null
      onClear()
    }
  }

  const handleEnd = () => {
    stroke.current = null
  }

  return {
    canvas,
    handlers: {
      onPointerDown: handleDown,
      onPointerMove: handleMove,
      onPointerUp: handleEnd,
      onPointerCancel: handleEnd,
    },
  }
}
