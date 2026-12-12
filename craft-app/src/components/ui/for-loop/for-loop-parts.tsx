import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

import type { ForLoopRun } from './for-loop.types'
import { parseWhole } from './for-loop.utils'

export const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-(--loop-accent-ink)'

export function Keyword({ children }: { children: ReactNode }) {
  return <b className="font-bold text-(--loop-accent-ink)">{children}</b>
}

/**
 * A number in the code you can retype. Enter or leaving it keeps the new value; Escape, or
 * anything that is not a whole number, puts the old one back. Up and down step it by 1, with
 * Shift by 10.
 */
export function ValueBadge({
  value,
  onChange,
  label,
}: {
  value: number
  onChange: (value: number) => void
  label: string
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const text = draft ?? String(value)
  const invalid = draft !== null && parseWhole(draft) === null

  const commit = () => {
    const next = draft === null ? null : parseWhole(draft)
    if (next !== null && next !== value) onChange(next)
    setDraft(null)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      commit()
      event.currentTarget.blur()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setDraft(null)
      event.currentTarget.blur()
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault()
      const step = (event.key === 'ArrowUp' ? 1 : -1) * (event.shiftKey ? 10 : 1)
      setDraft(null)
      onChange((parseWhole(text) ?? value) + step)
    }
  }

  return (
    <input
      data-slot="for-loop-badge"
      type="text"
      inputMode="numeric"
      aria-label={label}
      aria-invalid={invalid || undefined}
      value={text}
      onChange={(event) => setDraft(event.target.value)}
      onFocus={(event) => event.currentTarget.select()}
      onBlur={commit}
      onKeyDown={handleKeyDown}
      spellCheck={false}
      autoComplete="off"
      style={{ width: `${Math.max(text.length, 1) + 1.2}ch` }}
      className={cn(
        'mx-px inline-block h-[1.6em] sm:mx-0.5 rounded-md bg-(--loop-accent-tint) text-center font-semibold text-(--loop-accent-ink) tabular-nums',
        'cursor-text shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--loop-accent-ink)_25%,transparent)] transition-shadow duration-150',
        'hover:shadow-[inset_0_0_0_1px_var(--loop-accent-ink)]',
        focusRing,
        'focus-visible:ring-offset-1 focus-visible:ring-offset-(--loop-raised)',
        invalid && 'text-(--loop-wrong) shadow-[inset_0_0_0_1px_var(--loop-wrong)]',
      )}
    />
  )
}

/** One line of the source, with its number in the gutter. */
export function CodeLine({
  number,
  active = false,
  children,
}: {
  number?: number
  active?: boolean
  children: ReactNode
}) {
  return (
    <div
      data-slot="for-loop-line"
      data-active={active || undefined}
      className="relative flex items-center gap-3 rounded-md px-2 sm:gap-4 sm:px-3 transition-colors duration-150 data-active:bg-(--loop-accent-tint)"
    >
      {number === undefined ? null : (
        <span aria-hidden className="w-4 shrink-0 text-right text-(--loop-muted) select-none">
          {number}
        </span>
      )}
      <span className="min-w-0 whitespace-pre">{children}</span>
    </div>
  )
}

/** A terminal that prints the run line by line and ends on why the loop stopped. */
export function Console({
  run,
  shown,
  running,
  variable,
  command,
}: {
  run: ForLoopRun | null
  shown: number
  running: boolean
  variable: string
  command: string
}) {
  const body = useRef<HTMLDivElement>(null)

  // follow the newest line
  useEffect(() => {
    const node = body.current
    if (node) node.scrollTop = node.scrollHeight
  }, [shown, running])

  const done = run !== null && !running
  return (
    <div
      data-slot="for-loop-console"
      data-state={running ? 'running' : run ? 'done' : 'idle'}
      className="overflow-hidden rounded-2xl bg-[#111214] font-mono text-[13px] leading-6 text-[#E6E6E6] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.06)]"
    >
      <div className="flex items-center gap-2 border-b border-white/[0.06] px-4 py-2 text-[11px] tracking-wide text-white/45 uppercase">
        <span
          aria-hidden
          className="size-1.5 rounded-full bg-white/25 data-running:bg-(--loop-accent-console)"
          data-running={running || undefined}
        />
        Console
      </div>
      <div
        ref={body}
        role="log"
        aria-live="polite"
        aria-label="Console output"
        className="max-h-56 min-h-28 overflow-y-auto px-4 py-3"
      >
        {run === null ? (
          <p className="text-white/35">Press Run to see what the loop prints.</p>
        ) : (
          <>
            <p className="text-white/40">
              <span className="text-(--loop-accent-console)">$</span> {command}
            </p>
            {run.lines.slice(0, shown).map((line, index) => (
              <p
                key={index}
                className="tabular-nums transition-[opacity,translate] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-1 starting:opacity-0 motion-reduce:transition-none"
              >
                {line}
              </p>
            ))}
            {running ? (
              <span
                aria-hidden
                className="inline-block h-4 w-2 translate-y-0.5 animate-pulse bg-white/70"
              />
            ) : null}
            {done ? (
              <p className="mt-2 border-t border-white/[0.06] pt-2 text-white/45 transition-opacity duration-200 starting:opacity-0">
                {run.capped
                  ? `Stopped after ${run.lines.length} lines; the loop would run ${run.count} times.`
                  : `Loop ended: ${variable} = ${run.stop}, and ${run.stop} < ${run.end} is false. ${run.count} ${run.count === 1 ? 'line' : 'lines'}.`}
              </p>
            ) : null}
          </>
        )}
      </div>
    </div>
  )
}
