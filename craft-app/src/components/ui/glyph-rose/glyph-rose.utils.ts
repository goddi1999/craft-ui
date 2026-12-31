export const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

export const mix = (from: number, to: number, share: number) => from + (to - from) * share

/** 0 before `from`, 1 after `to`, and soft at both ends. */
export function smooth(from: number, to: number, value: number) {
  const share = clamp01((value - from) / (to - from))
  return share * share * (3 - 2 * share)
}

/** The same random numbers on every load, so that every moment always looks the same. */
export function createRandom(seed: number) {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let value = Math.imul(state ^ (state >>> 15), 1 | state)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}
