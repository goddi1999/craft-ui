import {
  CASCADE_GAP,
  DEPTH,
  LEAVE_GAP,
  MARK,
  PUSH,
  SPOTS,
  STREAKS,
  STREAK_GAP,
  TIME,
  VANISH,
} from './bookmark-collect.constants'
import type { BookmarkCollectPart } from './bookmark-collect.types'
import {
  accelerate,
  easeInBack,
  easeInOut,
  easeOut,
  easeOutBack,
  mix,
  progressOf,
  toTransform,
} from './bookmark-collect.utils'

const FRAME = 1000 / 60
const COUNT = SPOTS.length

/** The first card waits alone; the rest follow faster and faster. */
const LANDS = [TIME.firstCard, ...accelerate(TIME.cascade, COUNT - 1, CASCADE_GAP)]
/** The nearest card goes first. */
const LEAVES = accelerate(TIME.pull, COUNT, LEAVE_GAP).reverse()
const STREAK_STARTS = accelerate(TIME.streaks, STREAKS.length, STREAK_GAP)

/** When something disappears into the bookmark. A streak is already tiny at 70% of its flight. */
const CATCHES = [
  ...LEAVES.map((leaves) => leaves + TIME.leave),
  ...STREAK_STARTS.map((starts) => starts + TIME.streak * 0.7),
].sort((a, b) => a - b)
const LAST_CATCH = CATCHES[CATCHES.length - 1]
/** They come too fast to show each one: every third is a visible gulp, counted from the last. */
const GULPS = CATCHES.filter((_, i) => (CATCHES.length - 1 - i) % 3 === 0)
const GULP = 150

/** A card in the stack, seen from `depth` cards behind the newest. */
function stackPose(index: number, depth: number) {
  const scale = 1 / (1 + DEPTH * depth)
  const [x, y] = SPOTS[index]
  return { x: mix(VANISH[0], x, scale), y: mix(VANISH[1], y, scale), scale }
}

function splashFrame(time: number): Keyframe {
  const windUp = easeOut(progressOf(time, 0, TIME.windUp))
  const swell = easeInOut(progressOf(time, TIME.windUp, TIME.swell))
  return { transform: `scale(${mix(1 - 0.1 * windUp, 9, swell)})` }
}

function cardFrame(index: number, time: number): Keyframe {
  // every newer card pushes this one a step back; the steps overlap, so it never stops between them
  const newer = LANDS.slice(index + 1)
  const steps = newer.reduce((sum, at) => sum + easeOut(progressOf(time, at, TIME.recede)), 0)
  const drift = PUSH.drift * progressOf(time, TIME.cascade, TIME.pull - TIME.cascade)
  const rest = stackPose(index, steps + drift)

  const landing = progressOf(time, LANDS[index], TIME.land)
  const flight = progressOf(time, LEAVES[index], TIME.leave)
  const pulled = easeInBack(flight)
  const side = Math.sign(SPOTS[index][0] - MARK.x)
  const bow = Math.sin(Math.PI * flight)
  const scale = mix(rest.scale, 0.1, Math.max(0, pulled)) * mix(0.4, 1, easeOutBack(landing))
  const stretch = Math.sqrt(1 + PUSH.stretch * flight * flight)

  return {
    transform: toTransform({
      x: mix(rest.x, MARK.x, pulled) + side * PUSH.cardBow * bow,
      y: mix(rest.y, markAt(time).y, pulled),
      scaleX: scale / stretch,
      scaleY: scale * stretch,
      rotate: side * 7 * bow,
    }),
    filter: `blur(${(PUSH.blur * flight).toFixed(2)}px)`,
    opacity: Math.min(1, landing * 4) * Math.min(1, (1 - flight) * 10),
  }
}

/** Near the viewer it is large, tall and soft; it shrinks into wherever the bookmark is by then. */
function streakFrame(index: number, time: number): Keyframe {
  const [x, y] = STREAKS[index]
  const starts = STREAK_STARTS[index]
  const flight = progressOf(time, starts, TIME.streak)
  const pulled = easeInOut(flight)
  const bow = Math.sign(x - MARK.x) * PUSH.streakBow * Math.sin(Math.PI * pulled)

  return {
    transform: toTransform({
      x: MARK.x + (x - MARK.x) * (1 - pulled) + bow,
      y: markAt(time).y + (y - markAt(starts).y) * (1 - pulled),
      scaleX: mix(1, 0.08, pulled),
      scaleY: mix(1.9, 0.12, pulled),
    }),
    opacity: Math.min(1, flight * 4) * Math.min(1, (1 - pulled) * 25),
  }
}

