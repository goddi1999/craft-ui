import { useId, useState, type ComponentProps } from 'react'

import { cn } from '@/lib/utils'

import { STATUS_SYMBOLS } from './terminal.constants'
import { toneColor } from './terminal.utils'
import { useSpinnerFrame } from './use-spinner-frame'

export type TerminalToolCallStatus = 'running' | 'success' | 'error'

export type TerminalToolCallProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** Tool name, e.g. `search_codebase`. */
  name: string
  /** @default 'success' */
  status?: TerminalToolCallStatus
  /** How long it took, in ms; hidden while running. */
  duration?: number
  /** Arguments, shown when opened. */
  args?: Readonly<Record<string, string>>
  /** What it returned, shown when opened. */
  result?: string
  /** Start opened. @default false */
  defaultOpen?: boolean
}

const TONE = { running: 'cyan', success: 'green', error: 'red' } as const

/** One agent tool call: status, name and time; ▶ opens its arguments and result as a tree. */
export function TerminalToolCall({
  name,
  status = 'success',
  duration,
  args,
  result,
  defaultOpen = false,
  className,
  ...props
}: TerminalToolCallProps) {
  const [open, setOpen] = useState(defaultOpen)
  const detailsId = useId()
  const spinner = useSpinnerFrame('dots', status === 'running')
  const color = toneColor(TONE[status])
  const details = [
    ...Object.entries(args ?? {}).map(([key, value]) => `${key}: ${value}`),
    ...(result ? [`→ ${result}`] : []),
  ]
  const symbol = status === 'running' ? spinner : STATUS_SYMBOLS[status]

  return (
    <div
      data-slot="terminal-tool-call"
      data-status={status}
      className={cn('w-max', className)}
      {...props}
    >
      <div>
        <span aria-hidden className="inline-block w-[1ch]" style={{ color }}>
          {symbol}
        </span>{' '}
        <span className="font-bold" style={{ color }}>
          {name}
        </span>
        <span className="sr-only">{status}</span>
        {duration !== undefined && status !== 'running' ? (
          <span className="text-white/60"> ({duration}ms)</span>
        ) : null}
        {details.length ? (
          <>
            {' '}
            <button
              type="button"
              aria-expanded={open}
              aria-controls={detailsId}
              aria-label={open ? 'Hide details' : 'Show details'}
              onClick={() => setOpen(!open)}
              className="rounded-sm px-0.5 text-white/70 outline-none hover:text-white focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
            >
              {open ? '▼' : '▶'}
            </button>
          </>
        ) : null}
      </div>
      {open ? (
        <div
          id={detailsId}
          className="text-white/60 transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] starting:opacity-0"
        >
          {details.map((line, i) => (
            <div key={i}>
              {'  '}
              <span aria-hidden>{i === details.length - 1 ? '└ ' : '├ '}</span>
              {line}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  )
}
