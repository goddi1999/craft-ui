import {
  CHIP_HEIGHT,
  CHIP_WIDTH,
  DITHER_CELL,
  DITHER_COLS,
  DITHER_ROWS,
  PALETTE,
  PARTICLE_CONE,
  PARTICLE_MAX_DISTANCE,
  PARTICLE_MAX_SIZE,
  PARTICLE_MIN_DISTANCE,
  PARTICLE_MIN_SIZE,
  PARTICLE_START_SCALE,
  PARTICLE_START_X,
  RESULT_LAYOUT,
  RESULT_START_SCALE,
  RESULT_START_X,
} from './magic-transform.constants'
import type { MagicTransformColor, Particle, ResultPose } from './magic-transform.types'

/** Small seeded generator, so every render and every capture draws the same burst. */
function random(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function svgUrl(svg: string) {
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

/** A static noise block used as a mask, so its colour follows the theme. */
export const DITHER_MASK = (() => {
  const next = random(11)
  const size = DITHER_CELL - 1
  let rects = ''
  for (let row = 0; row < DITHER_ROWS; row++) {
    for (let col = 0; col < DITHER_COLS; col++) {
      if (next() < 0.55) {
        rects += `<rect x="${col * DITHER_CELL}" y="${row * DITHER_CELL}" width="${size}" height="${size}"/>`
      }
    }
  }
  return svgUrl(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${DITHER_COLS * DITHER_CELL}" height="${DITHER_ROWS * DITHER_CELL}">${rects}</svg>`,
  )
})()

/** A one-pixel squiggle that tiles sideways into a text line. */
export const SQUIGGLE_MASK = svgUrl(
  '<svg xmlns="http://www.w3.org/2000/svg" width="6" height="3"><path d="M0 1.5Q1.5 0 3 1.5T6 1.5" fill="none" stroke="#000" stroke-width="1"/></svg>',
)

export function hexAlpha(color: MagicTransformColor, alpha: number) {
  const channel = Math.round(Math.min(1, Math.max(0, alpha)) * 255)
  return `${PALETTE[color]}${channel.toString(16).padStart(2, '0')}`
}

function pose(x: number, y: number, rotate: number, scale: number) {
  return `translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})`
}

/** Launch and rest transforms of the result groups; anchored on each chip's centre. */
export function resultPoses(colors: readonly MagicTransformColor[], gap: number): ResultPose[] {
  return RESULT_LAYOUT.map((spot, index) => {
    const x = spot.x - CHIP_WIDTH / 2
    const y = spot.y * gap - CHIP_HEIGHT / 2
    return {
      color: colors[index % colors.length] ?? 'purple',
      from: pose(
        RESULT_START_X - CHIP_WIDTH / 2,
        spot.y0 - CHIP_HEIGHT / 2,
        spot.r0,
        RESULT_START_SCALE,
      ),
      to: pose(x, y, spot.r, 1),
    }
  })
}

export function particleField(count: number, colors: readonly MagicTransformColor[]): Particle[] {
  const next = random(7)
  return Array.from({ length: Math.max(0, Math.floor(count)) }, (_, index) => {
    const angle = ((next() * 2 - 1) * PARTICLE_CONE * Math.PI) / 180
    const distance =
      PARTICLE_MIN_DISTANCE + next() * (PARTICLE_MAX_DISTANCE - PARTICLE_MIN_DISTANCE)
    const size = Math.round(PARTICLE_MIN_SIZE + next() * (PARTICLE_MAX_SIZE - PARTICLE_MIN_SIZE))
    const spin = (next() * 2 - 1) * 45
    const alpha = 0.35 + next() * 0.55
    const half = size / 2
    return {
      color: colors[(index + 1) % colors.length] ?? 'purple',
      size,
      alpha,
      from: pose(PARTICLE_START_X - half, -half, 0, PARTICLE_START_SCALE),
      to: pose(Math.cos(angle) * distance - half, Math.sin(angle) * distance - half, spin, 1),
    }
  })
}
