import { cn } from '@/lib/utils'

import { MOTION } from './text-anatomy.constants'
import type { TextAnatomyPart } from './text-anatomy.types'
import type { PartRange } from './text-anatomy.utils'

type AnatomyChunkProps = {
  text: string
  state: 'idle' | 'lit' | 'dim'
}

/** A run of letters drawn twice: plain, and in the accent gradient that fades in over it. */
export function AnatomyChunk({ text, state }: AnatomyChunkProps) {
  return (
    <span data-slot="text-anatomy-chunk" data-state={state} className="relative inline-block">
      <span
        className={cn(
          'transition-opacity',
          MOTION,
          state === 'dim' && 'opacity-20',
          state === 'lit' && 'opacity-0',
        )}
      >
        {text}
      </span>
      <span
        className={cn(
          'absolute -inset-y-[0.2em] inset-x-0 bg-linear-to-b from-(--anatomy-from) to-(--anatomy-to) bg-clip-text py-[0.2em] text-transparent transition-opacity',
          MOTION,
          state !== 'lit' && 'opacity-0',
        )}
      >
        {text}
      </span>
    </span>
  )
}

type AnatomyBracketProps = {
  text: string
  range: PartRange
  active: boolean
}

/**
 * The dashed bracket and label under one part. An invisible copy of the text in front of it
 * puts it in the right place, so nothing has to be measured.
 */
export function AnatomyBracket({ text, range, active }: AnatomyBracketProps) {
  return (
    <span
      data-slot="text-anatomy-bracket"
      data-active={active || undefined}
      className="pointer-events-none absolute inset-0"
    >
      <span className="invisible">{text.slice(0, range.start)}</span>
      <span className="relative">
        <span className="invisible">{text.slice(range.start, range.end)}</span>
        <span
          className={cn(
            'absolute -inset-x-1 top-full -mt-[0.3em] flex flex-col items-center transition-[opacity,transform]',
            MOTION,
            !active && '-translate-y-[0.35em] opacity-0',
          )}
        >
          <span className="h-[0.3em] w-full border border-t-0 border-dashed border-foreground/25" />
          <span className="mt-1.5 text-xs font-medium tracking-normal text-muted-foreground">
            {range.part.label}
          </span>
        </span>
      </span>
    </span>
  )
}

type AnatomyIconProps = {
  part: TextAnatomyPart
  state: 'idle' | 'lit' | 'dim'
  onEnter: () => void
  onLeave: () => void
  onClick: () => void
}

export function AnatomyIcon({ part, state, onEnter, onLeave, onClick }: AnatomyIconProps) {
  const Icon = part.icon
  return (
    <button
      type="button"
      data-slot="text-anatomy-icon"
      data-state={state}
      aria-label={`${part.label}: ${part.match}`}
      onPointerEnter={onEnter}
      onFocus={onEnter}
      onBlur={onLeave}
      onClick={onClick}
      className="rounded-md p-2.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Icon
        aria-hidden
        className={cn(
          'size-4.5 transition-[opacity,transform]',
          MOTION,
          state === 'idle' && 'opacity-60',
          state === 'dim' && 'opacity-25',
          state === 'lit' && '-translate-y-1',
        )}
      />
    </button>
  )
}
