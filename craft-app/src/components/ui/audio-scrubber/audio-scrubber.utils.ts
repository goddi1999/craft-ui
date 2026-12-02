const pad = (value: number) => String(value).padStart(2, '0')

/** `00:09.68`: minutes, seconds and hundredths. */
export function formatElapsed(seconds: number) {
  const total = Math.max(0, seconds)
  const whole = Math.floor(total)
  const hundredths = Math.floor((total - whole) * 100)
  return `${pad(Math.floor(whole / 60))}:${pad(whole % 60)}.${pad(hundredths)}`
}

/** `-00:20`: whole seconds left, rounded up so it reads -00:00 only at the very end. */
export function formatRemaining(seconds: number) {
  const left = Math.max(0, Math.ceil(seconds - 1e-6))
  return `-${pad(Math.floor(left / 60))}:${pad(left % 60)}`
}

/** Spoken position, e.g. "0:09 of 0:30". */
export function formatSpoken(time: number, duration: number) {
  const say = (s: number) => `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}`
  return `${say(time)} of ${say(duration)}`
}

/** Pulls an overdrag of `distance` px into a short, resisting stretch. */
export function rubberBand(distance: number, max: number) {
  const sign = Math.sign(distance)
  return sign * max * (1 - Math.exp(-Math.abs(distance) / (max * 3)))
}

export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
