/** 950 → '950', 3549 → '3.5K', 7_480_000 → '7.5M'. One decimal, dropped when it is .0. */
export function formatCompact(value: number) {
  const units = [
    { at: 1e9, suffix: 'B' },
    { at: 1e6, suffix: 'M' },
    { at: 1e3, suffix: 'K' },
  ]
  for (const { at, suffix } of units) {
    if (Math.abs(value) >= at) {
      const short = Math.round((value / at) * 10) / 10
      return `${short.toFixed(short < 100 ? 1 : 0).replace(/\.0$/, '')}${suffix}`
    }
  }
  return String(value)
}
