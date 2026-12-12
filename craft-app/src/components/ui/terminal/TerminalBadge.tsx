import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

import type { TerminalBorder, TerminalTone } from './terminal.types'
import { frame, toneColor } from './terminal.utils'

export type TerminalBadgeVariant = 'box' | 'bracket' | 'dot'

export type TerminalBadgeProps = Omit<ComponentProps<'span'>, 'children'> & {
  label: string
  /** @default 'green' */
  tone?: TerminalTone
  /** A drawn box, `[ label ]`, or `● label`. @default 'box' */
  variant?: TerminalBadgeVariant
  /** Box characters for the `box` variant. @default 'single' */
  border?: TerminalBorder
}

/** A status label in characters only. */
export function TerminalBadge({
  label,
  tone = 'green',
  variant = 'box',
  border = 'single',
  className,
  style,
  ...props
}: TerminalBadgeProps) {
  const box = frame([label], label.length + 4, border)
  return (
    <span
      data-slot="terminal-badge"
      data-variant={variant}
      className={cn('inline-block align-top', className)}
      style={{ color: toneColor(tone), ...style }}
      {...props}
    >
      {variant === 'box' ? (
        <>
          <span aria-hidden className="block">
            {box.top}
          </span>
          <span className="block">
            <span aria-hidden>{box.side} </span>
            {label}
            <span aria-hidden> {box.side}</span>
          </span>
          <span aria-hidden className="block">
            {box.bottom}
          </span>
        </>
      ) : variant === 'bracket' ? (
        <>
          <span aria-hidden>[ </span>
          {label}
          <span aria-hidden> ]</span>
        </>
      ) : (
        <>
          <span aria-hidden>● </span>
          {label}
        </>
      )}
    </span>
  )
}
