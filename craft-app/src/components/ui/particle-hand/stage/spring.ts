/** Values that chase their targets like springs, so a change midway stays smooth. */
export function createSprings(start: readonly number[], stiffness: (index: number) => number) {
  const values = [...start]
  const speeds = start.map(() => 0)
  let targets = [...start]

  return {
    values,
    setTargets(next: readonly number[], jump: boolean) {
      targets = [...next]
      if (!jump) return
      next.forEach((value, i) => {
        values[i] = value
        speeds[i] = 0
      })
    },
    /** Returns the mean speed, or 0 once everything rests. */
    update(delta: number) {
      const steps = Math.ceil(delta / (1 / 120))
      const dt = delta / steps
      for (let s = 0; s < steps; s++)
        values.forEach((value, i) => {
          const k = stiffness(i)
          speeds[i] += (k * (targets[i] - value) - 2 * Math.sqrt(k) * 0.9 * speeds[i]) * dt
          values[i] += speeds[i] * dt
        })
      const resting = values.every(
        (value, i) => Math.abs(value - targets[i]) < 0.01 && Math.abs(speeds[i]) < 0.01,
      )
      return resting ? 0 : speeds.reduce((sum, speed) => sum + Math.abs(speed), 0) / speeds.length
    },
  }
}
