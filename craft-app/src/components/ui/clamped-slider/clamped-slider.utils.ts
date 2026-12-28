export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

const decimalsOf = (step: number) => String(step).split('.')[1]?.length ?? 0

type Range = { min: number; max: number; step: number }

/** The nearest step in the range. */
export function toStep(value: number, { min, max, step }: Range) {
  const stepped = min + Math.round((value - min) / step) * step
  return Number(clamp(stepped, min, max).toFixed(decimalsOf(step)))
}

/** The value a key leads to, or null when the key is not for a slider. */
export function toKeyValue(key: string, value: number, range: Range) {
  const { min, max, step } = range
  const page = Math.max(step, (max - min) / 5)
  const targets: Record<string, number> = {
    ArrowRight: value + step,
    ArrowUp: value + step,
    ArrowLeft: value - step,
    ArrowDown: value - step,
    PageUp: value + page,
    PageDown: value - page,
    Home: min,
    End: max,
  }
  return key in targets ? toStep(targets[key], range) : null
}
