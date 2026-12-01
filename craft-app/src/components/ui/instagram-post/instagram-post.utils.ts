const COMPACT = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })

/** 34500 → '34.5K', the way Instagram writes counts. */
export function formatCount(value: number) {
  return COMPACT.format(value)
}

/** The scalloped verified badge outline: 8 bumps around a circle, in a 24 × 24 box. */
export function badgePath() {
  const points: string[] = []
  const bumps = 8
  const steps = bumps * 2
  for (let step = 0; step <= steps * 4; step += 1) {
    const angle = (step / (steps * 4)) * Math.PI * 2
    const radius = 10.6 + Math.cos(angle * bumps) * 1.3
    points.push(`${(12 + Math.cos(angle) * radius).toFixed(2)} ${(12 + Math.sin(angle) * radius).toFixed(2)}`)
  }
  return `M${points.join('L')}Z`
}
