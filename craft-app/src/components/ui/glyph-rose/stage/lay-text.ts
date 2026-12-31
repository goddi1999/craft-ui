import { DRIFT, FLIGHT, GROW } from '../glyph-rose.constants'
import { createRandom, mix } from '../glyph-rose.utils'
import { COLUMNS, ROWS, SHEETS, type Sheet } from './sheets'

/** Height of a letter, in the units of the flower, which is about three wide. */
export const LETTER = 0.06
const ADVANCE = LETTER * 0.6
const LEADING = LETTER * 0.84
/** Steps in which a line of text is walked. */
const STEPS = 96
const LOOSE = 360

type Point = [number, number, number]

export type Letters = {
  count: number
  /** Without the loose ones, which are copies. */
  total: number
  /** Sheet, s, v, place of the letter in the alphabet. */
  place: Float32Array
  /** Start of the flight, two random numbers, and the kind: 0 green, 1 petal, 2 loose. */
  life: Float32Array
  /** How wide the sheet is here when the rose is open, along the text. */
  rest: Float32Array
  /** When each letter has landed, in order. */
  landings: Float32Array
}

/** When a letter starts its way. `random` spreads it, 0 to 1. */
export function startOf(sheet: Sheet, s: number, v: number, random: number) {
  const { from, to } = GROW[sheet.part]
  const share = {
    stem: s * 0.86 + random * 0.14,
    leaves: sheet.order * 0.2 + s * 0.55 + random * 0.25,
    sepals: s * 0.6 + random * 0.4,
    // the heart first. Outer petals hold more letters, so their order is squared
    petals: (sheet.order ** 2 * 0.6 + random * 0.34 + (1 - v) * 0.06) ** 0.9,
  }[sheet.part]
  return mix(from, to, share)
}

export const flightOf = (sheet: Sheet) => (sheet.part === 'petals' ? FLIGHT.petals : FLIGHT.green)

function readPoint(points: Float32Array, sheet: number, s: number, v: number): Point {
  const x = Math.min(1, Math.max(0, s)) * (COLUMNS - 1)
  const y = Math.min(1, Math.max(0, v)) * (ROWS - 1)
  const column = Math.min(COLUMNS - 2, Math.floor(x))
  const row = Math.min(ROWS - 2, Math.floor(y))
  const at = ((sheet * ROWS + row) * COLUMNS + column) * 4
  const below = at + COLUMNS * 4
  return [0, 1, 2].map((axis) =>
    mix(
      mix(points[at + axis], points[at + 4 + axis], x - column),
      mix(points[below + axis], points[below + 4 + axis], x - column),
      y - row,
    ),
  ) as Point
}

const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])

/** The longest way across the rows, from the first to the last. */
function heightOf(points: Float32Array, sheet: number) {
  const lengths = [0.25, 0.5, 0.75].map((s) => {
    let length = 0
    for (let row = 1; row < ROWS; row++) {
      const v = row / (ROWS - 1)
      length += distance(
        readPoint(points, sheet, s, v),
        readPoint(points, sheet, s, v - 1 / (ROWS - 1)),
      )
    }
    return length
  })
  return Math.max(...lengths)
}

/** Where rows run together, only every second, fourth or eighth one goes on. */
function everyNth(gap: number) {
  if (gap >= 0.7) return 1
  if (gap >= 0.35) return 2
  return gap >= 0.17 ? 4 : 8
}

/** Sets the text on the open flower, line by line, at an even size and distance. */
export function layText(points: Float32Array, text: string, alphabet: string): Letters {
  const random = createRandom(7)
  const places: number[] = []
  const lives: number[] = []
  const rests: number[] = []
  const landings: number[] = []
  let read = 0

  SHEETS.forEach((sheet, index) => {
    const kind = sheet.part === 'petals' ? 1 : 0
    const rows = Math.max(1, Math.floor(heightOf(points, index) / LEADING))
    for (let row = 0; row < rows; row++) {
      const v = (row + 0.5) / rows
      let walked = 0
      let before = readPoint(points, index, 0, v)
      for (let step = 1; step <= STEPS; step++) {
        const s = step / STEPS
        const point = readPoint(points, index, s, v)
        const length = distance(before, point)
        before = point
        walked += length
        if (walked < ADVANCE) continue
        walked %= ADVANCE
        const gap = distance(point, readPoint(points, index, s, v + 1 / rows)) / LEADING
        if (row < rows - 1 && row % everyNth(gap) !== 0) continue

        const start = startOf(sheet, s, v, random())
        places.push(index, s, v, Math.max(0, alphabet.indexOf(text[read++ % text.length])))
        lives.push(start, random(), random(), kind)
        rests.push(length * STEPS)
        landings.push(start + flightOf(sheet))
      }
    }
  })

  const total = rests.length
  const firstPetal = lives.findIndex((value, at) => at % 4 === 3 && value === 1) >> 2
  for (let i = 0; i < LOOSE; i++) {
    const from = firstPetal + Math.floor(random() * (total - firstPetal))
    places.push(...places.slice(from * 4, from * 4 + 4))
    lives.push(DRIFT.from + random() * DRIFT.life, random(), random(), 2)
    rests.push(rests[from])
  }

  return {
    count: rests.length,
    total,
    place: new Float32Array(places),
    life: new Float32Array(lives),
    rest: new Float32Array(rests),
    landings: new Float32Array(landings).sort(),
  }
}
