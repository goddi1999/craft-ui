import { COLUMN_POP_MS, COLUMN_STAGGER_MS, PACK, PHASE, PIPE } from './leak-alert.constants'
import type { Spurt } from './leak-alert.types'
import { easeInOut, easeOut, hash, progress } from './leak-alert.utils'

export type Scene = {
  width: number
  height: number
  color: string
  background: string
  loopMs: number
}

export type FrameState = {
  /** Position in the loop, 0 to 1. */
  t: number
  /** Seconds since the loop began, for the wobble. */
  now: number
  spurts: Spurt[]
  /** Packed slots that just spurted, with the time (s) they refill. */
  vacant: Map<string, number>
}

/** Pipe diameter and centre line for a canvas of this size. */
export function layout(width: number, height: number) {
  const d = Math.min(height * 0.44, width / (2 * PIPE.length + PIPE.gap + 0.9))
  return { d, cx: width / 2, cy: height / 2 }
}

/** How open the joint is at loop position `t`, 0 to 1. */
export function openness(t: number) {
  return easeOut(progress(t, PHASE.openAt, PHASE.openEnd)) * (1 - easeInOut(progress(t, PHASE.closeAt, PHASE.closeEnd)))
}

/** Where the pack and the right pipe sit right now, in pixels. */
export function joint(width: number, height: number, t: number) {
  const { d, cx, cy } = layout(width, height)
  const gap = openness(t) * PIPE.gap * d
  return { d, cy, left: cx - gap / 2, right: cx + gap / 2 }
}

/** Every packed slot: row, column and its resting centre relative to the left pipe's open end. */
export function packSlots(gapD: number) {
  const slots: { key: string; row: number; col: number; x: number; y: number }[] = []
  for (const row of [-1, 0, 1]) {
    const start = row === 0 ? -0.08 : 0.04
    for (let col = 0; start + col * PACK.spacing < gapD + 0.3; col += 1) {
      slots.push({ key: `${row}:${col}`, row, col, x: start + col * PACK.spacing, y: row * PACK.row })
    }
  }
  return slots
}

function cylinder(ctx: CanvasRenderingContext2D, x0: number, x1: number, cy: number, d: number, fill: string, stroke: string) {
  const ry = d / 2
  const rx = PIPE.rx * d
  // body: the left cap's back half, the side walls and the whole right ellipse
  ctx.beginPath()
  ctx.ellipse(x0, cy, rx, ry, 0, Math.PI / 2, (Math.PI * 3) / 2)
  ctx.lineTo(x1, cy - ry)
  ctx.ellipse(x1, cy, rx, ry, 0, -Math.PI / 2, Math.PI / 2)
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()

  ctx.strokeStyle = stroke
  ctx.beginPath()
  ctx.ellipse(x0, cy, rx, ry, 0, Math.PI / 2, (Math.PI * 3) / 2)
  ctx.moveTo(x0, cy - ry)
  ctx.lineTo(x1, cy - ry)
  ctx.moveTo(x0, cy + ry)
  ctx.lineTo(x1, cy + ry)
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(x1, cy, rx, ry, 0, 0, Math.PI * 2)
  ctx.stroke()
}

/** Draws one frame of the loop. Sizes are CSS pixels; the caller scales for the device ratio. */
export function drawFrame(ctx: CanvasRenderingContext2D, scene: Scene, state: FrameState) {
  const { width, height, color, background, loopMs } = scene
  const { t, now, spurts, vacant } = state
  const { d, cy, left, right } = joint(width, height, t)
  const length = PIPE.length * d

  ctx.clearRect(0, 0, width, height)
  ctx.lineWidth = Math.max(1, PIPE.line * d)
  ctx.lineJoin = 'round'

  cylinder(ctx, left - length, left, cy, d, background, color)

  // the pack shows through the open end and in the gap; the right pipe hides the rest
  const fade = 1 - progress(t, PHASE.closeAt, PHASE.closeAt + 0.05)
  if (fade > 0 && t >= PHASE.openAt) {
    ctx.save()
    ctx.beginPath()
    ctx.ellipse(left, cy, PIPE.rx * d, d / 2, 0, 0, Math.PI * 2)
    ctx.rect(left, cy - d, width, d * 2)
    ctx.clip('nonzero')
    ctx.fillStyle = color
    const sinceOpen = (t - PHASE.openAt) * loopMs
    for (const slot of packSlots(PIPE.gap)) {
      const pop = easeOut((sinceOpen - slot.col * COLUMN_STAGGER_MS) / COLUMN_POP_MS)
      const refill = vacant.get(slot.key)
      const back = refill === undefined ? 1 : easeOut((now - refill) / 0.2)
      const scale = (0.4 + 0.6 * pop) * (refill !== undefined && now < refill ? 0 : 0.3 + 0.7 * back)
      if (scale <= 0) continue
      const seed = hash(slot.row * 31 + slot.col)
      const wx = Math.sin(now * 2.6 + seed * 6.28) * PACK.wobble
      const wy = Math.cos(now * 3.1 + seed * 9.1) * PACK.wobble
      ctx.globalAlpha = fade * Math.min(1, pop * 1.4)
      ctx.beginPath()
      ctx.arc(left + (slot.x + wx) * d, cy + (slot.y + wy) * d, PACK.radius * d * scale, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
    ctx.globalAlpha = 1
  }

  cylinder(ctx, right, right + length, cy, d, background, color)

  // spurts fly over everything, shrinking and fading at the end of their life
  ctx.fillStyle = color
  for (const spurt of spurts) {
    const life = spurt.age / spurt.life
    ctx.globalAlpha = 1 - life * life * life * life
    ctx.beginPath()
    ctx.arc(width / 2 + spurt.x * d, cy + spurt.y * d, spurt.r * d * (1 - 0.3 * life), 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}
