export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

/** Size of a panel whose centre is at `x` (0…1 across the strip): a half sine, peaking at `focus`. */
export function scaleAt(x: number, focus: number, minScale: number) {
  const t = x <= focus ? (x / focus) * 0.5 : 0.5 + ((x - focus) / (1 - focus)) * 0.5
  return minScale + (1 - minScale) * Math.sin(Math.PI * clamp(t, 0, 1))
}

/** Beyond the ends the strip still moves, but less and less. */
export function resist(value: number, min: number, max: number, resistance: number) {
  if (value < min) return min - (min - value) * resistance
  if (value > max) return max + (value - max) * resistance
  return value
}

export type Placement = { x: number; scale: number; visible: boolean }

/**
 * Lays the strip out for a scroll position `p` (fractional item at the focus). Sizes come
 * from each item's slot position, then panels are packed edge to edge and the row shifted
 * so the focus falls `p` of the way along it.
 */
export function placeAll(
  count: number,
  p: number,
  width: number,
  options: { panel: number; gap: number; focus: number; minScale: number; slot: number },
): Placement[] {
  const { panel, gap, focus, minScale, slot } = options
  const focusX = focus * width
  const scales = Array.from({ length: count }, (_, i) =>
    scaleAt((focusX + (i - p) * slot) / width, focus, minScale),
  )
  const xs: number[] = []
  let cursor = 0
  scales.forEach((scale) => {
    xs.push(cursor)
    cursor += scale * panel + gap
  })
  const centre = (i: number) => xs[i] + (scales[i] * panel) / 2
  const k = count > 1 ? clamp(Math.floor(p), 0, count - 2) : 0
  const t = p - k
  const along = count > 1 ? centre(k) + t * (centre(k + 1) - centre(k)) : centre(0) + t * slot
  const shift = focusX - along
  return scales.map((scale, i) => {
    const x = xs[i] + shift
    return { x, scale, visible: x < width && x + scale * panel > 0 }
  })
}
