import { useEffect, useEffectEvent, useRef, type CSSProperties, type KeyboardEvent } from 'react'

import { BuddyAvatar } from '@/components/ui/buddy-avatar'
import { cn } from '@/lib/utils'

import type { SelectFighter, SelectPicks, Side } from './buddy-versus-select.types'
import { describeFighter, ownerOf } from './buddy-versus-select.utils'

const SIDE_KEYS: Record<string, Side> = { '1': 0, '2': 1 }

type SelectRosterProps = {
  roster: readonly SelectFighter[]
  picks: SelectPicks
  turn: Side
  cursor: number
  playerLabels: readonly [string, string]
  /** The colour of each player, once the character is chosen. */
  colors: readonly [string | null, string | null]
  autoFocus: boolean
  onCursorChange: (index: number) => void
  onToggle: (index: number) => void
  onTurnChange: (side: Side) => void
}

/**
 * Everybody as a head, in a grid that is one stop for the Tab key: the arrows move, Enter or the
 * space bar takes the one in focus or gives it back, and 1 and 2 pass the turn.
 */
export function SelectRoster({
  roster,
  picks,
  turn,
  cursor,
  playerLabels,
  colors,
  autoFocus,
  onCursorChange,
  onToggle,
  onTurnChange,
}: SelectRosterProps) {
  const grid = useRef<HTMLDivElement>(null)
  const tiles = useRef<(HTMLButtonElement | null)[]>([])

  const focusFirst = useEffectEvent(() => {
    if (autoFocus) tiles.current[cursor]?.focus({ preventScroll: true })
  })
  useEffect(() => focusFirst(), [])

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const side = SIDE_KEYS[event.key]
    if (side !== undefined) return onTurnChange(side)

    const columns = grid.current
      ? getComputedStyle(grid.current).gridTemplateColumns.split(' ').length
      : 1
    const last = roster.length - 1
    const target = {
      ArrowLeft: cursor - 1,
      ArrowRight: cursor + 1,
      ArrowUp: cursor - columns,
      ArrowDown: cursor + columns,
      Home: 0,
      End: last,
    }[event.key]
    if (target === undefined) return
    event.preventDefault()
    // at an edge it stays where it is
    if (target >= 0 && target <= last) tiles.current[target]?.focus()
  }

  return (
    <div
      ref={grid}
      data-slot="buddy-versus-select-roster"
      role="group"
      aria-label={`Characters. ${playerLabels[turn]} chooses.`}
      onKeyDown={handleKeyDown}
      className="grid grid-cols-[repeat(auto-fill,minmax(3.75rem,1fr))] gap-1"
    >
      {roster.map((fighter, index) => {
        const owner = ownerOf(picks, fighter.id)
        const taken = owner !== null && owner !== turn
        return (
          <button
            key={fighter.id}
            ref={(node) => {
              tiles.current[index] = node
            }}
            type="button"
            tabIndex={index === cursor ? 0 : -1}
            aria-pressed={owner === turn}
            aria-disabled={taken}
            aria-label={`${describeFighter(fighter)}${owner === null ? '' : `, chosen by ${playerLabels[owner]}`}`}
            onClick={() => onToggle(index)}
            onFocus={() => onCursorChange(index)}
            onPointerEnter={(event) => event.pointerType === 'mouse' && onCursorChange(index)}
            style={
              {
                '--side': (owner === null ? null : colors[owner]) ?? 'transparent',
              } as CSSProperties
            }
            className={cn(
              'relative flex min-w-0 flex-col items-center gap-1 rounded-2xl px-1 pt-2 pb-1.5 outline-none',
              'transition-[transform,background-color,box-shadow] duration-150 ease-out active:scale-[0.97]',
              'focus-visible:ring-2 focus-visible:ring-ring',
              index === cursor && 'bg-background shadow-xs',
              taken && 'cursor-not-allowed',
            )}
          >
            <BuddyAvatar
              label=""
              size="md"
              color={fighter.color}
              skin={fighter.skin}
              expression={fighter.expression}
              className={cn(
                'outline-2 outline-offset-2 outline-(--side) transition-[outline-color,opacity] duration-200',
                taken && 'opacity-60',
              )}
            />
            <span className="max-w-full truncate text-[0.6875rem] leading-tight text-muted-foreground">
              {fighter.name}
            </span>
            {owner === null ? null : (
              <span
                aria-hidden
                className="absolute top-1 right-1.5 grid size-4 place-items-center rounded-full bg-(--side) text-[0.625rem] font-semibold text-neutral-950"
              >
                {owner + 1}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
