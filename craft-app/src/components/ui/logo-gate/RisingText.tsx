import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'

import { usePart, write } from '@/components/ui/hello-film'
import { toPieces } from '@/components/ui/text-dna'

import { rise } from './logo-gate.motion'
import { standsOnLine } from './logo-gate.utils'

type RisingTextProps = {
  text: string
  x: number
  y: number
  size: number
  /** Frame of the first letter, frames between two letters, and frames that one letter needs. */
  start: number
  stagger: number
  length: number
  anchor?: 'start' | 'middle'
  weight?: number
}

const FAR = 9999

/** Letters rise one after the other from behind the line they stand on. */
export function RisingText({ text, x, y, size, start, stagger, length, anchor = 'start', weight = 400 }: RisingTextProps) {
  const id = useId()
  const ruler = useRef<SVGTextElement>(null)
  const letters = useRef<SVGGElement>(null)
  const pieces = toPieces(text)
  const [places, setPlaces] = useState<number[]>([])

  const measure = () => {
    const line = ruler.current
    if (!line || !line.getNumberOfChars()) return
    let at = 0
    const next = toPieces(text).map((piece) => {
      // the left edge, also of a joined word that runs from right to left
      const edges = Array.from(piece, (_, i) => line.getExtentOfChar(Math.min(at + i, line.getNumberOfChars() - 1)).x)
      at += piece.length
      return Math.min(...edges)
    })
    setPlaces((old) => (old.length === next.length && old.every((place, i) => place === next[i]) ? old : next))
  }
  useLayoutEffect(measure, [text, x, size, anchor, weight])
  useEffect(() => {
    // the web font may arrive after the first drawing
    let isHere = true
    void document.fonts.ready.then(() => isHere && measure())
    return () => void (isHere = false)
  })

  const root = usePart(start, Infinity, (frame) => {
    pieces.forEach((_, i) => {
      const share = rise(frame, start + i * stagger, length)
      write(letters.current?.children[i]?.firstElementChild, { transform: `translate(0 ${((1 - share) * size * 1.1).toFixed(2)})` })
    })
  })

  return (
    <g ref={root} fontSize={size} fontWeight={weight} letterSpacing={-0.02 * size}>
      <clipPath id={`${id}line`}>
        <rect x={-FAR} y={y - FAR} width={2 * FAR} height={FAR + size * 0.012} />
      </clipPath>
      <clipPath id={`${id}low`}>
        <rect x={-FAR} y={y - FAR} width={2 * FAR} height={FAR + size * 0.26} />
      </clipPath>
      <text ref={ruler} x={x} y={y} textAnchor={anchor} visibility="hidden" style={{ whiteSpace: 'pre' }}>
        {text}
      </text>
      <g ref={letters}>
        {pieces.map((piece, i) => (
          <g key={i} clipPath={`url(#${id}${standsOnLine(piece) ? 'line' : 'low'})`}>
            <text x={places[i] ?? x} y={y}>
              {piece}
            </text>
          </g>
        ))}
      </g>
    </g>
  )
}
