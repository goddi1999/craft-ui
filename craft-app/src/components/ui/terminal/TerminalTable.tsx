import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

import { TERMINAL_BORDERS } from './terminal.constants'
import type { TerminalBorder, TerminalTone } from './terminal.types'
import { rule, toneColor } from './terminal.utils'

export type TerminalTableProps = Omit<ComponentProps<'div'>, 'children'> & {
  columns: readonly string[]
  rows: readonly (readonly string[])[]
  /** @default 'single' */
  border?: TerminalBorder
  /** Header colour. @default 'purple' */
  headerTone?: TerminalTone
  /** Border colour. @default 'muted' */
  borderTone?: TerminalTone
}

/** A table drawn with box characters; columns size to their widest cell. */
export function TerminalTable({
  columns,
  rows,
  border = 'single',
  headerTone = 'purple',
  borderTone = 'muted',
  className,
  ...props
}: TerminalTableProps) {
  const widths = columns.map((column, i) =>
    Math.max(column.length, ...rows.map((row) => (row[i] ?? '').length)),
  )
  const v = TERMINAL_BORDERS[border].v
  const edge = { color: toneColor(borderTone) }

  const line = (cells: readonly string[], header = false) => (
    <>
      {widths.map((width, i) => (
        <span key={i}>
          <span style={edge}>{v}</span>{' '}
          <span
            className={header ? 'font-bold' : undefined}
            style={header ? { color: toneColor(headerTone) } : undefined}
          >
            {(cells[i] ?? '').padEnd(width)}
          </span>{' '}
        </span>
      ))}
      <span style={edge}>{v}</span>
    </>
  )

  return (
    <div data-slot="terminal-table" role="table" className={cn('w-max', className)} {...props}>
      <div aria-hidden style={edge}>
        {rule(widths, border, 'top')}
      </div>
      <div role="row">{line(columns, true)}</div>
      <div aria-hidden style={edge}>
        {rule(widths, border, 'mid')}
      </div>
      {rows.map((row, i) => (
        <div key={i} role="row">
          {line(row)}
        </div>
      ))}
      <div aria-hidden style={edge}>
        {rule(widths, border, 'bottom')}
      </div>
    </div>
  )
}
