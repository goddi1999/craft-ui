import {
  BEAM_LEAN,
  GLOW_STAGGER,
  GLOW_TIMES,
  STILL_TIMES,
  TRACE_TIMES,
  WAVE,
} from './glow-reveal.constants'
import type { GlowBox, GlowSchedule, GlowVariant } from './glow-reveal.types'

/** How far a leaning beam sticks out on each side, per px of the block's height. */
const OVERHANG = BEAM_LEAN / 2

const FOCUS_BLUR = 'blur(6px)'
const FADE_BLUR = 'blur(8px)'
const SHARP = 'blur(0px)'

export function rowSchedule(row: number, item: number): GlowSchedule {
  const rowAt = row * GLOW_STAGGER.row
  return {
    contentAt: rowAt,
    contentFor: GLOW_TIMES.focus,
    lightAt: rowAt + item * GLOW_STAGGER.item,
    beamAt: GLOW_TIMES.beamAt,
    beamFor: GLOW_TIMES.beam,
    fadeAt: GLOW_TIMES.fadeAt,
  }
}

/**
 * Every block draws its own piece of one page-wide beam: all pieces have the same lean, width and
 * speed, and each starts when the beam reaches its block, so they join up across the gaps.
 */
export function waveSchedule(box: GlowBox, stage: { width: number; height: number }) {
  const beam = stage.width * WAVE.beamShare
  const speed = (stage.width + stage.height * BEAM_LEAN + beam) / WAVE.crossing
  const lightAt = (box.x + box.y * BEAM_LEAN) / speed
  const beamFor = (box.width + beam + box.height * BEAM_LEAN) / speed
  const schedule: GlowSchedule = {
    contentAt: lightAt + beam / 2 / speed,
    contentFor: (box.width + box.height * BEAM_LEAN) / speed,
    lightAt,
    beamAt: 0,
    beamFor,
    fadeAt: Math.max(beamFor - GLOW_TIMES.fade / 2, WAVE.focus),
  }
  return { schedule, beam }
}

type Steps = Array<[ms: number, frame: Keyframe]>

/** Keyframes at real times instead of offsets. */
function timeline(element: Element, delay: number, steps: Steps) {
  const duration = steps[steps.length - 1][0]
  return element.animate(
    steps.map(([ms, frame]) => ({ ...frame, offset: ms / duration })),
    { delay, duration, fill: 'backwards' },
  )
}

function wipe(element: Element, { contentAt, contentFor }: GlowSchedule, sideways: boolean) {
  const edge = sideways ? '60px' : '20px'
  const mask = `linear-gradient(${sideways ? 'to right' : 'to bottom'}, #000 calc(50% - ${edge}), transparent calc(50% + ${edge}))`
  const long = `calc(200% + 2 * ${edge})`
  const still = {
    maskImage: mask,
    maskSize: sideways ? `${long} 100%` : `100% ${long}`,
    maskRepeat: 'no-repeat',
  }
  return element.animate(
    [
      { ...still, maskPosition: sideways ? '100% 0' : '0 100%' },
      { ...still, maskPosition: '0 0' },
    ],
    // No fill after the end: a mask that stays would cut off focus rings and shadows.
    { delay: contentAt, duration: contentFor, fill: 'backwards' },
  )
}

/** The sharp line around the block, with the wash inside it. */
function outline(element: Element, schedule: GlowSchedule, focus: number, steady: number) {
  const { lightAt, fadeAt } = schedule
  return timeline(element, lightAt, [
    [0, { opacity: 0, filter: FOCUS_BLUR }],
    [focus, { opacity: steady, filter: SHARP }],
    [fadeAt, { opacity: 1, filter: SHARP, easing: 'ease-in-out' }],
    [fadeAt + GLOW_TIMES.fade, { opacity: 0, filter: FADE_BLUR }],
  ])
}

/** The wide, soft light: there before the line is sharp, and again when it goes out. */
function mist(element: Element, { lightAt, fadeAt }: GlowSchedule, focus: number) {
  return timeline(element, lightAt, [
    [0, { opacity: 0 }],
    [focus * 0.3, { opacity: 0.8 }],
    [focus * 0.65, { opacity: 1 }],
    [focus * 1.1, { opacity: 0.3 }],
    [Math.min(focus * 1.5, fadeAt), { opacity: 0.12 }],
    [fadeAt, { opacity: 0.1 }],
    [fadeAt + GLOW_TIMES.fade * 0.5, { opacity: 0.4 }],
    [fadeAt + GLOW_TIMES.fade, { opacity: 0 }],
  ])
}

