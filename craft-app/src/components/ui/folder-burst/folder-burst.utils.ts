/** A gradient that repeats twice, so sliding it by half its height loops without a seam. */
export function flowGradient(colors: readonly string[]) {
  const stops = [...colors, ...colors.slice(1)]
  return `linear-gradient(to top, ${stops.join(', ')})`
}

export const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms))
