import { useMemo, useRef } from 'react'

import { track } from '@/lib/film'

import { useFilmStage, usePart } from '../film-context'
import { DEFAULT_HIGHLIGHT, DEFAULT_WORDS, INKS, STAGE } from '../hello-film.constants'
import { sentenceCamera } from '../hello-film.motion'
import { between, easeOut, lerp, monoPath, move, write, writeEdges } from '../hello-film.utils'
import {
  layOutSentence,
  MORPH_START,
  SENTENCE_ADVANCE,
  SENTENCE_BASELINE,
  SENTENCE_BOTTOM,
  SENTENCE_SIZE,
  SENTENCE_TOP,
} from '../sentence-layout'
import { Hatch } from './Guides'

type SentenceProps = { words?: readonly string[]; highlight?: number }

const dim = track([114.5, 0], [121, 0.66], [168, 0.66], [180, 0])
const bandHeight = (frame: number) => 76 * easeOut((frame - 114.8) / 3)

/** The selection runs back over the last word, then takes it away. */
const [SELECT, DELETE] = [153, 162]

/**
 * A sentence that writes itself into the wall. The caret jumps to the end of the next word and leaves
 * a solid block behind, and the block shrinks after it and uncovers the word.
 */
export function Sentence({ words = DEFAULT_WORDS, highlight = DEFAULT_HIGHLIGHT }: SentenceProps) {
  const { accent } = useFilmStage()
  const layout = useMemo(() => layOutSentence(words), [words])
  const caretX = useMemo(() => {
    const last = layout[layout.length - 1]
    const rest = layout[Math.max(0, layout.length - 2)].right
    return track(
      [113, 955 - 1493],
      [114, 900 - 1493],
      [115, 545 - 1493],
      [116, 235 - 1493],
      ...layout.flatMap(({ at, left, right }, i) => [
        [at - 0.9, i ? layout[i - 1].right : left] as const,
        [at, right] as const,
      ]),
      [SELECT, last.right],
      [DELETE, last.right],
      [165, rest],
      [MORPH_START, rest + 4],
      [184, rest + 6],
    )
  }, [layout])

  const wall = useRef<SVGRectElement>(null)
  const band = useRef<SVGRectElement>(null)
  const hatches = useRef<SVGGElement>(null)
  const text = useRef<SVGGElement>(null)
  const texts = useRef<(SVGGElement | null)[]>([])
  const blocks = useRef<(SVGRectElement | null)[]>([])
  const selection = useRef<SVGRectElement>(null)
  const caret = useRef<SVGRectElement>(null)

  const root = usePart(113, 185, (frame) => {
    write(wall.current, { opacity: dim(frame) })
    const half = bandHeight(frame)
    writeEdges(band.current, [-10, 540 - half, STAGE.width + 10, 540 + half])
    write(band.current, { opacity: 1 - between(frame, 174, 183) })
    write(hatches.current, { opacity: between(frame, 115, 118) * (1 - between(frame, 168, 176)) })
    const { x, y, scale } = sentenceCamera(frame)
    write(text.current, { transform: move(x, y, scale) })

    const lastLeft = layout[layout.length - 1].left
    const lastRight = layout[layout.length - 1].right
    const cut = lastRight + 8 - Math.max(0, frame - DELETE) * 130

    // counted from the end: these letters shrink away one after the other
    let shrinking = layout.slice(0, highlight).reduce((sum, word) => sum + word.text.length, 0)
    layout.forEach((word, i) => {
      const isLast = i === layout.length - 1
      const isMorphing = i >= highlight && frame >= MORPH_START
      const isWritten = frame >= word.at + 1.2
      write(texts.current[i], { display: isWritten && !isMorphing ? 'inline' : 'none' })
      Array.from(texts.current[i]?.children ?? []).forEach((letter, l) => {
        const left = word.left + l * SENTENCE_ADVANCE
        if (i < highlight) shrinking -= 1
        const size = i < highlight ? 1 - between(frame, 178.5 + shrinking * 0.9, 183.5 + shrinking * 0.9) ** 1.6 : 1
        const isDeleted = isLast && frame > DELETE && left + SENTENCE_ADVANCE > cut
        write(letter, {
          transform: move(left + SENTENCE_ADVANCE / 2, 5, size),
          display: isDeleted ? 'none' : 'inline',
        })
      })
      const isOpen = frame >= word.at - 0.9 && frame < word.at + 2
      write(blocks.current[i], { display: isOpen ? 'inline' : 'none' })
      writeEdges(blocks.current[i], [
        lerp(word.left, word.right, easeOut((frame - word.at - 1.2) / 0.8)),
        SENTENCE_TOP,
        lerp(word.left, word.right, easeOut((frame - word.at + 0.9) / 0.9)),
        SENTENCE_BOTTOM,
      ])
    })

    write(selection.current, { display: frame >= SELECT && frame < 165 ? 'inline' : 'none' })
    writeEdges(selection.current, [
      lerp(lastRight + 8, lastLeft - 4, easeOut((frame - SELECT) / 6.7)),
      SENTENCE_TOP,
      cut,
      SENTENCE_BOTTOM,
    ])
    const at = caretX(frame)
    // on its way to the sentence the caret is still the block it was in the wall
    const wide = 1 - between(frame, 115.5, 117)
    writeEdges(caret.current, [at + 4, SENTENCE_TOP - 1, at + lerp(12, 48, wide), SENTENCE_BOTTOM + 1])
    write(caret.current, { opacity: lerp(1, 0.6, wide) })
  })

  const inkOf = (i: number) => (i === highlight ? accent : i === 0 ? '#8a8c92' : '#ffffff')

  return (
    <g ref={root} data-slot="film-sentence">
      <rect ref={wall} width={STAGE.width} height={STAGE.height} fill={INKS.black} />
      <rect ref={band} fill="#050506" />
      <g ref={hatches}>
        <Hatch y={452} width={STAGE.width} height={11} stroke="#2c2e33" />
        <Hatch y={617} width={STAGE.width} height={11} stroke="#2c2e33" />
      </g>
      <g ref={text}>
        <rect ref={selection} fill={accent} />
        {layout.map((word, i) => (
          <g key={i} ref={(element) => void (texts.current[i] = element)} fill={inkOf(i)}>
            {Array.from(word.text, (letter, l) => (
              // drawn around its own middle, so it can shrink in place
              <path
                key={l}
                d={monoPath(letter, { size: SENTENCE_SIZE, y: SENTENCE_BASELINE - 5, align: 'middle' })}
              />
            ))}
          </g>
        ))}
        {layout.map((_, i) => (
          <rect
            key={i}
            ref={(element) => void (blocks.current[i] = element)}
            fill={i === 0 ? '#77797e' : i === highlight ? accent : INKS.white}
          />
        ))}
        <rect ref={caret} fill={accent} />
      </g>
    </g>
  )
}
