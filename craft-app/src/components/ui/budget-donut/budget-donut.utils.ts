import { GAP } from './budget-donut.constants'
import type { Pt, Spring } from './budget-donut.types'

export const mix = (p: readonly [number, number], t: number) => p[0] + (p[1] - p[0]) * t
export const rad = (a: number) => ((a - 90) * Math.PI) / 180
export const clamp01 = (n: number) => Math.min(1, Math.max(0, n))

/** Each slice's [start, end] angle in degrees, clockwise from the top. */
export function spansFor(amounts: readonly number[]) {
  const total = amounts.reduce((s, a) => s + a, 0) || 1
  let a = 0
  return amounts.map((n) => {
    const s = a
    a += (n / total) * 360
    return [s, a] as const
  })
}

/** Ink steps for the Mono tone, strongest first. */
export function monoSteps(count: number) {
  if (count <= 1) return [100]
  return Array.from({ length: count }, (_, i) => Math.round(100 - (76 * i) / (count - 1)))
}

/**
 * A slice from above, clockwise. Each corner is a small circle touching both the arc and the
 * cut.
 */
export function outline(a0: number, a1: number, ri: number, ro: number, c: number): Pt[] {
  const off = GAP / 2 + c
  const out: Pt[] = []
  const bend = (x: number, y: number, rr: number, from: number, to: number, n: number) => {
    for (let k = 0; k <= n; k++) {
      const t = from + ((to - from) * k) / n
      out.push([x + rr * Math.cos(t), y + rr * Math.sin(t)])
    }
  }
  const A = rad(a0)
  const B = rad(a1)
  const Q = Math.PI / 2
  const go = Math.asin(Math.min(1, off / (ro - c)))
  const gi = Math.asin(Math.min(1, off / (ri + c)))
  const at = (t: number, rr: number): Pt => [rr * Math.cos(t), rr * Math.sin(t)]
  const arcSteps = Math.max(1, Math.ceil((a1 - a0) / 3))
  bend(...at(A + go, ro - c), c, A - Q, A + go, 6)
  bend(0, 0, ro, A + go, B - go, arcSteps)
  bend(...at(B - go, ro - c), c, B - go, B + Q, 6)
  bend(...at(B - gi, ri + c), c, B + Q, B - gi + Math.PI, 6)
  bend(0, 0, ri, B - gi, A + gi, arcSteps)
  bend(...at(A + gi, ri + c), c, A + gi - Math.PI, A - Q, 6)
  /* where two bends meet the point is there twice, which would cut a wall in two */
  return out.filter((p, k) => {
    const q = out[(k + 1) % out.length]
    return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-4
  })
}

/** The stretches of an outline that face you: the ones running right to left. */
export function facing(pts: Pt[]): Pt[][] {
  const n = pts.length
  const runs: Pt[][] = []
  const near = pts.map((p, k) => pts[(k + 1) % n][0] < p[0] - 1e-6)
  const start = near.findIndex((v, k) => v && !near[(k + n - 1) % n])
  for (let k = 0; k < n && start >= 0; k++) {
    const j = (start + k) % n
    if (!near[j]) continue
    if (!near[(j + n - 1) % n]) runs.push([pts[j]])
    runs[runs.length - 1].push(pts[(j + 1) % n])
  }
  return runs
}

export const line = (pts: Pt[]) => pts.map(([x, y]) => `${x.toFixed(2)} ${y.toFixed(2)}`).join(' L ')

export const spring = (x = 0): Spring => ({ x, v: 0, to: x })
const settled = (s: Spring) => Math.abs(s.x - s.to) < 0.001 && Math.abs(s.v) < 0.001

/** Moves a spring one frame; returns whether it is still moving. Two half steps keep a stiff
 *  spring stable at 30fps. */
export function stepSpring(s: Spring, k: number, c: number, dt: number) {
  for (let n = 0; n < 2; n++) {
    const a = -k * (s.x - s.to) - c * s.v
    s.v += a * (dt / 2)
    s.x += s.v * (dt / 2)
  }
  if (settled(s)) {
    s.x = s.to
    s.v = 0
    return false
  }
  return true
}
