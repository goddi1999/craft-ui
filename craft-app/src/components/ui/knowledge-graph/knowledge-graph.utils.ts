import { FileText } from 'lucide-react'

import { PALETTE, type PaletteColor } from '@/lib/colors'

import { COLOR_ORDER, DEFAULT_KIND, FOCUS_R, LABEL, NODE_R } from './knowledge-graph.constants'
import type { NodeBox } from './force-sim'
import type { KnowledgeGraphNote, KnowledgeGraphProps, NoteLook } from './knowledge-graph.types'

export const kindOf = (note: KnowledgeGraphNote) => note.kind ?? DEFAULT_KIND

/** Deals the colours nobody chose yet, in order, and starts again when all are used. */
function colorDealer(chosen: readonly (PaletteColor | undefined)[]) {
  const free = COLOR_ORDER.filter((name) => !chosen.includes(name))
  const pool = free.length ? free : COLOR_ORDER
  let next = 0
  return () => pool[next++ % pool.length]
}

/** The colour and icon of every note: its own, else its kind's, else the next free colour. */
export function noteLooks(
  notes: readonly KnowledgeGraphNote[],
  kinds: NonNullable<KnowledgeGraphProps['kinds']>,
  colorBy: NonNullable<KnowledgeGraphProps['colorBy']>,
) {
  const perNote = colorBy === 'note'
  const own = notes.map((note) => note.color)
  const deal = colorDealer(
    perNote ? own : [...own, ...Object.values(kinds).map((kind) => kind.color)],
  )
  const byKind = new Map<string, PaletteColor>()
  const looks = new Map<string, NoteLook>()
  for (const note of notes) {
    const kind = kindOf(note)
    if (!perNote && !byKind.has(kind)) byKind.set(kind, kinds[kind]?.color ?? deal())
    const name = note.color ?? byKind.get(kind) ?? deal()
    looks.set(note.id, { color: PALETTE[name], icon: note.icon ?? kinds[kind]?.icon ?? FileText })
  }
  return looks
}

/** The space a note takes around its centre, so that no node covers another one's name. */
export function nodeBox(title: string, isFocus: boolean, named: boolean): NodeBox {
  const r = isFocus ? FOCUS_R : NODE_R
  if (!named) return { half: r, top: r, bottom: r }
  const size = isFocus ? LABEL.focusSize : LABEL.size
  const lines = labelLines(title)
  const longest = Math.max(...lines.map((line) => line.length))
  return {
    half: Math.max(r, (longest * size * LABEL.charWidth) / 2),
    top: r,
    bottom: r + LABEL.gap + lines.length * size * LABEL.lineHeight,
  }
}

/** Splits a title into at most two centred lines for the label under a node. */
export function labelLines(title: string, max = 20) {
  if (title.length <= max) return [title]
  const words = title.split(' ')
  let first = ''
  let index = 0
  while (index < words.length && `${first} ${words[index]}`.trim().length <= max) {
    first = `${first} ${words[index]}`.trim()
    index++
  }
  if (!first) return [title]
  return [first, words.slice(index).join(' ')]
}
