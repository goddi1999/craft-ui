import { useReducedMotion } from 'motion/react'
import { Eraser, Play, Repeat2 } from 'lucide-react'
import { useImperativeHandle, type KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import {
  DEFAULT_END,
  DEFAULT_START,
  LINE_MS,
  MAX_ITERATIONS,
  PALETTE_VARS,
} from './for-loop.constants'
import type { ForLoopProps } from './for-loop.types'
import { accentVars, runLoop } from './for-loop.utils'
import { CodeLine, Console, focusRing, Keyword, ValueBadge } from './for-loop-parts'
import { useControlled } from './use-controlled'
import { useLoopPlayback } from './use-loop-playback'

/**
 * A Java for loop you can run. The start and end are badges you retype; Run prints each value
 * of the counter into a terminal, one line at a time, then says where and why the loop stopped.
 */
export function ForLoop({
  start: startProp,
  defaultStart = DEFAULT_START,
  onStartChange,
  end: endProp,
  defaultEnd = DEFAULT_END,
  onEndChange,
  variable = 'i',
  title = 'For loop',
  maxIterations = MAX_ITERATIONS,
  accent = 'darkblue',
  showConsole = true,
  lineNumbers = true,
  command = 'java Main',
  speed = LINE_MS,
  onRun,
  ref,
  className,
  onKeyDown,
  ...props
}: ForLoopProps) {
  const reduced = useReducedMotion() === true
  const playback = useLoopPlayback(speed, reduced)
  const [start, setStart] = useControlled(startProp, defaultStart, onStartChange)
  const [end, setEnd] = useControlled(endProp, defaultEnd, onEndChange)

  const run = () => {
    const result = runLoop(start, end, maxIterations)
    playback.play(result)
    onRun?.(result)
    return result
  }
  useImperativeHandle(ref, () => ({ run, clear: playback.clear }))

  // the old output no longer matches the code
  const change = (set: (value: number) => void) => (value: number) => {
    set(value)
    playback.clear()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      run()
    }
  }

  const v = variable
  return (
    <div
      {...props}
      data-slot="for-loop"
      data-running={playback.running || undefined}
      data-accent={accent}
      onKeyDown={handleKeyDown}
      style={{ ...PALETTE_VARS, ...accentVars(accent), ...props.style }}
      className={cn(
        'flex w-full flex-col gap-3 rounded-3xl border border-(--loop-hairline) bg-(--loop-surface) p-3 text-foreground scheme-light dark:scheme-dark',
        className,
      )}
    >
      <header data-slot="for-loop-header" className="flex items-center gap-2.5 px-1.5 pt-0.5">
        <span className="grid size-8 place-items-center rounded-xl bg-(--loop-accent-tint) text-(--loop-accent-ink)">
          <Repeat2 className="size-4.5" aria-hidden />
        </span>
        <h3 className="text-sm font-semibold">{title}</h3>
        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={playback.clear}
            disabled={!playback.run}
            aria-label="Clear console"
            title="Clear console"
            className={cn(
              'grid size-9 place-items-center rounded-full text-(--loop-muted) transition-[color,background-color,scale] duration-150 hover:bg-(--loop-raised) hover:text-foreground active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40',
              focusRing,
            )}
          >
            <Eraser className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            data-slot="for-loop-run"
            onClick={run}
            title="Run (⌘↵)"
            className={cn(
              'inline-flex h-9 items-center gap-1.5 rounded-full bg-(--loop-accent) px-4 text-sm font-medium text-(--loop-on-accent) transition-[scale,filter] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:brightness-110 active:scale-[0.97]',
              focusRing,
              'focus-visible:ring-offset-2 focus-visible:ring-offset-(--loop-surface)',
            )}
          >
            <Play className="size-3.5 fill-current" aria-hidden />
            {playback.running ? 'Running' : 'Run'}
          </button>
        </div>
      </header>

      <pre
        data-slot="for-loop-code"
        className="overflow-x-auto rounded-2xl bg-(--loop-raised) py-3 font-mono text-xs leading-8 min-[400px]:text-[13px] sm:text-[15px] shadow-[0_0_0_1px_var(--loop-hairline),0_1px_2px_rgb(0_0_0/0.05)]"
      >
        <code>
          <CodeLine number={lineNumbers ? 1 : undefined}>
            <Keyword>for</Keyword> (<Keyword>int</Keyword> {v} ={' '}
            <ValueBadge value={start} onChange={change(setStart)} label={`Start value of ${v}`} />;{' '}
            {v} &lt;{' '}
            <ValueBadge value={end} onChange={change(setEnd)} label={`End value of ${v}`} />; {v}++){' '}
            {'{'}
          </CodeLine>
          <CodeLine number={lineNumbers ? 2 : undefined} active={playback.running}>
            {'    '}System.out.println({v});
            {playback.current !== null ? (
              <span className="ml-3 rounded-md bg-(--loop-accent) px-1.5 py-0.5 text-xs font-semibold text-(--loop-on-accent) tabular-nums">
                {v} = {playback.current}
              </span>
            ) : null}
          </CodeLine>
          <CodeLine number={lineNumbers ? 3 : undefined}>{'}'}</CodeLine>
        </code>
      </pre>

      {showConsole ? (
        <Console
          run={playback.run}
          shown={playback.shown}
          running={playback.running}
          variable={v}
          command={command}
        />
      ) : null}
    </div>
  )
}
