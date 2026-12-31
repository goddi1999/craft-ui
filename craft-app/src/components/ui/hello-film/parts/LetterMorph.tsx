import { useMemo, useRef } from 'react'

import { MONO_GLYPHS, morphPath, toOutline } from '@/components/ui/text-dna'
import { track } from '@/lib/film'

import { useFilmStage, usePart } from '../film-context'
import { WHEEL_LINES, WHEEL_START } from '../hello-film.code'
import { CODE_ADVANCE, CODE_SIZE, DEFAULT_HIGHLIGHT, DEFAULT_WORDS, HEX_CODES } from '../hello-film.constants'
import { boxesCamera, camera, sentenceCamera } from '../hello-film.motion'
import { between, boxPath, colorAt, easeInOut, lerp, monoPath, move, write } from '../hello-film.utils'
import { layOutSentence, MORPH_START, SENTENCE_ADVANCE, SENTENCE_BASELINE, SENTENCE_SIZE } from '../sentence-layout'

type LetterMorphProps = { words?: readonly string[]; highlight?: number }

/** An empty box is an outline with a hole, so a round letter opens into it. In 1000 units per em. */
const BOX = toOutline(boxPath([50, -740, 550, 20]) + boxPath([70, -720, 530, 0]))
const COMMA = toOutline(MONO_GLYPHS[','])
/** Boxes and comma from the right, the order in which they are made. */
const SLOTS = HEX_CODES.map((code, slot) => ({ code, slot }))
  .filter(({ code, slot }) => code || slot === 5)
  .reverse()
/** The code in front of the greeting, without its quote. */
const WORD = WHEEL_LINES[WHEEL_START + 7][0].replace(/[" ]/g, '')
const PREFIX_LENGTH = WHEEL_LINES[WHEEL_START + 7][0].length

/** One box takes this long, and the next begins this much later. */
const [BOX_FRAMES, BOX_STAGGER] = [6, 0.7]
const [WORD_FRAMES, WORD_STAGGER] = [8, 1]
const quoteX = track([MORPH_START, 0], [180, 1])

const glyph = (letter: string) => toOutline(MONO_GLYPHS[letter] ?? '')

/**
 * The letters of the sentence bend into the boxes of a font that does not know them. The word in the
 * accent bends into the code in front of the boxes. Real outlines all the way, no cross-fade.
 */
export function LetterMorph({ words = DEFAULT_WORDS, highlight = DEFAULT_HIGHLIGHT }: LetterMorphProps) {
  const { accent } = useFilmStage()
  const quote = useRef<SVGPathElement>(null)
  const opening = useRef<SVGPathElement>(null)
  const shapes = useRef<SVGGElement>(null)

  const letters = useMemo(() => {
    const layout = layOutSentence(words)
    const read = (from: number, to: number) =>
      layout
        .slice(from, to)
        .flatMap(({ text, left }) => Array.from(text, (letter, i) => ({ letter, x: left + i * SENTENCE_ADVANCE })))
        .filter(({ letter }) => letter !== ' ')
        .reverse()
    const toBoxes = read(highlight + 1, layout.length - 1).map(({ letter, x }, i) => {
      const slot = SLOTS[i]
      return {
        x,
        isAccent: false,
        outline: glyph(letter),
        target: slot ? (slot.code ? BOX : COMMA) : null,
        targetX: slot ? (slot.slot - 6) * CODE_ADVANCE : 0,
        start: MORPH_START + i * BOX_STAGGER,
        length: BOX_FRAMES,
        // the row of boxes takes over; the comma goes on with it
        stays: false,
      }
    })
    const toWord = read(highlight, highlight + 1).map(({ letter, x }, i) => {
      const at = WORD.length - 1 - i
      return {
        x,
        isAccent: true,
        outline: glyph(letter),
        target: at >= 0 ? glyph(WORD[at]) : null,
        targetX: -366 - (PREFIX_LENGTH - at) * CODE_ADVANCE,
        start: 177 + i * WORD_STAGGER,
        length: WORD_FRAMES,
        stays: true,
      }
    })
    return [...toBoxes, ...toWord]
  }, [words, highlight])

  const root = usePart(MORPH_START, 188, (frame) => {
    const from = sentenceCamera(frame)
    const boxes = boxesCamera(frame)
    const code = camera(frame)
    letters.forEach(({ x, isAccent, outline, target, targetX, start, length, stays }, i) => {
      const element = shapes.current?.children[i]
      const isDone = frame >= start + length
      write(element, { display: isDone && (!stays || !target) ? 'none' : 'inline' })
      if (isDone && !stays) return
      const share = easeInOut((frame - start) / length)
      const to = isAccent ? code : boxes
      const place = { x: from.x + x * from.scale, y: from.y + SENTENCE_BASELINE * from.scale, scale: (SENTENCE_SIZE / 1000) * from.scale }
      const goal = target
        ? { x: to.x + targetX * to.scale, y: to.y + 36 * to.scale, scale: (CODE_SIZE / 1000) * to.scale }
        : { x: place.x + 20, y: place.y - 15, scale: 0 }
      write(element, {
        d: morphPath(outline, target ?? outline, share, place, goal),
        fill: isAccent
          ? colorAt(frame, [[start + 2, accent], [188, '#a7a8ab']])
          : target === COMMA
            ? '#ffffff'
            : colorAt(frame, [[start + 2, '#ffffff'], [start + length, '#b4b6bb']]),
      })
    })
    write(opening.current, {
      transform: move(boxes.x, boxes.y + 36 * boxes.scale, boxes.scale),
      opacity: between(frame, 176, 179) * 0.72,
    })
    // the closing quote waits behind the caret from the first moment
    const share = quoteX(frame)
    write(quote.current, {
      transform: move(
        lerp(from.x + 14 * from.scale, boxes.x + 366 * boxes.scale, share),
        lerp(from.y + 25 * from.scale, boxes.y + 36 * boxes.scale, share),
        lerp(0.697 * from.scale, boxes.scale, share),
      ),
      opacity: between(frame, 167, 168) * 0.72,
    })
  })

  return (
    <g ref={root} data-slot="film-letter-morph">
      <g ref={shapes} fillRule="evenodd">
        {letters.map((_, i) => (
          <path key={i} />
        ))}
      </g>
      <path ref={opening} d={monoPath('"', { size: CODE_SIZE, x: -366, align: 'end' })} fill="#e8e9ee" />
      <path ref={quote} d={monoPath('"', { size: CODE_SIZE })} fill="#e8e9ee" />
    </g>
  )
}
