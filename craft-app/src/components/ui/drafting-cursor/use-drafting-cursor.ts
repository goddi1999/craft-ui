import { useEffect, useRef, useState, type RefObject } from 'react'

import {
  AUTOPLAY_IDLE_MS,
  AUTOPLAY_LOOP_MS,
  DRAG_THRESHOLD,
  MEASURE_FADE_MS,
  PIN_FADE_MS,
} from './drafting-cursor.constants'
import type { DraftingMeasurement, DraftingPoint } from './drafting-cursor.types'
import { autoplayPoint, measure, type Size } from './drafting-cursor.utils'

export type MeasureState = {
  id: number
  from: DraftingPoint
  to: DraftingPoint
  phase: 'drag' | 'hold' | 'fade'
  /** performance.now() when the current phase ends (hold → fade → gone). */
  until: number
}

export type PinState = { id: number; x: number; y: number; born: number; leaving: number | null }

export type DraftingSnapshot = {
  pointer: DraftingPoint | null
  /** Someone (a person or the autoplay ghost) is pointing at the area. */
  active: boolean
  pressed: boolean
  ghost: boolean
  measures: MeasureState[]
  pins: PinState[]
}

type Options = {
  smoothing: number
  measureHold: number
  maxPins: number
  pinLife: number
  autoplay: boolean
  autoplaySpeed: number
  introDuration: number
  reduced: boolean
  size: Size
  onMeasure?: (measurement: DraftingMeasurement) => void
  onPin?: (point: DraftingPoint) => void
}

type Press = { start: DraftingPoint; moved: boolean; ghost: boolean }

// autoplay script, as fractions of one loop
const GHOST_PRESS = 0.21
const GHOST_RELEASE = 0.43
const GHOST_CLICK = 0.8

const EMPTY: DraftingSnapshot = {
  pointer: null,
  active: false,
  pressed: false,
  ghost: false,
  measures: [],
  pins: [],
}

/**
 * The pointer engine: tracks the real pointer (or drives an autoplay ghost when nobody is around),
 * turns press-drag-release into measurements and clicks into pins, and ages both on a frame loop.
 */
