import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

import { STATUS_SYMBOLS, STATUS_TONES } from './terminal.constants'
import type { TerminalBorder, TerminalStatus } from './terminal.types'
import { frame, toneColor, wrapText } from './terminal.utils'

export type TerminalAlertProps = Omit<ComponentProps<'div'>, 'children' | 'title'> & {
  title: string
  message?: string
  /** Colour and symbol: ✓ i ! ✗. @default 'info' */
  status?: TerminalStatus
  /** @default 'rounded' */
  border?: TerminalBorder
  /** Box width in columns; the message wraps inside. @default 44 */
  width?: number
}

/** A boxed message with a status symbol and a coloured title. */
export function TerminalAlert({
  title,
  message,
  status = 'info',
  border = 'rounded',
  width = 44,
  className,
  ...props
}: TerminalAlertProps) {
  const color = toneColor(STATUS_TONES[status])
  const heading = `${STATUS_SYMBOLS[status]} ${title}`
  const body = message ? wrapText(message, width - 4) : []
  const box = frame([heading, ...body], width, border)

  return (
    <div
      data-slot="terminal-alert"
      data-status={status}
      role={status === 'error' ? 'alert' : 'status'}
      className={cn('w-max', className)}
      {...props}
    >
      <div aria-hidden style={{ color }}>
        {box.top}
      </div>
      {box.rows.map((row, i) => (
        <div key={i}>
          <span aria-hidden style={{ color }}>
            {box.side}{' '}
          </span>
          <span
            className={i === 0 ? 'font-bold' : undefined}
            style={i === 0 ? { color } : undefined}
          >
            {row}
          </span>
          <span aria-hidden style={{ color }}>
            {' '}
            {box.side}
          </span>
        </div>
      ))}
      <div aria-hidden style={{ color }}>
        {box.bottom}
      </div>
    </div>
  )
}
