import { cn } from '@/lib/utils'

import { EASE } from './agent-studio.constants'

type AgentEdgePathProps = {
  id: string
  d: string
  selected: boolean
  readOnly: boolean
  entering: boolean
}

/** One connection: a thin grey curve with a wide invisible stroke to catch the pointer. */
export function AgentEdgePath({ id, d, selected, readOnly, entering }: AgentEdgePathProps) {
  return (
    <g
      data-edge-id={id}
      className={cn(
        'group',
        entering && 'animate-in fade-in duration-150 motion-reduce:animate-none',
      )}
    >
      <path
        d={d}
        fill="none"
        stroke="transparent"
        strokeWidth={14}
        className={cn(!readOnly && 'cursor-pointer')}
      />
      <path
        d={d}
        fill="none"
        strokeWidth={1.5}
        strokeLinecap="round"
        className={cn(
          'pointer-events-none transition-[stroke] duration-150 motion-reduce:transition-none',
          EASE,
          selected
            ? 'stroke-[#6b8cff]'
            : 'stroke-[#c4c4c8] group-hover:stroke-[#8e8e94] dark:stroke-[#3f3f46] dark:group-hover:stroke-[#71717a]',
        )}
      />
    </g>
  )
}
