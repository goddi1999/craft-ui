/** Strong ease-out: fast start, long settle. */
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp01(t), 3)

/** Ease-in-out for on-screen movement. */
export const easeInOut = (t: number) => {
  const x = clamp01(t)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}

export const clamp01 = (t: number) => Math.min(1, Math.max(0, t))

/** 0 → 1 as `t` goes from `from` to `to`. */
export const progress = (t: number, from: number, to: number) => clamp01((t - from) / (to - from))

/** Small deterministic hash so each packed particle wobbles on its own phase. */
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return s - Math.floor(s)
}
