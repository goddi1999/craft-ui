import { DEFAULT_SPEED, KEY_REACH, MOUTH_SHAPES, TAIL } from '../buddy-lip-sync.constants'
import type {
  LipSyncFrame,
  LipSyncKey,
  LipSyncTrack,
  LipSyncWord,
  MouthValues,
} from '../buddy-lip-sync.types'
import { soundsOf } from './visemes'

const NAMES = MOUTH_SHAPES.map(({ name }) => name)

export const restValues = (): MouthValues =>
  Object.fromEntries(NAMES.map((name) => [name, 0])) as MouthValues

export const toValues = (partial: Partial<MouthValues> = {}): MouthValues => ({
  ...restValues(),
  ...partial,
})

/** An average syllable is a vowel and a consonant or two, which weigh this much together. */
const SYLLABLE = 1.7
/** Seconds of silence after a word, by what follows it. */
const PAUSES = { word: 0.02, comma: 0.16, stop: 0.3, line: 0.38 } as const
/** A silence at least this long shuts the mouth. */
const REST_AFTER = 0.11
/** How much of its vowel a consonant takes on: the mouth is already on its way there. */
const CARRY = 0.35
/** A big open goes a little too far, then settles. */
const OVERSHOOT = { from: 0.55, by: 1.14, settle: 0.92 } as const

