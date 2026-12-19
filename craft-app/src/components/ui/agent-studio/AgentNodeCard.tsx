import { useLayoutEffect, useRef, type CSSProperties, type KeyboardEvent } from 'react'

import { cn } from '@/lib/utils'

import { EASE, FADE, KIND, NODE, PORT, ROWS } from './agent-studio.constants'
import type { AgentNode, AgentSize } from './agent-studio.types'
import { hasInput, hasRows, outputPorts, portOffset } from './agent-studio.utils'

type AgentNodeCardProps = {
  node: AgentNode
  selected: boolean
  /** Wears the ring because it is running, not because it was picked. */
  active: boolean
  dragging: boolean
  /** Fades in: it was added after the first render. */
  entering: boolean
  /** Ports that already have an edge keep their dot hidden until hovered. */
  connectedPorts: Set<string>
  /** While an edge is being drawn, this card can take it. */
  droppable: boolean
  readOnly: boolean
  onSize: (id: string, size: AgentSize) => void
  onSelect: (id: string, additive: boolean) => void
}

/** A white card on the canvas: a tinted icon, a title and, for a branch, one row per port. */
export function AgentNodeCard({
  node,
  selected,
  active,
  dragging,
  entering,
  connectedPorts,
  droppable,
  readOnly,
  onSize,
  onSelect,
}: AgentNodeCardProps) {
  const card = useRef<HTMLDivElement>(null)
  const { icon: Icon, label, tint } = KIND[node.kind]
  const ports = outputPorts(node)
  const rows = hasRows(node)

  // edges meet the card at its measured edge, whatever the title's width
  useLayoutEffect(() => {
    const element = card.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      onSize(node.id, { width: Math.round(width), height: Math.round(height) })
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [node.id, onSize])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelect(node.id, event.shiftKey)
    }
  }

  return (
    <div
      data-node-id={node.id}
      data-droppable={droppable || undefined}
      role="button"
      tabIndex={0}
      aria-label={`${node.title}, ${label}`}
      aria-pressed={selected}
      onKeyDown={handleKeyDown}
      onFocus={(event) => {
        // tabbing onto a card picks it, so Backspace and the arrows know what to act on
        if (event.target === event.currentTarget && !selected) onSelect(node.id, false)
      }}
      className={cn(
        'group absolute top-0 left-0 outline-none select-none',
        entering && 'animate-in fade-in zoom-in-95 duration-200 motion-reduce:animate-none',
      )}
      style={{ transform: `translate(${node.position.x}px, ${node.position.y}px)` }}
    >
      <div
        ref={card}
        data-dragging={dragging || undefined}
        className={cn(
          'relative rounded-2xl bg-white text-[#1d1d1f] dark:bg-[#222225] dark:text-[#f0f0f2]',
          'shadow-[0_0_0_1px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.05)] dark:shadow-[0_0_0_1px_rgba(255,255,255,0.06)]',
          `transition-[scale] duration-150 ${EASE} motion-reduce:transition-none`,
          !readOnly &&
            'cursor-grab active:scale-[0.98] data-dragging:scale-[0.98] data-dragging:cursor-grabbing',
          rows ? 'w-(--rows-width)' : 'min-w-(--node-min-width)',
        )}
        style={
          {
            '--rows-width': `${ROWS.width}px`,
            '--node-min-width': `${NODE.minWidth}px`,
          } as CSSProperties
        }
      >
        {/* the lift on hover, as a layer so only its opacity animates */}
        <div
          aria-hidden
          className={cn(
            'pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100',
            'shadow-[0_6px_16px_-6px_rgba(0,0,0,0.14),0_2px_4px_rgba(0,0,0,0.04)] dark:shadow-[0_6px_16px_-6px_rgba(0,0,0,0.6)]',
            FADE,
          )}
        />
        {/* the ring: picked, running, or ready to take the edge being drawn */}
        <div
          aria-hidden
          className={cn(
            'pointer-events-none absolute -inset-0.5 rounded-[18px] border-2 border-[#6b8cff] opacity-0',
            'shadow-[0_0_0_4px_rgba(107,140,255,0.16)] group-focus-visible:opacity-100',
            (selected || active || droppable) && 'opacity-100',
            FADE,
          )}
        />

        <div
          className={cn('flex items-center gap-3 px-3.5', rows ? 'h-(--header)' : 'h-(--height)')}
          style={
            { '--header': `${ROWS.header}px`, '--height': `${NODE.height}px` } as CSSProperties
          }
        >
          <span className={cn('grid size-9 shrink-0 place-items-center rounded-[10px]', tint)}>
            <Icon className="size-4" strokeWidth={1.75} />
          </span>
          <span className="flex min-w-0 flex-col pr-1">
            <span className="truncate text-[15px] leading-5 font-medium">{node.title}</span>
            {node.subtitle && (
              <span className="truncate text-[13px] leading-4 text-[#8a8a90] dark:text-[#8b8b93]">
                {node.subtitle}
              </span>
            )}
          </span>
        </div>

        {rows && (
          <div className="flex flex-col px-3" style={{ gap: ROWS.gap, paddingBottom: ROWS.bottom }}>
            {ports.map((port) => (
              <div
                key={port.id}
                className={cn(
                  'flex items-center rounded-lg bg-[#f4f4f5] px-3 text-[13px] text-[#8a8a90] dark:bg-[#2c2c30] dark:text-[#8b8b93]',
                  port.id === 'else' || port.id === 'fail' ? 'justify-end' : 'tracking-[0.005em]',
                )}
                style={{ height: ROWS.row }}
              >
                <span className="truncate">{port.label}</span>
              </div>
            ))}
          </div>
        )}

        {hasInput(node) && (
          <span
            aria-hidden
            className={cn(
              'absolute left-0 -translate-x-1/2 -translate-y-1/2 group-hover:opacity-100',
              PORT,
              FADE,
              droppable ? 'opacity-100' : 'opacity-0',
            )}
            style={{ top: rows ? ROWS.header / 2 : NODE.height / 2 }}
          />
        )}
        {ports.map((port, index) => (
          <button
            key={port.id}
            type="button"
            data-port={port.id}
            tabIndex={-1}
            aria-label={`Connect from ${port.label ?? node.title}`}
            disabled={readOnly}
            className={cn(
              'absolute right-0 grid size-6 translate-x-1/2 -translate-y-1/2 cursor-crosshair place-items-center',
              'disabled:cursor-default',
            )}
            style={{ top: portOffset(node, index) }}
          >
            <span
              className={cn(
                PORT,
                'transition-[opacity,scale] duration-150 motion-reduce:transition-none',
                EASE,
                'group-hover:opacity-100 hover:scale-125',
                connectedPorts.has(port.id) ? 'opacity-0' : 'opacity-100',
              )}
            />
          </button>
        ))}
      </div>
    </div>
  )
}
