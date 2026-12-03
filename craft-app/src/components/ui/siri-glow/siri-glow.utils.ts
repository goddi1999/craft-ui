/** A mask showing only a strip `width` cqmin wide along every edge, fading inward. */
export function bandMask(width: number) {
  const w = `${width.toFixed(2)}cqmin`
  return [
    `linear-gradient(to right, #000, transparent ${w}, transparent calc(100% - ${w}), #000)`,
    `linear-gradient(to bottom, #000, transparent ${w}, transparent calc(100% - ${w}), #000)`,
  ].join(', ')
}

/** Colours spread evenly round a circle, closing back on the first. */
export function conicFrom(colors: readonly string[]) {
  const stops = [...colors, colors[0]].map(
    (color, index, all) => `${color} ${((index / (all.length - 1)) * 360).toFixed(1)}deg`,
  )
  return `conic-gradient(from 0deg, ${stops.join(', ')})`
}

const WASH_SPOTS = [
  '55% 40% at 88% 38%',
  '45% 35% at 28% 52%',
  '70% 35% at 50% 96%',
  '50% 30% at 82% 6%',
  '40% 30% at 12% 14%',
  '45% 30% at 70% 70%',
]

/** Soft colour blobs for the opening wash, one per colour. */
export function washFrom(colors: readonly string[]) {
  return colors
    .map(
      (color, index) =>
        `radial-gradient(${WASH_SPOTS[index % WASH_SPOTS.length]}, color-mix(in srgb, ${color} 55%, transparent), transparent 75%)`,
    )
    .join(', ')
}
