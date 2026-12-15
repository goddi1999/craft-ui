import { OVERSHOOT, REACH, SAMPLES, SWELL } from './firefly-loader.constants'

/** The firefly's position in gaps, for `progress` 0 to 1 through a pass. */
const flyAt = (progress: number, count: number) => {
  const eased = (1 - Math.cos(Math.PI * progress)) / 2
  return -OVERSHOOT + eased * (count - 1 + OVERSHOOT * 2)
}

/** Scale keyframes of one dot over a pass: it swells as the firefly goes by. */
export const swellOf = (index: number, count: number) =>
  Array.from({ length: SAMPLES + 1 }, (_, sample) => {
    const distance = flyAt(sample / SAMPLES, count) - index
    const scale = 1 + SWELL * Math.exp(-((distance / REACH) ** 2))
    return `scale(${scale.toFixed(3)})`
  })
