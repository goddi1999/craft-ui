import {
  COLORS,
  CURVES,
  FADE_MS,
  INTRO,
  MAX_SPEED,
  PITCH_TILTED,
  PITCH_TOP,
  SWITCH,
} from './easing-rings.constants'
import type { EasingRingsCurve } from './easing-rings.types'

type Phase =
  | { kind: 'idle' }
  | { kind: 'intro'; start: number }
  | { kind: 'switch'; start: number; from: EasingRingsCurve }
  | { kind: 'fade'; start: number; from: EasingRingsCurve | null }

type Vec = { x: number; y: number; z: number }

type Frame = {
  pitch: number
  /** Card angle round the axis; π points left. */
  sweep: number
  /** 0 → 1 share of the turn done, which spokes are filled in. */
  swept: number
  card: number
  floor: number
  /** Fade of the whole field, for reduced motion. */
  field: number
  /** Card shape and arrows ahead of the card. */
  from: EasingRingsCurve | null
  to: EasingRingsCurve
  /** Intro only: ms since the start, to drop the first spoke. */
  drop: number | null
  /** Reduced motion: every spoke changes together by this much. */
  uniform?: number
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a))
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const out = (t: number) => 1 - (1 - t) ** 3
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

function speedColor(s: number, alpha: number) {
  const [a, b, k] = s < 0.5 ? [COLORS.slow, COLORS.mid, s / 0.5] : [COLORS.mid, COLORS.fast, (s - 0.5) / 0.5]
  const c = a.map((v, i) => Math.round(lerp(v, b[i], k)))
  return `rgba(${c[0]},${c[1]},${c[2]},${alpha})`
}

/**
 * Draws the easing rings on a 2D canvas with a small hand-rolled 3D projection: a floor disc,
 * spokes of arrows, and a card standing on the radius that sweeps round the axis.
 */
export class RingsScene {
  private ctx: CanvasRenderingContext2D | null
  private w = 0
  private h = 0
  private dpr = 1
  private raf = 0
  private phase: Phase = { kind: 'idle' }
  private shown = false
  curve: EasingRingsCurve
  reduced = false
  slowdown = 1
  spokes: number
  rings: number
  onPlayingChange: (playing: boolean) => void = () => {}

  private canvas: HTMLCanvasElement