const pauseAfter = (word: string, lineEnd: boolean) => {
  if (lineEnd) return PAUSES.line
  if (/[.!?…:;]["')\]]*$/.test(word)) return PAUSES.stop
  if (/[,–—-]["')\]]*$/.test(word)) return PAUSES.comma
  return PAUSES.word
}

const mix = (from: MouthValues, to: MouthValues, share: number) =>
  Object.fromEntries(
    NAMES.map((name) => [name, from[name] + (to[name] - from[name]) * share]),
  ) as MouthValues

export type TrackOptions = {
  /** Sounds a second. @default 6.5 */
  speed?: number
  /** Stretches the text to this many seconds instead, e.g. the length of a sound file. */
  duration?: number
  /** Loudness from 0 to 1 at a time in seconds: quiet parts open the mouth less. */
  loudness?: (seconds: number) => number
}

/**
 * Turns any text into a mouth for every sound. The sounds are read off the letters, so it works
 * for words it has never seen; timing is even, with pauses at commas, full stops and line ends.
 */
export function textToTrack(text: string, options: TrackOptions = {}): LipSyncTrack {
  const { speed = DEFAULT_SPEED, loudness } = options
  const unit = 1 / (Math.max(speed, 0.5) * SYLLABLE)
  const words: LipSyncWord[] = []
  const frames: LipSyncFrame[] = [{ time: 0, values: restValues(), kind: 'rest' }]
  let clock = 0.12
  // every other stressed vowel pulls to the other side, so that the face is not a mirror
  let side = 1

  let lineNumber = -1
  for (const line of text.split('\n')) {
    const tokens = line.split(/\s+/).filter(Boolean)
    if (tokens.length > 0) lineNumber += 1
    tokens.forEach((token, index) => {
      const sounds = soundsOf(token)
      const start = clock
      const stressed = sounds.findIndex(({ vowel }) => vowel)
      sounds.forEach((sound, i) => {
        const span = sound.weight * unit
        const neighbour = sounds.slice(i).find(({ vowel }) => vowel) ?? sounds[stressed]
        const own = toValues(sound.values)
        const values =
          sound.vowel || sound.closed || !neighbour
            ? own
            : mix(own, toValues(neighbour.values), CARRY)
        if (i === stressed) {
          values.leftRight = side * 0.28
          side = -side
        }
        if (sound.closed) {
          // held, so that the lips are seen to meet even at full speed
          frames.push({ time: clock + span * 0.15, values, kind: 'closed' })
          frames.push({ time: clock + span * 0.75, values, kind: 'closed' })
        } else if (values.jaw > OVERSHOOT.from && span > 0.07) {
          const over = { ...values, jaw: Math.min(values.jaw * OVERSHOOT.by, 1) }
          frames.push({ time: clock + span * 0.35, values: over, kind: 'open' })
          const settled = { ...values, jaw: values.jaw * OVERSHOOT.settle }
          frames.push({ time: clock + span * 0.8, values: settled, kind: 'open' })
        } else frames.push({ time: clock + span * 0.5, values, kind: 'open' })
        clock += span
      })
      words.push({ text: token, start, end: clock, line: lineNumber })
      const pause = pauseAfter(token, index === tokens.length - 1)
      if (pause >= REST_AFTER) {
        frames.push({ time: clock + 0.07, values: restValues(), kind: 'rest' })
        frames.push({ time: clock + pause - 0.03, values: restValues(), kind: 'rest' })
      }
      clock += pause
    })
  }
  const spoken = Math.max(clock, 0.2)
  const track: LipSyncTrack = { duration: spoken + TAIL, words, frames }
  frames.push({ time: spoken + 0.1, values: restValues(), kind: 'rest' })
  const fitted = options.duration ? stretch(track, options.duration) : track
  return loudness ? quieten(fitted, loudness) : fitted
}

const stretch = (track: LipSyncTrack, duration: number): LipSyncTrack => {
  const by = Math.max(duration - TAIL, 0.2) / (track.duration - TAIL)
  return {
    duration,
    words: track.words.map((word) => ({ ...word, start: word.start * by, end: word.end * by })),
    frames: track.frames.map((frame) => ({ ...frame, time: frame.time * by })),
  }
}

const quieten = (track: LipSyncTrack, loudness: (seconds: number) => number): LipSyncTrack => ({
  ...track,
  frames: track.frames.map((frame) => {
    if (frame.kind !== 'open') return frame
    const share = 0.3 + 0.7 * Math.min(Math.max(loudness(frame.time), 0), 1)
    return { ...frame, values: mix(restValues(), frame.values, share) }
  }),
})

/** Puts poses set by hand into a track. Each one takes the place of the sounds right next to it. */
export function withKeys(track: LipSyncTrack, keys: readonly LipSyncKey[]): LipSyncTrack {
  if (keys.length === 0) return track
  const kept = track.frames.filter(
    ({ time }) => !keys.some((key) => Math.abs(key.time - time) < KEY_REACH),
  )
  const added = keys.map(({ time, values }): LipSyncFrame => ({ time, values, kind: 'key' }))
  return { ...track, frames: [...kept, ...added].sort((a, b) => a.time - b.time) }
}

/**
 * The mouth at a time. Lips speed up into a closure and pop out of it, as things do that hit each
 * other; between all other sounds the mouth eases in and out.
 */
export function sampleTrack({ frames }: LipSyncTrack, seconds: number): MouthValues {
  if (frames.length === 0) return restValues()
  if (seconds <= frames[0].time) return frames[0].values
  const last = frames[frames.length - 1]
  if (seconds >= last.time) return last.values
  let low = 0
  let high = frames.length - 1
  while (high - low > 1) {
    const middle = (low + high) >> 1
    if (frames[middle].time <= seconds) low = middle
    else high = middle
  }
  const [from, to] = [frames[low], frames[high]]
  const part = (seconds - from.time) / Math.max(to.time - from.time, 1e-6)
  const share =
    to.kind === 'closed' && from.kind !== 'closed'
      ? part ** 1.7
      : from.kind === 'closed' && to.kind !== 'closed'
        ? 1 - (1 - part) ** 2.2
        : part * part * (3 - 2 * part)
  return mix(from.values, to.values, share)
}

/** The word being said at a time, or the last one said. -1 before the first. */
export function wordAt({ words }: LipSyncTrack, seconds: number) {
  let found = -1
  for (let i = 0; i < words.length && words[i].start <= seconds; i++) found = i
  return found
}