export function useDraftingCursor(ref: RefObject<HTMLDivElement | null>, options: Options) {
  const [snapshot, setSnapshot] = useState<DraftingSnapshot>(EMPTY)
  const opts = useRef(options)
  useEffect(() => {
    opts.current = options
  })

  useEffect(() => {
    const el = ref.current
    if (!el) return

    let target: DraftingPoint | null = null
    let shown: DraftingPoint | null = null
    let inside = false
    let press: Press | null = null
    let ghost = false
    let ghostT = 0
    let measures: MeasureState[] = []
    let pins: PinState[] = []
    let nextId = 1
    let dirty = true
    let last = performance.now()
    // autoplay may start once the intro has drawn the rulers
    let idleSince = last - AUTOPLAY_IDLE_MS + opts.current.introDuration * 1000
    let raf = 0

    const local = (event: PointerEvent): DraftingPoint => {
      const rect = el.getBoundingClientRect()
      return { x: event.clientX - rect.left, y: event.clientY - rect.top }
    }

    const fadeHeld = (now: number) => {
      for (const m of measures) {
        if (m.phase === 'hold') {
          m.phase = 'fade'
          m.until = now + MEASURE_FADE_MS
        }
      }
    }

    const begin = (point: DraftingPoint, isGhost: boolean) => {
      press = { start: point, moved: false, ghost: isGhost }
      dirty = true
    }

    const end = (now: number) => {
      if (!press) return
      const { start, moved } = press
      press = null
      dirty = true
      const point = shown ?? target ?? start
      if (moved) {
        const current = measures.find((m) => m.phase === 'drag')
        if (!current) return
        current.to = point
        current.phase = 'hold'
        current.until = now + opts.current.measureHold * 1000
        opts.current.onMeasure?.(measure(current.from, current.to))
        return
      }
      const pin: PinState = { id: nextId++, x: start.x, y: start.y, born: now, leaving: null }
      pins = [...pins, pin]
      const alive = pins.filter((p) => p.leaving === null)
      const extra = alive.length - Math.max(0, Math.round(opts.current.maxPins))
      for (let i = 0; i < extra; i++) alive[i].leaving = now
      opts.current.onPin?.({ x: start.x, y: start.y })
    }

    const stopGhost = (now: number) => {
      if (!ghost) return
      ghost = false
      if (press?.ghost) end(now)
      dirty = true
    }

    const onEnter = (event: PointerEvent) => {
      const now = performance.now()
      stopGhost(now)
      inside = true
      target = local(event)
      // jump to where the pointer came in instead of sliding over from where it left
      shown = target
      dirty = true
    }

    const onMove = (event: PointerEvent) => {
      if (!inside) onEnter(event)
      target = local(event)
      if (press && !press.moved) {
        const distance = Math.hypot(target.x - press.start.x, target.y - press.start.y)
        if (distance > DRAG_THRESHOLD) {
          press.moved = true
          fadeHeld(performance.now())
          measures = [
            ...measures,
            { id: nextId++, from: press.start, to: target, phase: 'drag', until: Infinity },
          ]
        }
      }
      dirty = true
    }

    const onLeave = (event: PointerEvent) => {
      if (press && !press.ghost) {
        target = local(event)
        return
      }
      // keep the last position so everything fades out where it was
      inside = false
      idleSince = performance.now()
      dirty = true
    }

    const onDown = (event: PointerEvent) => {
      if (event.button !== 0) return
      if (!inside) onEnter(event)
      target = local(event)
      shown = target
      try {
        el.setPointerCapture(event.pointerId)
      } catch {
        // synthetic or already-released pointers cannot be captured
      }
      begin(target, false)
    }

    const onUp = (event: PointerEvent) => {
      if (!press || press.ghost) return
      target = local(event)
      end(performance.now())
      const rect = el.getBoundingClientRect()
      const out =
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      if (out) onLeave(event)
    }

    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)

    const tick = (now: number) => {
      const dt = Math.min(64, now - last)
      last = now
      const o = opts.current

      // autoplay ghost
      const canGhost = o.autoplay && !o.reduced && o.size.width > 0
      if (!canGhost && ghost) stopGhost(now)
      if (canGhost && !inside && !press && !ghost && now - idleSince >= AUTOPLAY_IDLE_MS) {
        ghost = true
        ghostT = 0
        shown = null
        dirty = true
      }
      if (ghost) {
        const loop = AUTOPLAY_LOOP_MS / 1000
        const before = (ghostT % loop) / loop
        ghostT += (dt / 1000) * Math.max(0.05, o.autoplaySpeed)
        const phase = (ghostT % loop) / loop
        const wrapped = phase < before
        // the path runs a little faster than wall time so it covers the area
        target = autoplayPoint(ghostT * 1.15 + 2, o.size)
        if (!shown) shown = target
        if (!wrapped && before < GHOST_PRESS && phase >= GHOST_PRESS) begin(target, true)
        if (press?.ghost && !press.moved) {
          press.moved = true
          fadeHeld(now)
          measures = [
            ...measures,
            { id: nextId++, from: press.start, to: target, phase: 'drag', until: Infinity },
          ]
        }
        if (!wrapped && before < GHOST_RELEASE && phase >= GHOST_RELEASE) end(now)
        if (!wrapped && before < GHOST_CLICK && phase >= GHOST_CLICK) {
          begin(target, true)
          end(now)
        }
        dirty = true
      }

      // pointer smoothing, frame-rate independent
      if (target && shown && (shown.x !== target.x || shown.y !== target.y)) {
        const s = o.reduced ? 0 : Math.min(0.95, Math.max(0, o.smoothing))
        const k = s === 0 ? 1 : 1 - Math.pow(s, dt / 16.67)
        const x = shown.x + (target.x - shown.x) * k
        const y = shown.y + (target.y - shown.y) * k
        shown = Math.abs(target.x - x) < 0.05 && Math.abs(target.y - y) < 0.05 ? target : { x, y }
        dirty = true
      }

      // measurements: drag follows the pointer, hold → fade → gone
      if (measures.length) {
        const next: MeasureState[] = []
        for (const m of measures) {
          if (m.phase === 'drag' && shown && (m.to.x !== shown.x || m.to.y !== shown.y)) {
            m.to = shown
            dirty = true
          }
          if (now >= m.until) {
            if (m.phase === 'hold') {
              m.phase = 'fade'
              m.until = now + MEASURE_FADE_MS
              dirty = true
            } else if (m.phase === 'fade') {
              dirty = true
              continue
            }
          }
          next.push(m)
        }
        measures = next
      }

      // pins: live for pinLife, then fade out
      if (pins.length) {
        const life = o.pinLife * 1000
        let changed = false
        for (const p of pins) {
          if (p.leaving === null && now - p.born >= life) {
            p.leaving = now
            changed = true
          }
        }
        const kept = pins.filter((p) => p.leaving === null || now - p.leaving < PIN_FADE_MS)
        if (changed || kept.length !== pins.length) {
          pins = kept
          dirty = true
        }
      }

      if (dirty) {
        dirty = false
        setSnapshot({
          pointer: shown,
          active: inside || ghost || press !== null,
          pressed: press !== null,
          ghost,
          measures: measures.map((m) => ({ ...m })),
          pins: pins.map((p) => ({ ...p })),
        })
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointerenter', onEnter)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
    }
  }, [ref])

  return snapshot
}
