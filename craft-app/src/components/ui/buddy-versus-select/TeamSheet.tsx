import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import type { CSSProperties } from 'react'

import { BuddyAvatar } from '@/components/ui/buddy-avatar'
import type { BuddyWalk } from '@/components/ui/mushroom-buddy'
import { cn } from '@/lib/utils'

import { POSE_NAMES, SELECT_STATS } from './buddy-versus-select.constants'
import type { SelectSide, SelectStatKey } from './buddy-versus-select.types'
import { formatStat, statShare } from './buddy-versus-select.utils'

const STEP_BUTTON =
  'grid size-6 place-items-center rounded-full text-muted-foreground outline-none transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-background [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground'

type TeamSheetProps = {
  player: SelectSide
  maxPartners: number
  /** What each bar is full at. */
  maxima: Record<SelectStatKey, number>
  poses: readonly BuddyWalk[]
  onTakeTurn: () => void
  onPoseChange: (pose: BuddyWalk) => void
  onDrop: (id: string) => void
}

/**
 * Under a panel: whose it is, the three ratings of the character as bars, coloured as far as
 * they go and grey after, the partners as small heads, and the pose.
 */
export function TeamSheet({
  player,
  maxPartners,
  maxima,
  poses,
  onTakeTurn,
  onPoseChange,
  onDrop,
}: TeamSheetProps) {
  const { side, label, active, locked, fighter, partners, pose, color } = player
  const status = active ? 'Choosing' : locked ? 'Ready' : 'Waiting'
  const emptySlots = Math.max(0, maxPartners - partners.length)
  const stepPose = (by: number) =>
    onPoseChange(poses[(poses.indexOf(pose) + by + poses.length) % poses.length])

  return (
    <section
      aria-label={label}
      className={cn('flex min-w-0 flex-col gap-3', side === 1 && 'items-end text-right')}
      style={{ '--side': color ?? 'var(--muted-foreground)' } as CSSProperties}
    >
      <button
        type="button"
        aria-pressed={active}
        onClick={onTakeTurn}
        className={cn(
          'flex items-center gap-2 rounded-full py-1 pr-3 pl-1.5 text-sm whitespace-nowrap outline-none',
          'transition-[transform,background-color,color] duration-150 ease-out active:scale-[0.97]',
          'focus-visible:ring-2 focus-visible:ring-ring',
          active ? 'bg-background font-medium shadow-xs' : 'text-muted-foreground',
          side === 1 && 'flex-row-reverse pr-1.5 pl-3',
        )}
      >
        <span
          className={cn(
            'grid size-5 place-items-center rounded-full text-[0.6875rem] font-semibold transition-colors duration-200',
            color ? 'bg-(--side) text-neutral-950' : 'bg-foreground/10',
          )}
        >
          {side + 1}
        </span>
        {label}
        <span className="text-xs font-normal text-muted-foreground @max-lg:hidden">{status}</span>
      </button>

      <dl className="grid w-full grid-cols-[max-content_minmax(0,1fr)_max-content] items-center gap-x-2 gap-y-1.5 text-left text-xs">
        {SELECT_STATS.map((stat) => {
          const value = locked ? fighter?.stats?.[stat.key] : undefined
          return (
            <div
              key={stat.key}
              className="col-span-3 grid grid-cols-subgrid items-center @max-lg:flex @max-lg:flex-wrap @max-lg:justify-between @max-lg:gap-y-1"
            >
              <dt className="text-muted-foreground">{stat.label}</dt>
              <dd className="contents">
                <span
                  aria-hidden
                  className="h-1.5 overflow-hidden rounded-full bg-foreground/10 @max-lg:order-last @max-lg:basis-full"
                >
                  <span
                    className="block h-full origin-left rounded-full bg-(--side) transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
                    style={{ transform: `scaleX(${statShare(value, maxima[stat.key]) / 100})` }}
                  />
                </span>
                <span
                  className={cn(
                    'min-w-8 text-right font-medium tabular-nums',
                    value === undefined && 'text-muted-foreground',
                  )}
                >
                  {formatStat(stat, value)}
                </span>
              </dd>
            </div>
          )
        })}
      </dl>

      <div
        className={cn(
          'flex w-full flex-wrap items-center justify-between gap-2',
          side === 1 && 'flex-row-reverse',
        )}
      >
        {maxPartners > 0 ? (
          <ul aria-label="Partners" className="flex items-center gap-1.5">
            {partners.map((partner) => (
              <li key={partner.id}>
                <button
                  type="button"
                  aria-label={`Remove ${partner.name}`}
                  title={partner.name}
                  onClick={() => onDrop(partner.id)}
                  className="block rounded-full outline-none transition-transform duration-150 ease-out active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-muted"
                >
                  <BuddyAvatar
                    label=""
                    size="sm"
                    color={partner.color}
                    skin={partner.skin}
                    expression={partner.expression}
                  />
                </button>
              </li>
            ))}
            {Array.from({ length: emptySlots }, (_, index) => (
              <li
                key={index}
                aria-hidden
                className="grid size-8 place-items-center rounded-full border border-dashed border-foreground/25 text-muted-foreground/60"
              >
                <Plus className="size-3.5" />
              </li>
            ))}
          </ul>
        ) : null}

        <div role="group" aria-label="Pose" className="flex items-center gap-0.5 text-xs">
          <button
            type="button"
            aria-label="Pose before"
            disabled={!locked}
            onClick={() => stepPose(-1)}
            className={STEP_BUTTON}
          >
            <ChevronLeft className="size-4" />
          </button>
          <span aria-live="polite" className="min-w-14 text-center">
            {POSE_NAMES[pose]}
          </span>
          <button
            type="button"
            aria-label="Next pose"
            disabled={!locked}
            onClick={() => stepPose(1)}
            className={STEP_BUTTON}
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>
    </section>
  )
}
