import { useReducedMotion } from 'motion/react'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

import {
  DEFAULT_MAX_PARTNERS,
  PLAYER_LABELS,
  SELECT_POSES,
  SELECT_STATS,
} from './buddy-versus-select.constants'
import type { BuddyVersusSelectProps, SelectSide, Side } from './buddy-versus-select.types'
import { colorOf, formatStat, ownerOf, statMaxima } from './buddy-versus-select.utils'
import { SelectRoster } from './SelectRoster'
import { StagePanel } from './StagePanel'
import { TeamSheet } from './TeamSheet'
import { useVersusSelect } from './use-versus-select'
import { VersusMark } from './VersusMark'

const SIDES = [0, 1] as const
const KEY = 'rounded-md border bg-background px-1 font-sans text-[0.6875rem] text-foreground'

/**
 * The screen before a match. Two players each choose a character from the roster, which then
 * stands in its panel in 3D, in a pose of their choice, and may add partners, shown as heads.
 * The VS between them takes the colours of the two hats and lands when the match begins.
 */
export function BuddyVersusSelect({
  roster,
  defaultPicks,
  maxPartners = DEFAULT_MAX_PARTNERS,
  poses = SELECT_POSES,
  playerLabels = PLAYER_LABELS,
  autoFocus = false,
  onPicksChange,
  onStart,
  className,
  ...props
}: BuddyVersusSelectProps) {
  const reduced = useReducedMotion() === true
  const select = useVersusSelect({
    roster,
    defaultPicks,
    maxPartners,
    poses,
    onPicksChange,
    onStart,
  })
  const { teams, turn, cursor, phase } = select
  const choosing = phase === 'choosing'
  const colors = [colorOf(teams[0].fighter), colorOf(teams[1].fighter)] as const
  const maxima = statMaxima(roster)
  const pointed = roster[cursor]
  // somebody the other player has cannot be tried on
  const free = pointed && ownerOf(select.picks, pointed.id) === null ? pointed : null

  const playerOf = (side: Side): SelectSide => {
    const team = teams[side]
    const active = choosing && turn === side
    return {
      ...team,
      // until it is chosen, the panel shows the one the cursor is on
      fighter: team.fighter ?? (active ? free : null),
      side,
      label: playerLabels[side],
      active,
      locked: team.fighter !== null,
      color: colors[side],
    }
  }
  const players = [playerOf(0), playerOf(1)] as const

  return (
    <div
      data-slot="buddy-versus-select"
      data-phase={phase}
      className={cn(
        '@container w-full max-w-3xl rounded-3xl bg-muted p-4 text-foreground @2xl:p-6',
        className,
      )}
      {...props}
    >
      <div className="relative grid aspect-[4/3] grid-cols-2 gap-x-[6%] @md:aspect-[16/9] @2xl:aspect-[2/1]">
        {SIDES.map((side) => (
          <StagePanel key={side} player={players[side]} phase={phase} reduced={reduced} />
        ))}
        <VersusMark colors={colors} phase={phase} reduced={reduced} />
      </div>

      <div
        inert={!choosing}
        className={cn(
          'mt-6 flex flex-col gap-5 transition-opacity duration-200 ease-out',
          !choosing && 'opacity-40',
        )}
      >
        <div className="grid grid-cols-2 gap-x-[6%]">
          {SIDES.map((side) => (
            <TeamSheet
              key={side}
              player={players[side]}
              maxPartners={maxPartners}
              maxima={maxima}
              poses={poses}
              onTakeTurn={() => select.setTurn(side)}
              onPoseChange={(pose) => select.setPose(side, pose)}
              onDrop={(id) => select.drop(side, id)}
            />
          ))}
        </div>

        <div className="flex flex-col gap-2">
          {pointed ? (
            <p aria-hidden className="flex flex-wrap items-baseline gap-x-3 px-1 text-xs">
              <span className="text-sm font-medium">{pointed.name}</span>
              {SELECT_STATS.map((stat) => (
                <span key={stat.key} className="text-muted-foreground">
                  {stat.label}{' '}
                  <span className="font-medium text-foreground tabular-nums">
                    {formatStat(stat, pointed.stats?.[stat.key])}
                  </span>
                </span>
              ))}
            </p>
          ) : null}
          <SelectRoster
            roster={roster}
            picks={select.picks}
            turn={turn}
            cursor={cursor}
            playerLabels={playerLabels}
            colors={colors}
            autoFocus={autoFocus}
            onCursorChange={select.setCursor}
            onToggle={select.toggle}
            onTurnChange={select.setTurn}
          />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-4">
        <p className="hidden flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground @lg:flex">
          <span>
            <kbd className={KEY}>←</kbd> <kbd className={KEY}>→</kbd> <kbd className={KEY}>↑</kbd>{' '}
            <kbd className={KEY}>↓</kbd> move
          </span>
          <span>
            <kbd className={KEY}>Enter</kbd> choose or give back
          </span>
          <span>
            <kbd className={KEY}>1</kbd> <kbd className={KEY}>2</kbd> switch player
          </span>
        </p>
        {choosing ? (
          <Button className="ml-auto" disabled={!select.ready} onClick={select.start}>
            Start
          </Button>
        ) : (
          <Button className="ml-auto" variant="outline" onClick={select.back}>
            Choose again
          </Button>
        )}
      </div>

      <p aria-live="polite" className="sr-only">
        {choosing
          ? `${playerLabels[turn]} chooses.`
          : `${teams[0].fighter?.name} versus ${teams[1].fighter?.name}.`}
      </p>
    </div>
  )
}
