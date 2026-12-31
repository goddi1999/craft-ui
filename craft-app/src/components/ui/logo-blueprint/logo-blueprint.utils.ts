export type Anchor = {
  x: number
  y: number
  /** How far along its outline the point sits, 0 to 1. */
  at: number
}

export type Outline = { d: string; anchors: readonly Anchor[] }

/** How many numbers a command takes. The last two are the point it goes to. */
const SIZES: Record<string, number> = { M: 2, L: 2, H: 1, V: 1, C: 6, S: 4, Q: 4, T: 2, Z: 0 }

/** Every point that one shape of a path goes to, in order. */
function toPoints(shape: string) {
  const points: { x: number; y: number }[] = []
  let [x, y] = [0, 0]
  for (const [, command, rest] of shape.matchAll(/([a-z])([^a-z]*)/gi)) {
    const name = command.toUpperCase()
    const numbers = (rest.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number)
    const size = SIZES[name] ?? 0
    // more numbers than one command takes mean the same command again
    for (let i = 0; size > 0 && i + size <= numbers.length; i += size) {
      const last = i + size - 1
      const [baseX, baseY] = command === name ? [0, 0] : [x, y]
      if (name !== 'V') x = baseX + numbers[name === 'H' ? last : last - 1]
      if (name !== 'H') y = baseY + numbers[last]
      points.push({ x, y })
    }
  }
  return points
}

/** Takes a path apart into its closed shapes. Points closer than `apart` to the last are left out. */
export function toOutlines(path: string, apart: number): Outline[] {
  return path
    .split(/(?=M)/)
    .filter((shape) => shape.trim())
    .map((d) => {
      const points = toPoints(d)
      const steps = points.map((point, i) =>
        i ? Math.hypot(point.x - points[i - 1].x, point.y - points[i - 1].y) : 0,
      )
      const first = points[0]
      const last = points[points.length - 1]
      const length = steps.reduce(
        (sum, step) => sum + step,
        Math.hypot(last.x - first.x, last.y - first.y),
      )
      const anchors: Anchor[] = []
      let walked = 0
      points.forEach((point, i) => {
        walked += steps[i]
        const isFree = anchors.every(({ x, y }) => Math.hypot(point.x - x, point.y - y) >= apart)
        if (isFree) anchors.push({ ...point, at: length ? walked / length : 0 })
      })
      return { d, anchors }
    })
}
