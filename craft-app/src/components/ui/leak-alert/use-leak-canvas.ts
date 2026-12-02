import { useEffect, type RefObject } from 'react'

import { PACK, PHASE, PIPE } from './leak-alert.constants'
import { drawFrame, packSlots, type FrameState } from './leak-alert.draw'
import type { Spurt } from './leak-alert.types'

type Options = {
  color: string
  background: string
  loopMs: number
  rate: number
  /** Run the loop; otherwise hold the open, packed frame. */
  animate: boolean
}

const random = (min: number, max: number) => min + Math.random() * (max - min)

/**
 * Runs the leak loop on a canvas: sizes it to its box at the device pixel ratio, steps the
 * spurting particles, and pauses while the canvas is off screen.
 */
export function useLeakCanvas(canvasRef: RefObject<HTMLCanvasElement | null>, { color, background, loopMs, rate, animate }: Options) {
  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let width = 0
    let height = 0
    let frame = 0
    let visible = true
    let last = 0
    let clock = 0
    let emitDebt = 0
    let flip = 1
    const spurts: Spurt[] = []
    const vacant = new Map<string, number>()
    // the rightmost slot of each row that still sits in the open gap
    const edge = (row: number) =>
      packSlots(PIPE.gap)
        .filter((slot) => slot.row === row && slot.x < PIPE.gap - 0.06)
        .at(-1)

    const render = (t: number) => {
      const state: FrameState = { t, now: clock, spurts, vacant }
      drawFrame(ctx, { width, height, color, background, loopMs }, state)
    }

    const emit = () => {
      flip = Math.random() < 0.7 ? -flip : flip
      const row = flip
      const tiny = Math.random() < 0.35
      const slot = Math.random() < 0.6 ? edge(row) : edge(0)
      const ox = slot ? -PIPE.gap / 2 + slot.x : PIPE.gap / 2 - 0.2
      const oy = slot ? slot.y : row * 0.2
      if (slot && !tiny) vacant.set(slot.key, clock + random(0.28, 0.42))
      spurts.push({
        x: ox + random(-0.02, 0.04),
        y: oy,
        vx: random(-0.1, 0.45),
        vy: row * (tiny ? random(2, 2.8) : random(1.35, 2)),
        r: tiny ? random(0.016, 0.026) : PACK.radius * random(0.85, 1),
        age: 0,
        life: tiny ? random(0.5, 0.75) : random(0.42, 0.62),
      })
    }

    const step = (time: number) => {
      const dt = last ? Math.min(0.05, (time - last) / 1000) : 0
      last = time
      clock += dt
      const t = ((clock * 1000) % loopMs) / loopMs

      if (t > PHASE.openEnd + 0.03 && t < PHASE.stopAt) {
        emitDebt += dt * rate
        while (emitDebt >= 1) {
          emitDebt -= 1
          emit()
        }
      }
      for (let i = spurts.length - 1; i >= 0; i -= 1) {
        const spurt = spurts[i]
        spurt.age += dt
        // air drag: quick burst, then they hang and fade
        const drag = Math.exp(-2.6 * dt)
        spurt.vx *= drag
        spurt.vy *= drag
        spurt.x += spurt.vx * dt
        spurt.y += spurt.vy * dt
        if (spurt.age >= spurt.life) spurts.splice(i, 1)
      }
      for (const [key, until] of vacant) if (clock > until + 0.3) vacant.delete(key)
      if (t < PHASE.openAt) vacant.clear()

      render(t)
      frame = requestAnimationFrame(step)
    }

    const start = () => {
      cancelAnimationFrame(frame)
      if (!animate || !visible) return
      last = 0
      frame = requestAnimationFrame(step)
    }

    const resize = () => {
      const box = canvas.getBoundingClientRect()
      const ratio = window.devicePixelRatio || 1
      width = box.width
      height = box.height
      canvas.width = Math.round(width * ratio)
      canvas.height = Math.round(height * ratio)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      // a still frame: open and packed, halfway through the leak
      if (!animate) render(0.5)
      else render(((clock * 1000) % loopMs) / loopMs)
    }

    const sizeObserver = new ResizeObserver(resize)
    sizeObserver.observe(canvas)
    const viewObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      start()
    })
    viewObserver.observe(canvas)
    resize()
    start()

    return () => {
      cancelAnimationFrame(frame)
      sizeObserver.disconnect()
      viewObserver.disconnect()
    }
  }, [canvasRef, color, background, loopMs, rate, animate])
}
