import type { CSSProperties } from 'react'

import { AGENT_NODE_KINDS, type AgentNode } from '@/components/ui/agent-studio'
import { cn } from '@/lib/utils'

import { CARD, LIFT, PLATE_GAP, ROWS } from './node-tree.constants'
import { cardHeight, rowsOf } from './node-tree.layout'
import type { NodeStatus } from './node-tree.types'

type TreeCardProps = {
  node: AgentNode
  status: NodeStatus
  /** The way out the run took, on a card with conditions. */
  takenPort?: string
  focused: boolean
  onSelect: (nodeId: string) => void
}

const SOLID = 'transform-3d'
const RISE =
  'transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none'
const TINT = 'transition-colors duration-300 ease-out'
const LAYER = 'absolute inset-0 rounded-[22px]'
const PLATES = [3, 2, 1] as const

/**
 * A card with a body: a few plates under its face give it an edge, and a shadow stays on the
 * floor. Waiting, it lies flat and grey; reached by the run it rises and turns white.
 */
export function TreeCard({ node, status, takenPort, focused, onSelect }: TreeCardProps) {
  const { icon: Icon, label, tint } = AGENT_NODE_KINDS[node.kind]
  const rows = rowsOf(node)
  const waiting = status === 'waiting'

  return (
    <div
      data-node-id={node.id}
      data-status={status}
      className={cn('absolute', SOLID)}
      style={
        {
          left: node.position.x,
          top: node.position.y,
          height: cardHeight(node),
          width: rows.length > 0 ? ROWS.width : undefined,
          minWidth: CARD.minWidth,
          '--in': 1,
        } as CSSProperties
      }
    >
      <div aria-hidden className="absolute inset-0 opacity-(--in)">
        <div
          className={cn(
            'absolute inset-1 translate-y-2 rounded-[22px] bg-black/25 blur-lg transition-opacity duration-300 dark:bg-black/70',
            waiting && 'opacity-0',
            status === 'done' && 'opacity-50',
          )}
        />
      </div>

      <div data-flight className={cn('h-full', SOLID)}>
        <div
          className={cn('relative h-full', SOLID, RISE)}
          style={{ transform: `translateZ(${LIFT[status]}px)` }}
        >
          {PLATES.map((plate) => (
            <div
              key={plate}
              aria-hidden
              className={cn(
                LAYER,
                RISE,
                'bg-[#d9d9de] opacity-(--in) dark:bg-[#3c3c42]',
                status === 'active' &&
                  'bg-[color-mix(in_oklab,var(--tree-active)_85%,black)] dark:bg-[color-mix(in_oklab,var(--tree-active)_85%,black)]',
              )}
              style={{ transform: `translateZ(${waiting ? 0 : -plate * PLATE_GAP}px)` }}
            />
          ))}
          <div
            className={cn(
              'relative flex h-full flex-col rounded-[22px] border-[3px] opacity-(--in)',
              TINT,
              waiting
                ? 'border-black/[0.025] bg-[#efeff0] dark:border-white/[0.04] dark:bg-[#18181b]'
                : 'border-[var(--tree-border,#fff)] bg-white dark:border-[var(--tree-border,#29292d)] dark:bg-[#29292d]',
              status === 'active' && 'border-(--tree-active) dark:border-(--tree-active)',
            )}
            style={{ transform: 'translateZ(0.5px)' }}
          >
            <div
              className="flex shrink-0 items-center gap-3 px-3"
              style={{ height: CARD.height - 6 }}
            >
              <span
                className={cn(
                  'grid size-11 shrink-0 place-items-center rounded-[14px]',
                  TINT,
                  waiting
                    ? 'bg-[#e4e4e6] text-[#3a3a3e] dark:bg-[#26262a] dark:text-[#a5a5ab]'
                    : tint,
                )}
              >
                <Icon aria-hidden className="size-[18px]" strokeWidth={1.75} />
              </span>
              <span className="flex flex-col pr-3 whitespace-nowrap">
                <span
                  className={cn(
                    'text-base leading-5 font-medium',
                    TINT,
                    waiting
                      ? 'text-[#4b4b50] dark:text-[#a5a5ab]'
                      : 'text-[#1d1d1f] dark:text-[#f0f0f2]',
                  )}
                >
                  {node.title}
                </span>
                {node.subtitle ? (
                  <span className="text-sm leading-5 text-[#77777d] dark:text-[#8f8f97]">
                    {node.subtitle}
                  </span>
                ) : null}
              </span>
            </div>
            {rows.map(({ port, label: rowLabel }) => (
              <div
                key={port}
                className={cn(
                  'flex shrink-0 items-center justify-end px-5 text-[15px]',
                  TINT,
                  port === takenPort
                    ? 'text-[#1d1d1f] dark:text-[#f0f0f2]'
                    : 'text-[#77777d] dark:text-[#8f8f97]',
                )}
                style={{ height: ROWS.row }}
              >
                <span className="truncate">{rowLabel}</span>
              </div>
            ))}
          </div>
          <button
            type="button"
            data-tree-card
            aria-pressed={focused}
            aria-label={`${node.title}, ${label}, ${focused ? 'zoom out' : 'zoom in'}`}
            onClick={() => onSelect(node.id)}
            className={cn(
              LAYER,
              'outline-none focus-visible:ring-3 focus-visible:ring-ring',
              focused ? 'cursor-zoom-out' : 'cursor-zoom-in',
            )}
            style={{ transform: 'translateZ(1px)' }}
          />
        </div>
      </div>
    </div>
  )
}