  constructor(canvas: HTMLCanvasElement, curve: EasingRingsCurve, spokes: number, rings: number) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.curve = curve
    this.spokes = spokes
    this.rings = rings
  }

  get playing() {
    return this.phase.kind !== 'idle'
  }

  resize(width: number, height: number, dpr: number) {
    this.w = width
    this.h = height
    this.dpr = dpr
    this.canvas.width = Math.round(width * dpr)
    this.canvas.height = Math.round(height * dpr)
    if (!this.playing) this.render(performance.now())
  }

  /** The whole story: drop, tilt, sweep, settle. */
  play() {
    if (this.reduced) {
      this.begin({ kind: 'fade', start: performance.now(), from: null })
      return
    }
    this.begin({ kind: 'intro', start: performance.now() })
  }

  /** Sweeps round again with a new curve, re-colouring the field behind the card. */
  switchTo(curve: EasingRingsCurve) {
    if (curve === this.curve && this.shown) return
    const from = this.shown ? this.curve : null
    this.finish()
    this.curve = curve
    if (from === null) {
      this.play()
      return
    }
    this.begin(this.reduced ? { kind: 'fade', start: performance.now(), from } : { kind: 'switch', start: performance.now(), from })
  }

  /** Jumps to the settled field. */
  finish() {
    if (!this.playing) return
    cancelAnimationFrame(this.raf)
    this.raf = 0
    this.phase = { kind: 'idle' }
    this.shown = true
    this.render(performance.now())
    this.onPlayingChange(false)
  }

  /** Shows the settled field without playing anything. */
  settle() {
    this.shown = true
    if (!this.playing) this.render(performance.now())
  }

  destroy() {
    cancelAnimationFrame(this.raf)
    this.raf = 0
  }

  private begin(phase: Phase) {
    cancelAnimationFrame(this.raf)
    this.phase = phase
    this.onPlayingChange(true)
    const step = (now: number) => {
      const done = this.render(now)
      if (done) {
        this.phase = { kind: 'idle' }
        this.shown = true
        this.raf = 0
        this.render(now)
        this.onPlayingChange(false)
        return
      }
      this.raf = requestAnimationFrame(step)
    }
    this.raf = requestAnimationFrame(step)
  }

  /** Scene parameters at a moment; `done` once the phase has run out. */
  private frameAt(now: number): Frame & { done: boolean } {
    const phase = this.phase
    const settled: Frame = {
      pitch: PITCH_TOP,
      sweep: Math.PI * 3,
      swept: 1,
      card: 0,
      floor: 1,
      field: this.shown ? 1 : 0,
      from: null,
      to: this.curve,
      drop: null,
    }
    if (phase.kind === 'idle') return { ...settled, done: false }
    const t = (now - phase.start) / this.slowdown

    if (phase.kind === 'fade') {
      const k = clamp01(t / FADE_MS)
      return { ...settled, field: phase.from === null ? k : 1, uniform: k, from: phase.from, done: k >= 1 }
    }

    if (phase.kind === 'intro') {
      const sweep = inOut(span(t, INTRO.sweepStart, INTRO.sweepEnd))
      const pitch = lerp(
        lerp(0, PITCH_TILTED, inOut(span(t, INTRO.tiltStart, INTRO.tiltEnd))),
        PITCH_TOP,
        inOut(span(t, INTRO.topStart, INTRO.topEnd)),
      )
      return {
        pitch,
        sweep: Math.PI + sweep * Math.PI * 2,
        swept: sweep,
        card: 1 - span(t, INTRO.sweepEnd, INTRO.cardOutEnd),
        floor: out(span(t, INTRO.tiltStart, INTRO.tiltEnd)),
        field: 1,
        from: null,
        to: this.curve,
        drop: t,
        done: t >= INTRO.cardOutEnd,
      }
    }

    const sweep = inOut(span(t, SWITCH.sweepStart, SWITCH.sweepEnd))
    const pitch = lerp(
      lerp(PITCH_TOP, PITCH_TILTED, inOut(span(t, 0, SWITCH.tiltBackEnd))),
      PITCH_TOP,
      inOut(span(t, SWITCH.topStart, SWITCH.topEnd)),
    )
    return {
      pitch,
      sweep: Math.PI + sweep * Math.PI * 2,
      swept: sweep,
      card: Math.min(out(span(t, 0, SWITCH.cardIn)), 1 - span(t, SWITCH.sweepEnd, SWITCH.cardOutEnd)),
      floor: 1,
      field: 1,
      from: phase.from,
      to: this.curve,
      drop: null,
      done: t >= SWITCH.cardOutEnd,
    }
  }

  /** Draws one frame. Returns true when the running phase has finished. */
  private render(now: number) {
    const ctx = this.ctx
    if (!ctx || !this.w || !this.h) return false
    const f = this.frameAt(now)
    const { w, h } = this
    const R = Math.min(w, h * 1.15) * 0.4
    const cardH = R * 0.95
    const cosP = Math.cos(f.pitch)
    const sinP = Math.sin(f.pitch)
    // keep the composition centred: in side view the floor line sits below the middle
    const cx = w / 2
    const cy = h / 2 + cardH * 0.45 * cosP
    const focal = R * 6

    const depth = (p: Vec) => p.y * sinP + p.z * cosP
    const project = (p: Vec) => {
      const s = focal / (focal - depth(p))
      return { x: cx + p.x * s, y: cy + (-p.y * cosP + p.z * sinP) * s, s }
    }

    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)

    // floor
    if (f.floor > 0) {
      ctx.beginPath()
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2
        const p = project({ x: Math.cos(a) * R * 1.03, y: 0, z: Math.sin(a) * R * 1.03 })
        if (i === 0) ctx.moveTo(p.x, p.y)
        else ctx.lineTo(p.x, p.y)
      }
      ctx.closePath()
      ctx.globalAlpha = f.floor
      ctx.fillStyle = COLORS.floor
      ctx.fill()
      ctx.strokeStyle = COLORS.floorEdge
      ctx.lineWidth = 1.5
      ctx.stroke()
      ctx.globalAlpha = 1
    }

    const n = this.rings
    const radiusAt = (k: number) => R * (0.97 - 0.8 * (k / Math.max(1, n - 1)))
    const timeAtRadius = (r: number) => clamp01((0.97 * R - r) / (0.8 * R))

    type Arrow = { tail: Vec; head: Vec; s: number; alpha: number; d: number; k: number }
    const arrows: Arrow[] = []
    const addArrow = (mid: Vec, dir: Vec, s: number, alpha: number, r: number) => {
      // inner rings sit closer together, so their arrows shrink with the radius
      const len = R * (0.03 + 0.085 * s) * lerp(0.4, 1, r / R)
      const tail = { x: mid.x - (dir.x * len) / 2, y: mid.y - (dir.y * len) / 2, z: mid.z - (dir.z * len) / 2 }
      const head = { x: mid.x + (dir.x * len) / 2, y: mid.y + (dir.y * len) / 2, z: mid.z + (dir.z * len) / 2 }
      arrows.push({ tail, head, s, alpha, d: depth(mid), k: lerp(0.55, 1, r / R) })
    }
    const speedOf = (curve: EasingRingsCurve, k: number) =>
      clamp01(CURVES[curve].speed(k / Math.max(1, n - 1)) / MAX_SPEED)

    const step = (Math.PI * 2) / this.spokes
    for (let j = 0; j < this.spokes; j++) {
      const theta = Math.PI + j * step
      // how far the card has passed this spoke, in a short ramp
      const passed = f.from === null && f.drop === null && f.swept >= 1 ? 1 : clamp01((f.swept * Math.PI * 2 - j * step) / 0.45)
      const reveal = f.uniform !== undefined || f.from !== null ? 1 : j === 0 && f.drop !== null ? 1 : passed
      const mix = f.uniform ?? (f.from === null ? 1 : passed)
      if (reveal <= 0 || f.field <= 0) continue
      const ux = Math.cos(theta)
      const uz = Math.sin(theta)
      for (let k = 0; k < n; k++) {
        const r = radiusAt(k)
        const s = f.from === null ? speedOf(f.to, k) : lerp(speedOf(f.from, k), speedOf(f.to, k), mix)
        let mid: Vec = { x: ux * r, y: 0, z: uz * r }
        let dir: Vec = { x: -ux, y: 0, z: -uz }
        let alpha = f.field * (f.from === null ? out(reveal) : 1)

        // the intro drops the first spoke's arrows from above, each falling on the chosen curve
        if (j === 0 && f.drop !== null) {
          const local = (f.drop - INTRO.dropStart - k * INTRO.dropStagger) / INTRO.dropDuration
          if (local <= 0) continue
          const fall = CURVES[f.to].ease(clamp01(local))
          const turn = out(clamp01((f.drop - INTRO.dropStart - k * INTRO.dropStagger - INTRO.dropDuration) / INTRO.turn))
          mid = { ...mid, y: cardH * 1.25 * (1 - fall) }
          dir = { x: lerp(0, -ux, turn), y: lerp(-1, 0, turn), z: lerp(0, -uz, turn) }
          const norm = Math.hypot(dir.x, dir.y, dir.z) || 1
          dir = { x: dir.x / norm, y: dir.y / norm, z: dir.z / norm }
          alpha = Math.min(1, local * 4)
          if (fall < 1) {
            // a faint trail above a falling arrow
            const a = project({ ...mid, y: mid.y + cardH * 0.3 })
            const b = project(mid)
            ctx.strokeStyle = speedColor(s, 0.25 * alpha)
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }
        addArrow(mid, dir, s, alpha, r)
      }
    }

    // the card: the curve's speed, standing on the radius at the sweep angle
    const cardCurve = f.to
    const ux = Math.cos(f.sweep)
    const uz = Math.sin(f.sweep)
    const cardDepth = depth({ x: ux * R * 0.5, y: cardH * 0.3, z: uz * R * 0.5 })
    let peak = 0
    for (let i = 0; i <= 40; i++) peak = Math.max(peak, CURVES[cardCurve].speed(i / 40))
    const drawCard = () => {
      if (f.card <= 0.001) return
      ctx.beginPath()
      const base = project({ x: 0, y: 0, z: 0 })
      ctx.moveTo(base.x, base.y)
      const STEPS = 48
      for (let i = 0; i <= STEPS; i++) {
        const r = (i / STEPS) * R
        const v = CURVES[cardCurve].speed(timeAtRadius(r)) / (peak || 1)
        const p = project({ x: ux * r, y: cardH * v, z: uz * r })
        ctx.lineTo(p.x, p.y)
      }
      const rim = project({ x: ux * R, y: 0, z: uz * R })
      ctx.lineTo(rim.x, rim.y)
      ctx.closePath()
      ctx.globalAlpha = f.card
      ctx.fillStyle = COLORS.card
      ctx.fill()
      ctx.strokeStyle = COLORS.cardEdge
      ctx.lineWidth = 1.25
      ctx.stroke()
      ctx.globalAlpha = 1
    }

    const drawArrow = (arrow: Arrow) => {
      const a = project(arrow.tail)
      const b = project(arrow.head)
      const dx = b.x - a.x
      const dy = b.y - a.y
      const len = Math.hypot(dx, dy)
      if (len < 0.3) return
      const scale = (a.s + b.s) / 2
      const headLen = Math.min(len * 0.55, (3 + 6 * arrow.s) * scale * arrow.k)
      const headW = headLen * 0.62
      const ex = dx / len
      const ey = dy / len
      const bx = b.x - ex * headLen
      const by = b.y - ey * headLen
      ctx.strokeStyle = speedColor(arrow.s, arrow.alpha)
      ctx.fillStyle = ctx.strokeStyle
      ctx.lineWidth = (1 + 1.6 * arrow.s) * scale * arrow.k
      ctx.beginPath()
      ctx.moveTo(a.x, a.y)
      ctx.lineTo(bx, by)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(b.x, b.y)
      ctx.lineTo(bx - ey * headW, by + ex * headW)
      ctx.lineTo(bx + ey * headW, by - ex * headW)
      ctx.closePath()
      ctx.fill()
    }

    arrows.sort((p, q) => p.d - q.d)
    let cardDrawn = false
    for (const arrow of arrows) {
      if (!cardDrawn && arrow.d > cardDepth) {
        drawCard()
        cardDrawn = true
      }
      drawArrow(arrow)
    }
    if (!cardDrawn) drawCard()

    // the bright ring in the middle where time runs out
    if (f.floor > 0 && f.field > 0) {
      const centreAlpha = f.floor * f.field * (f.drop === null ? 1 : out(span(f.swept, 0.6, 1)))
      if (centreAlpha > 0) {
        ctx.beginPath()
        for (let i = 0; i <= 48; i++) {
          const a = (i / 48) * Math.PI * 2
          const p = project({ x: Math.cos(a) * R * 0.1, y: 0, z: Math.sin(a) * R * 0.1 })
          if (i === 0) ctx.moveTo(p.x, p.y)
          else ctx.lineTo(p.x, p.y)
        }
        ctx.strokeStyle = speedColor(0, 0.9 * centreAlpha)
        ctx.lineWidth = 3
        ctx.stroke()
      }
    }

    return f.done
  }
}
