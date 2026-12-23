import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'

import { ChartCard, ChartCardHeader, ChartCardTiles, chartColor } from '@/components/ui/chart-card'
import { cn } from '@/lib/utils'

import {
  STAGE_BARS_EASE,
  STAGE_BARS_GROW_MS,
  STAGE_BARS_STAGGER_MS,
  STAGE_BARS_TILE_COLUMNS,
} from './stage-bars-card.constants'
import type { StageBarsCardProps, StageBarsStage } from './stage-bars-card.types'
import { stageColor, stageShare } from './stage-bars-card.utils'

const defaultFormat = (value: number) => Math.round(value).toLocaleString()

/**
 * A funnel as a list: one rounded pill per stage over the chart track, its width the stage's
 * share of the top stage. Widths grow in on load; hover or focus a stage to darken its pill,
 * fade the rest and read it in the headline.
 */
export function StageBarsCard({
  stages,
  measure = 'value',
  title = 'Pipeline',
  delta,
  action,
  showShare = true,
  showTiles = true,
  format = defaultFormat,
  total,
  shareLabel,
  onStageSelect,
  className,
  children,
  ...props
}: StageBarsCardProps) {
  const reduceMotion = useReducedMotion() === true
  const [hovered, setHovered] = useState<number | null>(null)
  const [focused, setFocused] = useState<number | null>(null)
  const [grown, setGrown] = useState(false)
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    const frame = requestAnimationFrame(() => setGrown(true))
    return () => cancelAnimationFrame(frame)
  }, [])

  const top = stages[0]?.value ?? 0
  const widest = Math.max(0, ...stages.map((stage) => stage.value))
  const base = total ?? top
  const byDone = measure === 'done'
  const shareOf = (stage: StageBarsStage) =>
    byDone ? stageShare(stage.done ?? 0, stage.value) : stageShare(stage.value, base)
  const describeShare =
    shareLabel ??
    ((share: number) =>
      byDone
        ? `${share}% done`
        : `${share}% of ${total === undefined ? stages[0].label : 'total'}`)
  const active = hovered ?? focused
  const activeStage = active === null ? undefined : stages[active]
  const header = activeStage
    ? {
        label: activeStage.description ?? activeStage.label,
        value: activeStage.value,
        delta: {
          label: describeShare(shareOf(activeStage), activeStage),
          tone: 'neutral' as const,
        },
      }
    : { label: title, value: base, delta }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (focused === null) return
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    if (step === undefined) return
    event.preventDefault()
    rowRefs.current[Math.min(stages.length - 1, Math.max(0, focused + step))]?.focus()
  }

  return (
    <ChartCard data-slot="stage-bars-card" className={className} {...props}>
      <ChartCardHeader
        label={header.label}
        value={header.value}
        format={format}
        delta={header.delta}
        action={action}
        valueKey={active ?? 'all'}
      />

      <div
        role="list"
        aria-label={title}
        className="grid grid-cols-[max-content_minmax(0,1fr)_max-content] gap-x-3 gap-y-2"
        onKeyDown={handleKeyDown}
        onMouseLeave={() => setHovered(null)}
      >
        {stages.map((stage, index) => {
          const share = shareOf(stage)
          const color = chartColor(stageColor(stage, index))
          const size = widest > 0 ? (stage.value / widest) * 100 : 0
          // a stage always shows its colour; what is done may be nothing yet
          const visible = !grown ? '0%' : byDone ? `${share}%` : `max(1.75rem, ${size}%)`
          const doneWidth =
            grown && stage.done && widest > 0
              ? `${(Math.min(stage.done, stage.value) / widest) * 100}%`
              : '0%'
          const grow = reduceMotion
            ? undefined
            : `clip-path ${STAGE_BARS_GROW_MS}ms ${STAGE_BARS_EASE} ${index * STAGE_BARS_STAGGER_MS}ms`
          const isActive = active === index
          const dimmed = active !== null && !isActive
          const Icon = stage.icon

          return (
            <div key={stage.label} role="listitem" className="col-span-3 grid grid-cols-subgrid">
              <button
                ref={(node) => {
                  rowRefs.current[index] = node
                }}
                type="button"
                aria-label={`${stage.label}: ${format(stage.value)}, ${describeShare(share, stage)}`}
                onClick={onStageSelect ? () => onStageSelect(stage, index) : undefined}
                onMouseEnter={() => setHovered(index)}
                onFocus={() => setFocused(index)}
                onBlur={() => setFocused(null)}
                className="col-span-3 grid grid-cols-subgrid items-center gap-x-3 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-muted"
              >
                <span
                  className={cn(
                    'text-right text-sm transition-[opacity,color] duration-200',
                    isActive ? 'text-foreground' : 'text-muted-foreground',
                    dimmed && 'opacity-40',
                  )}
                >
                  {stage.label}
                </span>
                <span
                  className={cn(
                    'relative h-7 overflow-hidden rounded-full bg-(--chart-card-track) transition-opacity duration-200',
                    dimmed && 'opacity-40',
                  )}
                >
                  <span
                    className="absolute inset-0"
                    style={{
                      background: color,
                      clipPath: `inset(0 calc(100% - ${visible}) 0 0 round 999px)`,
                      transition: grow,
                    }}
                  >
                    {stage.done === undefined || byDone ? null : (
                      <span
                        data-slot="stage-bars-done"
                        className="absolute inset-0 bg-black/22"
                        style={{
                          clipPath: `inset(0 calc(100% - ${doneWidth}) 0 0 round 999px)`,
                          transition: grow,
                        }}
                      />
                    )}
                    <span
                      className={cn(
                        'absolute inset-0 bg-black/18 transition-opacity duration-200',
                        isActive ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                  </span>
                  {Icon ? (
                    <span
                      className={cn(
                        'absolute inset-y-0 left-0 grid w-7 place-items-center text-black/75 transition-opacity duration-300',
                        grown ? 'opacity-100' : 'opacity-0',
                      )}
                    >
                      <Icon aria-hidden className="size-3.5" />
                    </span>
                  ) : null}
                </span>
                <span
                  className={cn(
                    'flex items-baseline justify-end gap-1.5 tabular-nums transition-opacity duration-200',
                    dimmed && 'opacity-40',
                  )}
                >
                  <span className="text-sm font-medium">{format(stage.value)}</span>
                  {showShare ? (
                    <span className="w-9 text-right text-xs text-muted-foreground">{share}%</span>
                  ) : null}
                </span>
              </button>
            </div>
          )
        })}
      </div>

      {showTiles ? (
        <ChartCardTiles
          tiles={stages.map((stage, index) => ({
            label: stage.label,
            value: format(stage.value),
            color: stageColor(stage, index),
          }))}
          style={{
            gridTemplateColumns: `repeat(${Math.min(stages.length, STAGE_BARS_TILE_COLUMNS)}, minmax(0, 1fr))`,
          }}
        />
      ) : null}
      {children}
    </ChartCard>
  )
}
