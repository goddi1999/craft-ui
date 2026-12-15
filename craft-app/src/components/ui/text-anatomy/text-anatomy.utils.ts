import type { TextAnatomyPart } from './text-anatomy.types'

export type PartRange = { part: TextAnatomyPart; start: number; end: number }
export type TextChunk = { text: string; start: number; end: number }

/** Where each part sits in the text. A part that is not in it is left out. */
export const toRanges = (text: string, parts: TextAnatomyPart[]): PartRange[] =>
  parts.flatMap((part) => {
    const start = text.indexOf(part.match)
    return start < 0 ? [] : [{ part, start, end: start + part.match.length }]
  })

/** Cuts the text at every edge of every part, so overlapping parts share chunks. */
export const toChunks = (text: string, ranges: PartRange[]): TextChunk[] => {
  const cuts = new Set([0, text.length, ...ranges.flatMap(({ start, end }) => [start, end])])
  const edges = [...cuts].sort((a, b) => a - b)
  return edges.slice(0, -1).map((start, index) => {
    const end = edges[index + 1]
    return { text: text.slice(start, end), start, end }
  })
}
