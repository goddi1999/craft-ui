import type { Cursor, Point } from './swarm-build.types'
import { clamp, turnTo } from './swarm-build.utils'

const NEIGHBOUR = 90
/** The cursors keep this far from the pointer, in px. */
const PERSONAL_SPACE = 48
/** The arrow points up and to the left, so it needs this turn to look where it flies. */
const ARROW_TURN = 128

/**
 * Moves the cursors like a flock of birds: each one circles the target at its own distance, takes on
 * some of the speed of its neighbours, and gives way to the pointer.
 */
export function flock(
  cursors: readonly Cursor[],
  {
    dt,
    time,
    target,
    pointer,
    scale,
  }: {
    dt: number
    time: number
    target: Point
    pointer: Point | null
    scale: number
  },
) {
  const radius = 135 * scale * (1 + 0.18 * Math.sin(time * 0.55))
  const swirl = Math.tanh(Math.cos(time * 0.11) * 3)

  const wishes = cursors.map((cursor) => {
    const dx = cursor.x - target.x
    const dy = cursor.y - target.y
    const distance = Math.hypot(dx, dy) || 0.01
    const nx = dx / distance
    const ny = dy / distance
    const own =
      radius * (1 + 0.3 * Math.sin(3 * Math.atan2(dy, dx) + time * 0.7)) +
      (cursor.orbit - 120) * 0.55 * scale
    const around = 300 * (0.7 + cursor.spin * 0.2) * swirl
    const inward = clamp((own - distance) * 4, -2600, 1400)
    const far = clamp((distance - own) / 600, 0, 1) * cursor.curl * 400
    return {
      x: -ny * (around + far) + nx * inward,
      y: nx * (around + far) + ny * inward,
      reach: Math.max(0, distance - 180 * scale),
    }
  })

  cursors.forEach((cursor, index) => {
    const wish = wishes[index]
    let weight = 0
    let sumX = 0
    let sumY = 0
    for (const other of cursors) {
      const near = 1 - Math.hypot(other.x - cursor.x, other.y - cursor.y) / NEIGHBOUR
      if (other === cursor || near <= 0) continue
      sumX += other.vx * near
      sumY += other.vy * near
      weight += near
    }
    let x = weight > 0 ? wish.x * 0.7 + (sumX / weight) * 0.3 : wish.x
    let y = weight > 0 ? wish.y * 0.7 + (sumY / weight) * 0.3 : wish.y

    const topSpeed = cursor.topSpeed * (1.3 + Math.min(3.2, wish.reach / 90))
    const slow = Math.min(1, topSpeed / (Math.hypot(x, y) || 1))
    x = (x * slow - cursor.vx) * 6
    y = (y * slow - cursor.vy) * 6
    const force = cursor.force * (1.4 + Math.min(5, wish.reach / 50))
    const weak = Math.min(1, force / (Math.hypot(x, y) || 1))
    cursor.vx += x * weak * dt
    cursor.vy += y * weak * dt
    cursor.x += cursor.vx * dt
    cursor.y += cursor.vy * dt

    if (pointer) giveWay(cursor, pointer)
    if (Math.hypot(cursor.vx, cursor.vy) < 30) return
    const heading = (Math.atan2(cursor.vy, cursor.vx) * 180) / Math.PI + ARROW_TURN
    cursor.angle += turnTo(cursor.angle, heading) * Math.min(1, dt * 8)
  })
}

function giveWay(cursor: Cursor, pointer: Point) {
  const dx = cursor.x - pointer.x
  const dy = cursor.y - pointer.y
  const distance = Math.hypot(dx, dy) || 0.01
  if (distance >= PERSONAL_SPACE) return
  const nx = dx / distance
  const ny = dy / distance
  cursor.x = pointer.x + nx * PERSONAL_SPACE
  cursor.y = pointer.y + ny * PERSONAL_SPACE
  cursor.vx += nx * 260
  cursor.vy += ny * 260
}
