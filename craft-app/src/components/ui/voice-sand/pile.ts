import { CELL, FLIGHT_MS, GLYPHS, MOST_FLYING, SANDS } from './voice-sand.constants'
import type { TextHead, VoiceSandColor, VoiceSandGrain } from './voice-sand.types'

type Flying = { from: TextHead; to: TextHead; bend: number; born: number; size: number }

/** The same number from 0 to 1 for the same cell, so the sand does not flicker. */
function noise(x: number, y: number, seed: number) {
  const wave = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453
  return wave - Math.floor(wave)
}

const mix = (from: number, to: number, share: number) => from + (to - from) * share
const smooth = (share: number) => share * share * (3 - 2 * share)

export type PileFrame = {
  width: number
  height: number
  now: number
  /** 0 to 1: how loud it is, already smoothed. */
  level: number
  /** 1 while it listens, 0 once the pile is gone. */
  presence: number
  grain: VoiceSandGrain
  color: VoiceSandColor
  /** Set while letters arrive. */
  head: TextHead | null
  still: boolean
}

/** Draws the pile of sand and the grains on their way to the text. */
export function createPile(context: CanvasRenderingContext2D) {
  const flying: Flying[] = []

  /** Height of the pile at `x`, in px: steep near the top, with a long thin foot. Lower in a narrow panel. */
  const heightAt = (x: number, frame: PileFrame) => {
    const { width, height, now, level, presence, still } = frame
    const time = still ? 0 : now / 1000
    const lean = Math.sin(time * 0.9) * 0.05 + Math.sin(time * 2.3) * 0.02
    const away = Math.abs(x / width - 0.5 - lean * (0.4 + level)) * 2
    const tent = Math.exp(-Math.pow(away / 0.3, 1.25))
    const foot = 0.1 * Math.max(0, 1 - away / 0.86)
    const crumble = 0.86 + 0.14 * Math.sin(x * 0.09 + time * 3) * Math.sin(x * 0.043 - time * 1.7)
    return (
      (tent * (0.2 + 0.46 * level) * crumble * smooth(presence) + foot) *
      Math.min(height, width / 2)
    )
  }

  const drawPile = (frame: PileFrame) => {
    const { width, height, now, presence, grain, color, still } = frame
    const cell = CELL[grain]
    const { top, foot } = SANDS[color]
    const beat = still ? 0 : Math.floor(now / 110)
    const rows = Math.floor((height * 0.72) / cell.y)
    const columns = Math.floor(width / cell.x)
    const left = (width - columns * cell.x) / 2

    context.font = `600 ${cell.y * 0.98}px ui-monospace, SFMono-Regular, Menlo, monospace`
    context.textAlign = 'center'
    context.textBaseline = 'middle'

    for (let column = 0; column < columns; column++) {
      const x = left + (column + 0.5) * cell.x
      const high = heightAt(x, frame)
      for (let row = 0; row < rows; row++) {
        const y = height - (row + 0.55) * cell.y
        const depth = (high - (row + 0.3) * cell.y) / cell.y
        if (depth <= 0) break
        // most cells rest, a few change with each beat
        const seed = beat - Math.floor(noise(column, row, 3) * 9)
        const roll = noise(column, row, Math.floor(seed / 9))
        const edge = Math.min(1, depth / 2.2)
        const middle = 1 - Math.abs(x / width - 0.5) * 2
        const alpha = Math.min(1, 0.16 + edge * 0.84 * Math.min(1, middle * 1.7)) * presence
        const share = Math.min(1, (row * cell.y) / (height * 0.5))
        const tint = [0, 1, 2].map((part) => Math.round(mix(foot[part], top[part], share)))
        const ink = (strength: number) => `rgb(${tint.join(' ')} / ${strength.toFixed(3)})`

        if (grain === 'glyph') {
          const weight = Math.min(1, edge * 0.55 + middle * 0.25 + roll * 0.35)
          context.fillStyle = ink(alpha * (0.62 + roll * 0.38))
          context.fillText(GLYPHS[Math.floor(weight * (GLYPHS.length - 1))], x, y)
        } else if (grain === 'dot') {
          // lights that drift through the pile leave dim and bright dots
          const drift = Math.sin(column * 0.55 + seed * 0.07) * Math.cos(row * 0.8 - seed * 0.05)
          const size = drift * 0.5 + roll * 0.75 > 0.32 ? 2.1 : 0.8
          context.fillStyle = ink(alpha * (size > 1 ? 1 : 0.6))
          context.beginPath()
          context.arc(x, y, size * (0.75 + edge * 0.35), 0, Math.PI * 2)
          context.fill()
        } else {
          context.fillStyle = ink(alpha * (roll > 0.3 ? 0.55 + roll * 0.45 : 0.28))
          context.fillRect(x - 1.95, y - 1.95, 3.9, 3.9)
        }
      }
    }
  }

  const drawFlying = (frame: PileFrame) => {
    const { width, height, now, color, head, still } = frame
    if (head && !still && flying.length < MOST_FLYING) {
      for (let count = 0; count < 3; count++) {
        const x = width / 2 + (Math.random() - 0.5) * width * 0.12
        flying.push({
          from: { x, y: height - heightAt(x, frame) },
          to: { x: head.x + (Math.random() - 0.35) * 26, y: head.y + (Math.random() - 0.5) * 11 },
          bend: 0.5 + Math.random() * 0.5,
          born: now + Math.random() * 90,
          size: 0.7 + Math.random() * 0.8,
        })
      }
    }

    const tint = SANDS[color].top.join(' ')
    for (let index = flying.length - 1; index >= 0; index--) {
      const { from, to, bend, born, size } = flying[index]
      const age = (now - born) / FLIGHT_MS
      if (age >= 1) {
        flying.splice(index, 1)
        continue
      }
      if (age < 0) continue
      const share = smooth(age)
      // up first, then across: the way a gust takes sand
      const x = mix(from.x, to.x, Math.pow(share, 1 + bend * 0.7))
      const y = mix(from.y, to.y, Math.pow(share, 1 - bend * 0.35))
      const wobble = Math.sin(age * 9 + born) * 4 * (1 - age)
      const alpha = Math.min(1, age * 6) * Math.min(1, (1 - age) * 3.5)
      context.fillStyle = `rgb(${tint} / ${(alpha * 0.95).toFixed(3)})`
      context.beginPath()
      context.arc(x + wobble, y + wobble * 0.6, size, 0, Math.PI * 2)
      context.fill()
    }
  }

  return (frame: PileFrame) => {
    context.clearRect(0, 0, frame.width, frame.height)
    if (frame.presence > 0.01) drawPile(frame)
    drawFlying(frame)
    return flying.length > 0
  }
}
