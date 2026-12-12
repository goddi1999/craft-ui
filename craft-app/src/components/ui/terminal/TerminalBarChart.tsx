import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

import { TERMINAL_BARS } from './terminal.constants'
import type { TerminalBarDatum, TerminalBarStyle, TerminalTone } from './terminal.types'
import { filledCells, toneColor } from './terminal.utils'

export type TerminalBarChartProps = Omit<ComponentProps<'div'>, 'children' | 'title'> & {
  data: readonly TerminalBarDatum[]
  title?: string
  /** Value of a full bar. @default the largest value */
  max?: number
  /** Bar length in columns. @default 24 */
  width?: number
  /** @default 'block' */
  barStyle?: TerminalBarStyle
  /** @default 'purple' */
  tone?: TerminalTone
}

/** Horizontal bars made of characters: label, filled cells, empty track, value. */
export function TerminalBarChart({
  data,
  title,
  max,
  width = 24,
  barStyle = 'block',
  tone = 'purple',
  className,
  ...props
}: TerminalBarChartProps) {
  const { fill, track } = TERMINAL_BARS[barStyle]
  const top = max ?? Math.max(0, ...data.map((item) => item.value))
  const labelWidth = Math.max(0, ...data.map((item) => item.label.length))
  const valueWidth = Math.max(0, ...data.map((item) => String(item.value).length))
  const color = toneColor(tone)

  return (
    <div data-slot="terminal-bar-chart" className={cn('w-max', className)} {...props}>
      {title ? (
        <div className="font-bold" style={{ color }}>
          {title}
        </div>
      ) : null}
      {data.map((item) => {
        const filled = filledCells(item.value, top, width)
        return (
          <div key={item.label} aria-label={`${item.label}: ${item.value}`}>
            {item.label.padEnd(labelWidth)}{' '}
            <span aria-hidden style={{ color }}>
              {fill.repeat(filled)}
              <span className="opacity-40">{track.repeat(width - filled)}</span>
            </span>{' '}
            <span className="text-white/60">{String(item.value).padStart(valueWidth)}</span>
          </div>
        )
      })}
    </div>
  )
}
