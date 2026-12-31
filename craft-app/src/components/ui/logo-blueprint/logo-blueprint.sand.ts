import { SAND_GLYPHS, SANDS, type VoiceSandGrain } from '@/components/ui/voice-sand'
import { mixUntilReadable } from '@/lib/colors'
import { clamp, dice } from '@/lib/film'

import { HALF_STAGE, type Pass, SAND } from './logo-blueprint.constants'
import type { LogoRoles } from './logo-blueprint.themes'
import type { BlueprintSandColor } from './logo-blueprint.types'

type Size = { width: number; height: number }

/** Shapes that are filled together, and their size on the stage while that happens. */
type Mould = { paths: readonly string[]; pass: Pass; scale: number }

export type Grain = {
  /** Its place in the logo, in units of the logo. */
  x: number
  y: number
  /** 0 at the foot of its shape, 1 at the top. */
  high: number
  /** Frame at which the wind takes it from the pile, and the frame at which it lies in place. */
  from: number
  to: number
  /** Where it leaves the pile, on the stage. */
  startX: number
  startY: number
  /** How far above its place it comes in, in units of the stage. */
  lift: number
  /** Its own number, 0 to 1, for its look. */
  roll: number
  /** Until the light has passed, this grain can be seen. */
  pass: Pass
}

const mix = (from: number, to: number, share: number) => from + (to - from) * share

/** The grains that fit into a shape, on a grid, from its foot to its top. */
function toCells(
  path: string,
  { width, height }: Size,
  context: CanvasRenderingContext2D,
  cell: { x: number; y: number },
) {
  const shape = new Path2D(path)
  const cells: { x: number; y: number }[] = []
  for (let y = cell.y / 2; y < height; y += cell.y)
    for (let x = cell.x / 2; x < width; x += cell.x)
      if (context.isPointInPath(shape, x, y)) cells.push({ x, y })
  return cells
}

/** Frames at which the wind starts to take sand. */
export const windsOf = (passes: readonly Pass[]) =>
  passes.flatMap(({ pour }) => (pour ? [pour.from] : []))

/**
 * The pile, like the one that listens in `VoiceSand`: steep near the top, with a long thin foot. It
 * is only as large as the sand that is still in it.
 */
export function pileAt(x: number, frame: number, left: number, winds: readonly number[]) {
  const seconds = frame / 30
  const grown = 1 - (1 - clamp(frame / SAND.pileIn)) ** 3
  // the wind presses it flat for a moment before it takes the first grains
  const pressed = winds.reduce(
    (most, at) => Math.max(most, Math.sin(clamp((frame - at + SAND.press) / SAND.press) * Math.PI)),
    0,
  )
  const flat = 1 - 0.2 * pressed
  const size = Math.sqrt(left)
  const lean = Math.sin(seconds * 0.9) * 0.02 + Math.sin(seconds * 2.3) * 0.008
  const away = Math.abs(x / HALF_STAGE.width - 0.5 - lean) * 2
  const tent = Math.exp(-((away / ((0.1 + 0.16 * size) / flat)) ** 1.25))
  const foot = 0.12 * Math.max(0, 1 - away / (0.2 + 0.6 * size))
  const crumble =
    0.92 + 0.08 * Math.sin(x * 0.09 + seconds * 3) * Math.sin(x * 0.043 - seconds * 1.7)
  return SAND.pileHeight * size * grown * flat * (tent * crumble + foot)
}

/** Every grain of the film, sorted by the moment it leaves the pile. */
export function createSand(logo: Size, moulds: readonly Mould[], grain: VoiceSandGrain): Grain[] {
  const context = document.createElement('canvas').getContext('2d')
  if (!context) return []
  const next = dice(7)
  const winds = windsOf(moulds.map(({ pass }) => pass))
  const grains = moulds.flatMap(({ paths, pass, scale }) => {
    const { pour } = pass
    if (!pour) return []
    const size = { x: SAND.cell[grain].x / scale, y: SAND.cell[grain].y / scale }
    // one shape after the other, each begun while the last is still filling
    const each = 1 / (1 + (paths.length - 1) * SAND.overlap)
    return paths.flatMap((path, order) => {
      const cells = toCells(path, logo, context, size)
      const [top, bottom] = [
        Math.min(...cells.map(({ y }) => y)),
        Math.max(...cells.map(({ y }) => y)),
      ]
      return cells.map(({ x, y }): Grain => {
        const high = bottom > top ? (bottom - y) / (bottom - top) : 0
        // sand fills from the foot up, though never row by row
        const turn = clamp(high * 0.84 + next() * 0.16)
        const from = mix(pour.from, pour.to, (order * SAND.overlap + turn) * each)
        return {
          x,
          y,
          high,
          from,
          to: from + SAND.flight * (0.85 + next() * 0.3),
          startX: HALF_STAGE.width / 2 + (next() + next() - 1) * SAND.mouth,
          startY: 0,
          lift: 24 + next() * 46,
          roll: next(),
          pass,
        }
      })
    })
  })
  grains.sort((a, b) => a.from - b.from)
  return grains.map((item, i) => ({
    ...item,
    startY: HALF_STAGE.height - pileAt(item.startX, item.from, 1 - i / grains.length, winds),
  }))
}

