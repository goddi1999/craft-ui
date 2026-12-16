import type { ReactNode } from 'react'

import type { DrawingView } from '../controller-blueprint.types'
import { type Measure, type Note, VIEW_INFO } from './annotations'
import { BALLOONS, linesOf, measureAt, textWidth } from './layout'
import { VIEWS } from './views.data'

type LinesProps = { view: DrawingView; mesh: boolean }

/** The line work of one view. Outlines are heavy, edges medium and the surface grid faint. */
export function DrawingLines({ view, mesh }: LinesProps) {
  const { outline, edges } = linesOf(view)
  const pen = VIEW_INFO[view].pen * 100
  return (
    <g transform="scale(.01)" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {mesh && VIEWS[view].mesh ? (
        <path data-fade d={VIEWS[view].mesh} stroke="var(--bp-mesh)" strokeWidth={pen * 0.4} />
      ) : null}
      <g stroke="var(--bp-ink)" strokeWidth={pen * 0.6}>
        {edges.map((d, i) => (
          <path key={i} data-draw pathLength={1} d={d} />
        ))}
      </g>
      <g stroke="var(--bp-ink)" strokeWidth={pen}>
        {outline.map((d, i) => (
          <path key={i} data-draw pathLength={1} d={d} />
        ))}
      </g>
    </g>
  )
}

/** Dimensions, labels and part numbers of one view. */
export function DrawingNotes({ view }: { view: DrawingView }) {
  const { measures = [], notes = [], text, pen } = VIEW_INFO[view]
  return (
    <g data-fade stroke="var(--bp-text)" strokeWidth={pen * 0.5} fill="none" fontSize={text}>
      {measures.map((measure) => (
        <MeasureLine
          key={`${measure.side}${measure.level}`}
          view={view}
          measure={measure}
          size={text}
        />
      ))}
      {notes.map((note) => (
        <NoteLabel key={note.text} note={note} size={text} />
      ))}
      {view === 'exploded'
        ? BALLOONS.map((balloon) => <Balloon key={balloon.id} {...balloon} size={text} />)
        : null}
    </g>
  )
}

type LabelProps = {
  x: number
  y: number
  anchor?: 'start' | 'middle' | 'end'
  /** Keeps the lines behind the letters from crossing them. */
  halo?: number
  turned?: boolean
  children: ReactNode
}

export function Label({ x, y, anchor = 'middle', halo = 0, turned = false, children }: LabelProps) {
  return (
    <text
      x={x}
      y={y}
      transform={turned ? `rotate(-90 ${x} ${y})` : undefined}
      textAnchor={anchor}
      dominantBaseline="central"
      fill="var(--bp-text)"
      stroke={halo ? 'var(--bp-paper)' : 'none'}
      strokeWidth={halo}
      strokeLinejoin="round"
      paintOrder="stroke"
    >
      {children}
    </text>
  )
}

function MeasureLine({
  view,
  measure,
  size,
}: {
  view: DrawingView
  measure: Measure
  size: number
}) {
  const { side, from, to, round } = measure
  const at = measureAt(view, measure)
  const across = side === 'top' || side === 'bottom'
  const axis = across ? 0 : 1
  const [a, b] = [from[axis], to[axis]]
  // everything is written for a horizontal line; a vertical one swaps the two coordinates
  const p = (along: number, off: number) => (across ? `${along} ${off}` : `${off} ${along}`)
  const out = (side === 'top' || side === 'left' ? -1 : 1) * size * 0.5
  const tip = size * 0.8
  const length = Math.abs(b - a)
  const value = `${round ? 'ø ' : ''}${Number(length.toFixed(1))}`
  const middle = (a + b) / 2
  const above = at - size * 0.85
  // a short dimension has no room for its number between the arrows
  const roomy = length > textWidth(value, size) * 0.9
  return (
    <>
      <path
        opacity={0.6}
        d={`M${p(a, from[1 - axis])}L${p(a, at + out)}M${p(b, to[1 - axis])}L${p(b, at + out)}`}
      />
      <path d={`M${p(a, at)}L${p(b, at)}`} />
      <path
        fill="var(--bp-text)"
        stroke="none"
        d={`M${p(a, at)}L${p(a + tip, at - tip / 4)}L${p(a + tip, at + tip / 4)}ZM${p(b, at)}L${p(b - tip, at - tip / 4)}L${p(b - tip, at + tip / 4)}Z`}
      />
      <Label
        x={across ? middle : above}
        y={across ? above : middle}
        turned={!across && roomy}
        anchor={!across && !roomy ? 'start' : 'middle'}
      >
        {value}
      </Label>
    </>
  )
}

function NoteLabel({ note: { at, to, anchor, text }, size }: { note: Note; size: number }) {
  if (!to) {
    return (
      <Label x={at[0]} y={at[1]} halo={size * 0.6}>
        {text}
      </Label>
    )
  }
  const away = anchor === 'end' ? -1 : 1
  return (
    <>
      <path d={`M${at.join(' ')}L${to.join(' ')}h${size * 0.8 * away}`} />
      <circle cx={at[0]} cy={at[1]} r={size * 0.18} fill="var(--bp-text)" stroke="none" />
      <Label x={to[0] + size * 1.2 * away} y={to[1]} anchor={anchor}>
        {text}
      </Label>
    </>
  )
}

type BalloonProps = (typeof BALLOONS)[number] & { size: number }

function Balloon({ number, at, x, y, size }: BalloonProps) {
  const away = Math.atan2(at[1] - y, at[0] - x)
  return (
    <>
      <path d={`M${x + Math.cos(away) * size} ${y + Math.sin(away) * size}L${at.join(' ')}`} />
      <circle cx={at[0]} cy={at[1]} r={size * 0.2} fill="var(--bp-accent)" stroke="none" />
      <circle cx={x} cy={y} r={size} fill="var(--bp-paper)" />
      <Label x={x} y={y}>
        {number}
      </Label>
    </>
  )
}
