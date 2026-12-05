import { CX, CY } from './radar-chart-card.constants'

export const round = (value: number) => Math.round(value * 100) / 100

/** Angle of axis `index`, clockwise from 12 o'clock, in radians. */
export const axisAngle = (index: number, count: number) => (index / count) * Math.PI * 2

/** The point at `radius` along axis `index`. */
export function polar(index: number, count: number, radius: number) {
  const angle = axisAngle(index, count)
  return { x: round(CX + Math.sin(angle) * radius), y: round(CY - Math.cos(angle) * radius) }
}

/** SVG `points` for a ring of `count` vertices at the given radii. */
export const ringPoints = (radii: number[]) =>
  radii
    .map((radius, index) => {
      const { x, y } = polar(index, radii.length, radius)
      return `${x},${y}`
    })
    .join(' ')

/** A pie slice centred on axis `index`, used as its pointer target. */
export function wedgePath(index: number, count: number, radius: number) {
  const half = Math.PI / count
  const angle = axisAngle(index, count)
  const from = { x: CX + Math.sin(angle - half) * radius, y: CY - Math.cos(angle - half) * radius }
  const to = { x: CX + Math.sin(angle + half) * radius, y: CY - Math.cos(angle + half) * radius }
  return `M${CX} ${CY}L${round(from.x)} ${round(from.y)}A${radius} ${radius} 0 0 1 ${round(to.x)} ${round(to.y)}Z`
}

/** Text anchor so labels on the left grow leftwards and those on the right grow rightwards. */
export function labelAnchor(index: number, count: number) {
  const dx = Math.sin(axisAngle(index, count))
  if (Math.abs(dx) < 0.2) return 'middle'
  return dx > 0 ? 'start' : 'end'
}

export const average = (values: number[]) =>
  values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length

/** Next axis for an arrow / Home / End key, or null for any other key. */
export function nextAxis(key: string, active: number | null, count: number) {
  const moves: Record<string, number> = {
    ArrowRight: (active ?? -1) + 1,
    ArrowDown: (active ?? -1) + 1,
    ArrowLeft: (active ?? count) - 1,
    ArrowUp: (active ?? count) - 1,
    Home: 0,
    End: count - 1,
  }
  return key in moves ? (moves[key] + count) % count : null
}