/** Share of the sand that is still in the pile. */
export function leftAt(grains: readonly Grain[], frame: number) {
  let [low, high] = [0, grains.length]
  while (low < high) {
    const middle = (low + high) >> 1
    if (grains[middle].from <= frame) low = middle + 1
    else high = middle
  }
  return grains.length ? 1 - low / grains.length : 0
}

/** Up with the wind, across, then down into its place. It falls into it: nothing slows it there. */
export function flightAt(grain: Grain, homeX: number, homeY: number, frame: number) {
  const u = clamp((frame - grain.from) / (grain.to - grain.from))
  const v = 1 - u
  const crest = homeY - grain.lift
  const [a, b, c, d] = [v ** 3, 3 * v * v * u, 3 * v * u * u, u ** 3]
  const flutter = Math.sin(u * 9 + grain.roll * 20) * 5 * u * v * 4
  return {
    x: a * grain.startX + b * mix(grain.startX, homeX, 0.15) + (c + d) * homeX + flutter,
    y: a * grain.startY + (b + c) * crest + d * homeY,
  }
}

/** The same number from 0 to 1 for the same three, so that resting sand does not flicker. */
const noise = (x: number, y: number, seed: number) => {
  const wave = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453
  return wave - Math.floor(wave)
}

type Channels = readonly number[]
export type SandInk = { top: Channels; foot: Channels }

const toHex = (channels: Channels) =>
  `#${channels.map((value) => value.toString(16).padStart(2, '0')).join('')}`
const toChannels = (hex: string): Channels =>
  [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16))

/** The sand for a theme: its own, or one of `VoiceSand` moved towards the logo until it reads. */
export function sandInkOf(color: BlueprintSandColor, roles: LogoRoles): SandInk {
  if (color === 'theme')
    return { top: toChannels(roles.sand.top), foot: toChannels(roles.sand.foot) }
  const readable = (channels: Channels) =>
    toChannels(mixUntilReadable(toHex(channels), roles.shape, roles.ground, 3))
  return { top: readable(SANDS[color].top), foot: readable(SANDS[color].foot) }
}

/** Paints grains in the look of `VoiceSand`: characters, round dots or square tiles. */
export function createBrush(
  context: CanvasRenderingContext2D,
  grain: VoiceSandGrain,
  { top, foot }: SandInk,
  frame: number,
) {
  const cell = SAND.cell[grain]
  context.font = `600 ${cell.y * 1.02}px ui-monospace, SFMono-Regular, Menlo, monospace`
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  /** `weight` is how deep in the sand it lies: the middle takes the heavy characters. */
  return (x: number, y: number, look: { high: number; roll: number; weight: number }) => {
    const { high, roll, weight } = look
    // most grains rest, a few glint with each beat
    const beat = Math.floor(frame / SAND.beat + roll * 9)
    const glint = noise(roll * 97, high * 31, Math.floor(beat / 9))
    const tint = [0, 1, 2].map((part) => Math.round(mix(foot[part], top[part], high)))
    const ink = (alpha: number) => `rgb(${tint.join(' ')} / ${alpha.toFixed(2)})`
    if (grain === 'glyph') {
      context.fillStyle = ink(0.62 + glint * 0.38)
      const heavy = clamp(weight * 0.7 + glint * 0.35)
      context.fillText(SAND_GLYPHS[Math.floor(heavy * (SAND_GLYPHS.length - 1))], x, y)
      return
    }
    context.fillStyle = ink(glint > 0.3 ? 0.6 + glint * 0.4 : 0.38)
    if (grain === 'tile') {
      const side = cell.x * 0.72
      context.fillRect(x - side / 2, y - side / 2, side, side)
      return
    }
    context.beginPath()
    context.arc(x, y, cell.x * (glint > 0.4 ? 0.4 : 0.24), 0, Math.PI * 2)
    context.fill()
  }
}
