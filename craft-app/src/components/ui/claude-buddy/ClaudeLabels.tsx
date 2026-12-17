import type { Ref } from 'react'

import { cn } from '@/lib/utils'

import { PART_LABELS } from './claude-buddy.constants'

type BuddyLabelsProps = {
  shown: boolean
  /** The stage moves the far end of each line, in the order of `PART_LABELS`. */
  linesRef: Ref<SVGSVGElement>
}

/** Names the shapes of the blueprint, each with a line to its place on the model. */
export const ClaudeLabels = ({ shown, linesRef }: BuddyLabelsProps) => (
  <div
    aria-hidden
    className={cn(
      'pointer-events-none absolute inset-0 hidden text-(--claude-ink) transition-opacity duration-200 ease-out @lg:block',
      shown ? 'opacity-100 delay-700' : 'opacity-0',
    )}
  >
    <svg ref={linesRef} className="absolute inset-0 size-full">
      {PART_LABELS.map(({ part, side, y }) => (
        <line
          key={part}
          x1={side === 'left' ? '22%' : '78%'}
          y1={`${y}%`}
          stroke="currentColor"
          strokeOpacity={0.55}
        />
      ))}
    </svg>
    {PART_LABELS.map(({ part, name, shape, side, y }) => (
      <p
        key={part}
        style={{ top: `${y}%` }}
        className={cn(
          'absolute w-[20%] -translate-y-1/2 text-xs leading-tight',
          side === 'left' ? 'left-[1%] text-right' : 'right-[1%]',
        )}
      >
        <span className="block font-medium">{name}</span>
        <span className="font-mono text-[0.6875rem] opacity-70">{shape}</span>
      </p>
    ))}
  </div>
)
