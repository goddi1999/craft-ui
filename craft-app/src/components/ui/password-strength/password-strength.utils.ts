type Spring = { type: 'spring'; stiffness: number; damping: number; mass: number }

/** Critically damped under reduced motion (no overshoot), the same thing the source engine does. */
export function springFor(spring: Spring, reduced: boolean): Spring {
  return reduced ? { ...spring, damping: 2 * Math.sqrt(spring.stiffness) } : spring
}

export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value))
