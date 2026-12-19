import { clamp, dice, ease, track } from '@/lib/film'

export const FILM = 13.4
export const STILL = 3.2

export const TAGLINE = 12.24
/** The picture is this high where the word stands. All lengths here are measured in it. */
export const HIGH = 10

type Vector = readonly [x: number, y: number, z: number]

/** One thrown letter: it flies straight at the wall, and from the hit on it only falls and spins. */
export type Throw = {
  letter: string
  from: Vector
  hit: Vector
  hits: number
  /** How long it takes to reach the wall. */
  flight: number
  /** Speed right after the hit. */
  off: Vector
  /** Turns round each axis, in radians a second, after the hit. */
  spin: Vector
  /** How it is turned when it is thrown. */
  tilt: Vector
  pull: number
}

const PULL = 17

/** Where the single letters hit, and how they leave. Read off the film. */
const SINGLE: Omit<Throw, 'letter' | 'from' | 'tilt' | 'pull'>[] = [
  { hits: 0.5, flight: 0.34, hit: [0.9, 0.1, 0.5], off: [-9.5, 11, 6], spin: [0.5, -0.5, 1.3] },
  { hits: 1.48, flight: 0.34, hit: [-1.9, 0.2, 0.5], off: [13, 11, 4.5], spin: [1.4, 0.6, -9] },
  { hits: 2.72, flight: 0.3, hit: [-2.9, -0.1, 0.5], off: [-5.5, 4.5, 6], spin: [1.2, -6, 1.4] },
  { hits: 3.08, flight: 0.32, hit: [-0.7, -0.1, 0.5], off: [-8.5, 7.5, 4.5], spin: [0.6, 0.4, 3.4] },
  { hits: 3.6, flight: 0.34, hit: [0.6, -0.2, 0.5], off: [-3.2, 7, 8], spin: [5.2, 1.6, -0.8] },
]

/** Everything that is thrown at the word: first one by one, then a whole armful. */
export function throwsOf(letters: string, burst: string): Throw[] {
  const single = [...letters].slice(0, SINGLE.length).map((letter, i): Throw => ({
    ...SINGLE[i],
    letter,
    from: [SINGLE[i].hit[0] * 0.75, -3.4, 12],
    tilt: [0, 0, 0],
    pull: PULL,
  }))
  const roll = dice(97)
  const spread = (reach: number) => (roll() - 0.5) * 2 * reach
  const many = [...burst.replace(/\s/g, '')].map((letter, i): Throw => {
    const late = (i / burst.length) ** 1.15
    const side = spread(1)
    // the last four come after the rest and fly higher
    const lone = i >= burst.length - 4
    return {
      letter,
      from: [side * 2.4 + 0.4, -5.4 + spread(1), 10 + roll() * 4],
      hit: [side * 3 + spread(1), -0.6 + spread(1.5), 0.5 + roll() * 1.2],
      hits: 4.98 + late * 0.6 + (lone ? 0.25 : 0),
      flight: 0.36 + roll() * 0.2,
      off: [side * (lone ? 4 : 11) + spread(lone ? 2 : 6), lone ? 11 + roll() * 3 : 2 + roll() * 9, lone ? spread(1) : 0.5 + roll() * 2.6],
      spin: [spread(5), spread(5), spread(4)],
      tilt: [spread(0.5), spread(0.6), spread(0.5)],
      pull: PULL * (0.9 + roll() * 0.4),
    }
  })
  return [...single, ...many]
}

/** Where a letter is and how it is turned, or null when it is not on its way. */
export function letterAt({ from, hit, hits, flight, off, spin, tilt, pull }: Throw, time: number) {
  const since = time - hits
  if (since < -flight || since > 2.1) return null
  if (since < 0) {
    const way = 1 + since / flight
    return {
      at: from.map((start, i) => start + (hit[i] - start) * way) as [number, number, number],
      turned: tilt as readonly number[],
    }
  }
  return {
    at: [hit[0] + off[0] * since, hit[1] + off[1] * since - (pull * since * since) / 2, hit[2] + off[2] * since] as [number, number, number],
    turned: tilt.map((start, i) => start + spin[i] * since),
  }
}

/** How far below the word the sentence stands. */
export const BELOW = 1.8 * HIGH

/** How far the picture has moved down to the sentence, 0 to 1. */
export const pan = track([7.15, 0], [7.4, 0.05], [7.6, 0.2], [7.8, 0.5], [8, 0.86], [8.2, 0.97], [8.45, 1])

const LANDS = 8.36
/** A letter of the accent on its way into the line: height above it, size, and turn. */
export function accentAt(time: number, index: number) {
  const left = 1 - clamp((time - LANDS + 0.75 - index * 0.06) / 0.75)
  // what is left of the turn dies out after it has landed
  const rest = 1 - ease(time, LANDS + index * 0.05, LANDS + 0.45 + index * 0.1)
  return {
    visible: time > 7.5,
    // catches the light once as it settles
    glint: 0.75 * ease(time, 8.05, 8.2) * (1 - ease(time, 8.25, 8.5)),
    near: 9 * left ** 1.5,
    up: 2.6 * left ** 2,
    turn: [2.2 * left * (index % 2 ? 1 : -1), 1.1 * left, (index % 2 ? 1.5 : -0.9) * (0.45 * rest + 1.6 * left)] as const,
  }
}
