/** "62%", or "4.8%" under 10 so small shares still read. */
export function formatShare(share: number) {
  const percent = share * 100
  return `${percent < 10 ? Math.round(percent * 10) / 10 : Math.round(percent)}%`
}

/**
 * The filled band between two columns, in a 100 × 100 box stretched to fit: it leaves at
 * the first column's top and eases down to the next column's top, closed along the baseline.
 */
export function connectorPath(fromShare: number, toShare: number) {
  const from = (1 - fromShare) * 100
  const to = (1 - toShare) * 100
  return `M0,${from}C50,${from} 50,${to} 100,${to}L100,100L0,100Z`
}
