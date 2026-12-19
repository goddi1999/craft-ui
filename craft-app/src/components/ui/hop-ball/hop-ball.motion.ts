import { clamp, ease } from '@/lib/film'

export const FILM = 13.4
export const STILL = 1.6

/** Where the film cuts. */
export const CUTS = { street: 2.44, second: 4.36, sentence: 6.84, tagline: 12 } as const

type Point = readonly [x: number, y: number]

/**
 * A ball that hops in a straight line. Between two landings it is in free fall, so its height is a
 * parabola: no easing at the floor, or it would lose its weight.
 */
type Hops = {
  /** When it lands once, and how long one hop takes. */
  lands: number
  every: number
  /** Where it lands at that moment, and how far one second takes it. */
  at: Point
  speed: Point
  height: number
}

/** The first two are in px of the picture, the street in radii of the ball. */
export const HOPS = {
  first: { lands: 0.48, every: 0.725, at: [115, 790], speed: [470, -275], height: 111 },
  street: { lands: 2.56, every: 0.72, at: [-9.8, -30.2], speed: [7.88, 13.8], height: 4.8 },
  second: { lands: 6.14, every: 0.72, at: [1668, 372], speed: [406, -240], height: 116 },
} as const satisfies Record<string, Hops>

/** Where the ball is above the floor, and the marks it left where it landed. */
export function hop({ lands, every, at, speed, height }: Hops, time: number) {
  const count = Math.floor((time - lands) / every)
  const phase = (time - lands) / every - count
  const place = (moment: number): Point => [at[0] + speed[0] * (moment - lands), at[1] + speed[1] * (moment - lands)]
  const marks = [count, count - 1].map((n) => {
    const since = time - lands - n * every
    const age = clamp(since / 0.85)
    return { at: place(lands + n * every), size: 0.5 + 2 * (1 - (1 - age) ** 2), alpha: 0.42 * (1 - age) }
  })
  return { at: place(time), up: 4 * height * phase * (1 - phase), marks }
}

/** How far word `index` stands out of the wall, and how black it is. `away` is its distance to the dot, 0 to 1. */
export function wordAt(time: number, index: number, away: number) {
  const since = time - CUTS.sentence
  // a different start for each word, without an order one could follow
  const start = ((index * 0.618) % 1) * 0.75 - 0.45
  const black = 1.28 + away * 0.42
  return { raised: ease(since, start, start + 0.5), black: ease(since, black, black + 0.26) }
}

/** The full stop hops into its place: three small hops, each half as high as the one before. */
export function dotAt(time: number) {
  let since = time - CUTS.sentence
  const aside = 160 * (1 - clamp(since / 1.02))
  for (const [length, height] of [[0.42, 46], [0.34, 26], [0.26, 12]]) {
    if (since < length) return { aside, up: (4 * height * since * (length - since)) / length ** 2 }
    since -= length
  }
  return { aside, up: 0 }
}

/** The ring that runs out from the last ball, 0 to 1. */
export const pulseAt = (time: number) => clamp((time - CUTS.tagline - 0.95) / 0.45)
