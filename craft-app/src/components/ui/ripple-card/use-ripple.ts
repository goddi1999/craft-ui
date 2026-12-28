import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'motion/react'

import type { Ripple, RippleMoment } from './ripple-card.types'
import { createRippleStage, type RippleLook } from './ripple-stage'

/** Seconds: the pull before the ring leaves, and the whole ripple. */
const CHARGE = 0.24
const TOTAL = 1.55

const ramp = (from: number, to: number, at: number) => {
  const share = Math.min(1, Math.max(0, (at - from) / (to - from)))
  return share * share * (3 - 2 * share)
}

/** What the ripple looks like `time` seconds after the press. */
function toMoment(time: number, farthest: number): Omit<RippleMoment, 'x' | 'y'> {
  const ran = Math.max(0, time - CHARGE)
  return {
    radius: farthest * 0.92 * (1 - Math.exp(-2.8 * ran)),
    pull: ramp(0, CHARGE, time) * (1 - ramp(CHARGE, CHARGE + 0.16, time)),
    glow: ramp(CHARGE - 0.06, CHARGE + 0.1, time) * (1 - ramp(1, TOTAL, time)),
    hold: ramp(CHARGE - 0.06, CHARGE + 0.1, time) * (1 - ramp(0.75, TOTAL - 0.1, time)),
    travel: time / TOTAL,
  }
}

type RippleOptions = RippleLook & { speed: number }

/** Runs a ripple over the card. With reduced motion only a soft light comes and goes. */
export function useRipple(options: RippleOptions) {
  const card = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const stage = useRef<ReturnType<typeof createRippleStage>>(null)
  const frame = useRef(0)
  const reduced = useReducedMotion()

  /** Builds the shader and takes a first picture ahead of the press, which then starts at once. */
  const prepare = () => {
    if (reduced || !card.current || !canvas.current) return
    if (stage.current && !stage.current.lost()) return
    stage.current = createRippleStage(card.current, canvas.current)
    stage.current?.capture(options)
  }

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const flash = (element: HTMLElement, x: number, y: number) => {
    const light = document.createElement('span')
    light.ariaHidden = 'true'
    light.style.cssText = `position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at ${x}px ${y}px, rgb(160 145 230 / .35), transparent 70%)`
    element.append(light)
    const fade = light.animate({ opacity: [0, 1, 0] }, { duration: 500, easing: 'ease' })
    fade.onfinish = () => light.remove()
  }

  const ripple: Ripple = (from) => {
    const element = card.current
    if (!element || !canvas.current) return
    const box = element.getBoundingClientRect()
    let point = from
    if (point instanceof Element) {
      const trigger = point.getBoundingClientRect()
      point = { x: trigger.x + trigger.width / 2, y: trigger.y + trigger.height / 2 }
    }
    const x = point.x - box.left
    const y = point.y - box.top

    prepare()
    const current = stage.current
    if (reduced || !current) {
      flash(element, x, y)
      return
    }

    cancelAnimationFrame(frame.current)
    current.capture(options)
    const farthest = Math.hypot(Math.max(x, box.width - x), Math.max(y, box.height - y))
    let start = 0
    const tick = (now: number) => {
      start ||= now
      const time = ((now - start) / 1000) * options.speed
      if (time >= TOTAL) {
        current.clear()
        return
      }
      const moment = toMoment(time, farthest)
      current.draw({ ...moment, glow: moment.glow * options.glow, x, y })
      frame.current = requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }

  return { card, canvas, ripple, prepare }
}