function sweep(element: Element, { lightAt, beamAt, beamFor }: GlowSchedule) {
  const lean = `skewX(${-Math.atan(BEAM_LEAN)}rad)`
  const out = `${OVERHANG * 100}cqh`
  return element.animate(
    [
      { transform: `translateX(calc(-100% - ${out})) ${lean}` },
      { transform: `translateX(calc(100cqw + ${out})) ${lean}` },
    ],
    { delay: lightAt + beamAt, duration: beamFor, fill: 'backwards' },
  )
}

const LAP_STEPS = 32

/**
 * Angles for one lap from the top left corner, clockwise. They are taken at equal distances along
 * the edge; a plain turn would race through the corners of a wide block.
 */
export function lapAngles(width: number, height: number) {
  const around = 2 * (width + height)
  let turns = 0
  let last = -Infinity
  return Array.from({ length: LAP_STEPS + 1 }, (_, step) => {
    let way = (around * step) / LAP_STEPS
    let x = -width / 2
    let y = -height / 2
    if (way <= width) x += way
    else if ((way -= width) <= height) [x, y] = [width / 2, y + way]
    else if ((way -= height) <= width) [x, y] = [width / 2 - way, height / 2]
    else y = height / 2 - (way - width)
    let angle = Math.atan2(x, -y) + turns
    if (angle < last - 1e-6) {
      turns += 2 * Math.PI
      angle += 2 * Math.PI
    }
    last = angle
    return angle
  })
}

function lap(element: Element, box: GlowBox, { lightAt }: GlowSchedule) {
  return element.animate(
    lapAngles(box.width, box.height).map((angle) => ({
      transform: `translate(-50%, -50%) rotate(${angle}rad)`,
    })),
    { delay: lightAt + TRACE_TIMES.lapAt, duration: TRACE_TIMES.lap, fill: 'backwards' },
  )
}

/** The comet's ring fades in with the lap and out once the line is closed. */
function lapRing(element: Element, { lightAt }: GlowSchedule) {
  const { lapAt, lap: lapFor } = TRACE_TIMES
  return timeline(element, lightAt, [
    [0, { opacity: 0 }],
    [lapAt, { opacity: 0 }],
    [lapAt + 160, { opacity: 1 }],
    [lapAt + lapFor, { opacity: 1 }],
    [lapAt + lapFor + 180, { opacity: 0 }],
  ])
}

export type GlowLayers = {
  content: Element
  mist: Element
  outline: Element
  /** The beam over the block and its brighter copy on the edge, or the comet and its bloom. */
  movers: Element[]
  rings: Element[]
}

export function playGlow(
  variant: GlowVariant,
  layers: GlowLayers,
  box: GlowBox,
  schedule: GlowSchedule,
) {
  const isWave = variant === 'wave'
  const isTrace = variant === 'trace'
  const focus = isWave ? WAVE.focus : GLOW_TIMES.focus
  return [
    wipe(layers.content, schedule, isWave),
    mist(layers.mist, schedule, focus),
    outline(layers.outline, schedule, focus, isTrace ? 0.3 : 1),
    ...layers.movers.map((mover) => (isTrace ? lap(mover, box, schedule) : sweep(mover, schedule))),
    ...(isTrace ? layers.rings.map((ring) => lapRing(ring, schedule)) : []),
  ]
}

/** Reduced motion: the block fades in and its outline lights up once. Nothing travels. */
export function playStill(layers: GlowLayers, row: number) {
  const delay = row * STILL_TIMES.row
  return [
    layers.content.animate([{ opacity: 0 }, { opacity: 1 }], {
      delay,
      duration: STILL_TIMES.fade,
      fill: 'backwards',
    }),
    layers.outline.animate([{ opacity: 0 }, { opacity: 0.7 }, { opacity: 0 }], {
      delay,
      duration: STILL_TIMES.light,
      fill: 'backwards',
    }),
  ]
}
