import { CALM, LONG_WAVE, SHAPES, STIR_SECONDS, STIRRED_FROM, WAVE } from './liquid-fill.constants'
import type { LiquidDirection, LiquidShape, WaveGeometry } from './liquid-fill.types'

export const clampLevel = (value: number) => Math.min(100, Math.max(0, value))

const POINTS_PER_WAVE = 24

export function toWaveGeometry(shape: LiquidShape, direction: LiquidDirection): WaveGeometry {
  const { width } = SHAPES[shape]
  const [extent, across] = direction === 'up' ? [100, width] : [width, 100]
  return { direction, extent, across, ...(across > WAVE.length ? LONG_WAVE : WAVE) }
}

/** Below the waves, deep enough for the widest shape even when the waves are flat. */
const DEPTH = 400

/**
 * Waves over a body of liquid, one more than the surface is long. They are 1 high, so scaling
 * sets the height, and they repeat, so the shift can start over without a jump.
 */
export function toWavePath({ across, length }: WaveGeometry) {
  const count = ((across + length) / length) * POINTS_PER_WAVE
  const points = Array.from({ length: count + 1 }, (_, i) => {
    const turn = i / POINTS_PER_WAVE
    return `${(turn * length).toFixed(2)} ${(-Math.sin(turn * 2 * Math.PI)).toFixed(4)}`
  })
  return `M${points.join('L')}V${DEPTH}H0Z`
}

/** `shift` in units, `stir` from 0 at rest to 1. */
export function toWaveTransform(
  { direction, extent, length, height }: WaveGeometry,
  level: number,
  shift: number,
  stir: number,
) {
  const x = (((shift % length) + length) % length) - length
  // empty hides the crests outside the glass, full hides the troughs on the other side
  const y = extent + height - (level / 100) * (extent + 2 * height)
  const scale = height * (CALM.height + (1 - CALM.height) * stir)
  const wave = `translate(${x.toFixed(3)} ${y.toFixed(3)}) scale(1 ${scale.toFixed(3)})`
  // to the right is the same liquid, lying on its side
  return direction === 'up' ? wave : `translate(${extent} 0) rotate(90) ${wave}`
}

export const speedShare = (stir: number) => CALM.speed + (1 - CALM.speed) * stir

/** The surface follows the speed of the level: quickly stirred up, slowly calm again. */
export function nextStir(stir: number, levelSpeed: number, seconds: number) {
  const target = Math.min(1, Math.abs(levelSpeed) / STIRRED_FROM)
  const time = target > stir ? STIR_SECONDS.up : STIR_SECONDS.down
  return stir + (target - stir) * (1 - Math.exp(-seconds / time))
}