/** The bookmark sinks, rises to the centre, and bulges as it swallows. */
function markAt(time: number) {
  const sink = Math.sin(Math.PI * progressOf(time, TIME.rise - 260, 620))
  const rise = easeInOut(progressOf(time, TIME.rise, TIME.riseFor))
  const gulps = GULPS.reduce((sum, at) => sum + Math.sin(Math.PI * progressOf(time, at, GULP)), 0)
  // the last one goes down hard, and the bookmark wobbles to rest
  const after = Math.max(0, time - LAST_CATCH - GULP)
  const wobble = after > 0 ? Math.sin(after / 55) * Math.exp(-after / 130) : 0
  const bulge = PUSH.gulp * (gulps - wobble)
  const grown = 1 + PUSH.grown * progressOf(time, CATCHES[0], LAST_CATCH - CATCHES[0])
  return {
    y: mix(MARK.low, MARK.high, rise) + PUSH.sink * sink,
    scaleX: grown * (1 + bulge),
    scaleY: grown / (1 + bulge),
  }
}

function markFrame(time: number): Keyframe {
  const pop = progressOf(time, TIME.mark, TIME.markPop)
  const { y, scaleX, scaleY } = markAt(time)
  const size = mix(0.5, 1, easeOutBack(pop))
  return {
    transform: toTransform({ x: MARK.x, y, scaleX: scaleX * size, scaleY: scaleY * size }),
    opacity: Math.min(1, pop * 4),
  }
}

type Play = (
  part: BookmarkCollectPart,
  index: number,
  frames: Keyframe[],
  timing: { at: number; duration: number },
) => void

function playFull(play: Play) {
  /** Draws a frame function from `at` to `end`, so the browser can run it off the main thread. */
  const draw = (
    part: BookmarkCollectPart,
    index: number,
    at: number,
    end: number,
    frame: (time: number) => Keyframe,
  ) => {
    const steps = Math.ceil((end - at) / FRAME)
    const frames = Array.from({ length: steps + 1 }, (_, i) => frame(mix(at, end, i / steps)))
    play(part, index, frames, { at, duration: end - at })
  }

  const black = TIME.windUp + TIME.swell
  draw('splash-mark', 0, 0, black, splashFrame)
  play('splash', 0, [{ opacity: 1 }, { opacity: 0 }], { at: black, duration: 1 })
  SPOTS.forEach((_, i) =>
    draw('card', i, LANDS[i], LEAVES[i] + TIME.leave, (time) => cardFrame(i, time)),
  )
  STREAKS.forEach((_, i) =>
    draw('streak', i, STREAK_STARTS[i], STREAK_STARTS[i] + TIME.streak, (time) =>
      streakFrame(i, time),
    ),
  )
  draw('mark', 0, TIME.mark, TIME.end, markFrame)
}

/** The same beats without travel: the stack fades in as it rests, then only the bookmark is left. */
function playReduced(play: Play) {
  const fade = 250
  play('splash', 0, [{ opacity: 1 }, { opacity: 0 }], { at: 0, duration: fade })
  SPOTS.forEach((_, i) => {
    const { x, y, scale } = stackPose(i, COUNT - 1 - i + PUSH.drift)
    const transform = toTransform({ x, y, scaleX: scale, scaleY: scale })
    play(
      'card',
      i,
      [
        { transform, opacity: 0 },
        { transform, opacity: 1, offset: 0.14 },
        { transform, opacity: 1, offset: 0.86 },
        { transform, opacity: 0 },
      ],
      { at: fade, duration: 1800 },
    )
  })
  const { transform } = markFrame(TIME.end)
  play('mark', 0, [{ transform, opacity: 0 }, { transform, opacity: 1 }], {
    at: 2050,
    duration: fade,
  })
}

/** Starts every animation of one run. They share a clock, so they can be paused or cancelled together. */
export function startTimeline(stage: HTMLElement, reduced: boolean): Animation[] {
  const animations: Animation[] = []
  const play: Play = (part, index, frames, { at, duration }) => {
    const element = stage.querySelectorAll<HTMLElement>(`[data-part="${part}"]`)[index]
    animations.push(element.animate(frames, { delay: at, duration, fill: 'both' }))
  }
  if (reduced) playReduced(play)
  else playFull(play)
  return animations
}
