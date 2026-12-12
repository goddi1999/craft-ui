import type { ComponentProps } from 'react'

import { cn } from '@/lib/utils'

import type { TerminalSpinnerType, TerminalTone } from './terminal.types'
import { toneColor } from './terminal.utils'
import { useSpinnerFrame } from './use-spinner-frame'

export type TerminalSpinnerProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** Text after the spinner, e.g. `Loading components...`. */
  label?: string
  /** @default 'dots' */
  type?: TerminalSpinnerType
  /** Spinner colour. @default 'cyan' */
  tone?: TerminalTone
}

/** A spinner made of text frames, like Ink's. */
export function TerminalSpinner({
  label,
  type = 'dots',
  tone = 'cyan',
  className,
  ...props
}: TerminalSpinnerProps) {
  const frame = useSpinnerFrame(type)
  return (
    <div data-slot="terminal-spinner" role="status" className={cn('w-max', className)} {...props}>
      <span aria-hidden className="inline-block w-[1ch]" style={{ color: toneColor(tone) }}>
        {frame}
      </span>
      {label ? ` ${label}` : null}
    </div>
  )
}
