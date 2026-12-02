type Point = readonly [number, number]

/** An SVG path through `points` with every inner corner rounded by up to `radius`. */
export function roundedElbowPath(points: readonly Point[], radius: number) {
  if (points.length < 2) return ''
  const [first] = points
  let d = `M${first[0]} ${first[1]}`
  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i - 1]
    const [cx, cy] = points[i]
    const [nx, ny] = points[i + 1]
    const inLength = Math.hypot(cx - px, cy - py)
    const outLength = Math.hypot(nx - cx, ny - cy)
    const r = Math.min(radius, inLength / 2, outLength / 2)
    const ax = cx - ((cx - px) / inLength) * r
    const ay = cy - ((cy - py) / inLength) * r
    const bx = cx + ((nx - cx) / outLength) * r
    const by = cy + ((ny - cy) / outLength) * r
    d += ` L${ax} ${ay} Q${cx} ${cy} ${bx} ${by}`
  }
  const last = points[points.length - 1]
  return `${d} L${last[0]} ${last[1]}`
}
