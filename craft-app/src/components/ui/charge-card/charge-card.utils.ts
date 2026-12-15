export const clampLevel = (level: number) => Math.min(100, Math.max(0, level))

/** The line under the status: the level, and the time left when it is known. */
export const toSummary = (level: number, minutesLeft: number | undefined) =>
  minutesLeft === undefined ? `${level}%` : `${level}% • ${minutesLeft} min left`
