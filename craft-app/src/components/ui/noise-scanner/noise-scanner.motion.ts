export const FILM = 14
/** The sentence stands on its own here. */
export const STILL = 8

const BEAM = 555
/** The letters run this far ahead of the beam while it reads. */
const AHEAD = 85

type Page = 'word' | 'tiles' | 'sentence' | 'glitch' | 'tagline' | 'mark'

/** Each pass: when its leading edge enters on the left, and how fast it crosses, in px a second. */
const PASSES = [
  { page: 'word', from: 0.215, speed: 1547 },
  { page: 'word', from: 1.535, speed: 1547 },
  { page: 'tiles', from: 2.905, speed: 1249 },
  { page: 'sentence', from: 4.827, speed: 1249 },
  { page: 'mark', from: 11.886, speed: 1905 },
] as const

const SENTENCE_FROM = 6.9
const TAGLINE = [11.36, 12.4] as const
/** Time between two flickers of the marked word, and how long one lasts. */
const FLICKER = [0.9, 0.2] as const

export function frameAt(time: number) {
  const frame = Math.floor(time * 25)
  if (time >= SENTENCE_FROM && time < TAGLINE[1]) {
    const flickers = (time - SENTENCE_FROM) % FLICKER[0] < FLICKER[1] && frame % 4 !== 1
    const page: Page = time >= TAGLINE[0] ? 'tagline' : flickers ? 'glitch' : 'sentence'
    // the beam is far past, so all letters stay lit
    return { page, pageBefore: page, uniforms: { beam: [9000, 9600], frame, kind: 1, shift: 0, before: 9000 } }
  }
  // one pass may still be leaving while the next comes in
  const index = Math.max(0, PASSES.findLastIndex(({ from }) => time >= from))
  const { page, from, speed } = PASSES[index]
  const right = (time - from) * speed
  return {
    page: page as Page,
    uniforms: {
      beam: [right - BEAM, right],
      frame,
      kind: page === 'sentence' || page === 'mark' ? 1 : 0,
      shift: page === 'sentence' || page === 'mark' ? 80 : AHEAD,
      before: index > 0 && index < 4 ? (time - PASSES[index - 1].from) * PASSES[index - 1].speed : 9000,
    },
    pageBefore: PASSES[Math.max(0, index - 1)].page as Page,
  }
}
