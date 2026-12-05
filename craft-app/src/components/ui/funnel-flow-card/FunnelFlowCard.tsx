import { motion, useReducedMotion } from 'motion/react'
import { Fragment, useRef, useState, type FocusEvent, type KeyboardEvent } from 'react'

import {
  ChartCard,
  ChartCardHeader,
  ChartCardTiles,
  accentMix,
  chartColor,
  describeDelta,
} from '@/components/ui/chart-card'

import {
  CONNECTOR_MIX,
  CONNECTOR_SHARE,
  DIMMED_OPACITY,
  EASE_OUT,
  FADE_FLOOR,
  PILL_INSIDE_MIN,
} from './funnel-flow-card.constants'
import type { FunnelFlowCardProps } from './funnel-flow-card.types'
import { connectorPath, formatShare } from './funnel-flow-card.utils'

const formatNumber = (value: number) => Math.round(value).toLocaleString()

const STEP_KEYS: Record<string, (index: number, last: number) => number> = {
  ArrowRight: (index, last) => Math.min(last, index + 1),
  ArrowLeft: (index) => Math.max(0, index - 1),
  Home: () => 0,
  End: (_, last) => last,
}

/**
 * A horizontal flow funnel: each stage is a column sized by its share of the first, joined
 * to the next by a tapering band so the drop-off reads left to right.
 */
export function FunnelFlowCard({
  title,
  stages,
  formatValue = formatNumber,
  height = 180,
  tone = 'solid',
  showTiles = true,
  previousValue,
  action,
  className,
  ...props
}: FunnelFlowCardProps) {
  const reduced = useReducedMotion()
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const [active, setActive] = useState<number | null>(null)

  const first = stages[0]
  const last = stages[stages.length - 1]
  const shares = stages.map((stage) => (first && first.value > 0 ? stage.value / first.value : 0))
  const drops = stages.slice(1).map((stage, index) => ({
    from: stages[index],
    to: stage,
    ratio: stages[index].value > 0 ? 1 - stage.value / stages[index].value : 0,
  }))
  const biggestDrop = drops.reduce<(typeof drops)[number] | null>(
    (worst, drop) => (!worst || drop.ratio > worst.ratio ? drop : worst),
    null,
  )
  // each stage's own colour (or the accent), mixed into the track by `amount`
  const stageMix = (index: number, amount: number) => {
    const color = stages[index].color
    if (!color) return amount >= 1 ? 'var(--chart-card-accent)' : accentMix(amount)
    const hex = chartColor(color)
    return amount >= 1
      ? hex
      : `color-mix(in oklab, ${hex} ${Math.round(amount * 100)}%, var(--chart-card-track))`
  }
  const columnFill = (index: number) =>
    stageMix(
      index,
      tone === 'fade' && stages.length > 1
        ? 1 - (index / (stages.length - 1)) * (1 - FADE_FLOOR)
        : 1,
    )
  const isDimmed = (index: number) => active !== null && active !== index
  const shapeKey = shares.join(',')
  const focusIndex = active ?? 0

  const current = active === null ? null : stages[active]
  const header =
    current && active !== null
      ? {
          label: current.label,
          value: current.value,
          delta: active > 0 ? describeDelta(current.value, stages[active - 1].value) : undefined,
          caption: `${formatShare(shares[active])} of ${first.label.toLowerCase()}`,
        }
      : {
          label: title,
          value: last?.value ?? 0,
          delta:
            previousValue === undefined || !last
              ? undefined
              : describeDelta(last.value, previousValue),
          caption: last
            ? `${formatShare(shares[shares.length - 1])} overall conversion`
            : undefined,
        }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = STEP_KEYS[event.key]
    if (!step) return
    event.preventDefault()
    buttons.current[step(index, stages.length - 1)]?.focus()
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setActive(null)
  }

  return (
    <ChartCard data-slot="funnel-flow-card" className={className} {...props}>
      <ChartCardHeader
        label={header.label}
        value={header.value}
        format={formatValue}
        delta={header.delta}
        caption={header.caption}
        action={action}
        valueKey={active ?? 'all'}
      />

      <div
        role="group"
        aria-label={`${title} stages`}
        className="grid items-start"
        style={{
          gridTemplateColumns: stages
            .map((_, index) =>
              index ? `minmax(0, ${CONNECTOR_SHARE}fr) minmax(0, 1fr)` : 'minmax(0, 1fr)',
            )
            .join(' '),
        }}
        onMouseLeave={() => setActive(null)}
        onBlur={handleBlur}
      >
        {stages.map((stage, index) => {
          const columnHeight = shares[index] * height
          const pillInside = columnHeight >= PILL_INSIDE_MIN
          return (
            <Fragment key={stage.label}>
              {index > 0 ? (
                <div
                  aria-hidden
                  className="px-0.5 transition-opacity duration-200"
                  style={{
                    height,
                    opacity: isDimmed(index) && isDimmed(index - 1) ? DIMMED_OPACITY : 1,
                  }}
                >
                  <motion.svg
                    key={shapeKey}
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="block size-full"
                    initial={reduced ? false : { opacity: 0, clipPath: 'inset(0 100% 0 0)' }}
                    animate={{ opacity: 1, clipPath: 'inset(0 0% 0 0)' }}
                    transition={{ duration: 0.45, ease: EASE_OUT, delay: 0.45 + index * 0.06 }}
                  >
                    <path
                      d={connectorPath(shares[index - 1], shares[index])}
                      fill={stageMix(index - 1, CONNECTOR_MIX)}
                    />
                  </motion.svg>
                </div>
              ) : null}

              <button
                ref={(node) => {
                  buttons.current[index] = node
                }}
                type="button"
                tabIndex={index === focusIndex ? 0 : -1}
                aria-label={`${stage.label}: ${formatValue(stage.value)}, ${formatShare(shares[index])} of ${first.label}`}
                className="flex min-w-0 flex-col rounded-lg text-left outline-none transition-opacity duration-200 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-offset-4 focus-visible:ring-offset-muted dark:focus-visible:ring-offset-card"
                style={{ opacity: isDimmed(index) ? DIMMED_OPACITY : 1 }}
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onKeyDown={(event) => handleKeyDown(event, index)}
              >
                <span className="relative block overflow-hidden" style={{ height }}>
                  <motion.span
                    className="absolute inset-0 block rounded-t-[6px]"
                    style={{ backgroundColor: columnFill(index) }}
                    initial={reduced ? false : { y: '100%' }}
                    animate={{ y: `${(1 - shares[index]) * 100}%` }}
                    transition={
                      reduced
                        ? { duration: 0 }
                        : { duration: 0.7, ease: EASE_OUT, delay: index * 0.06 }
                    }
                  >
                    <span
                      className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-background/90 px-1.5 py-0.5 text-[11px] font-medium whitespace-nowrap text-foreground tabular-nums shadow-sm ring-1 ring-border/60"
                      style={{ top: pillInside ? columnHeight / 2 : -14 }}
                    >
                      {formatShare(shares[index])}
                    </span>
                  </motion.span>
                </span>
                <span className="flex min-w-0 flex-col gap-0.5 pt-2.5">
                  <span className="truncate text-sm font-semibold tabular-nums">
                    {formatValue(stage.value)}
                  </span>
                  <span className="truncate text-xs text-muted-foreground">{stage.label}</span>
                </span>
              </button>
            </Fragment>
          )
        })}
      </div>

      {showTiles && first && last ? (
        <ChartCardTiles
          tiles={[
            { label: 'Entered', value: formatValue(first.value), hint: first.label },
            {
              label: 'Conversion',
              value: formatShare(shares[shares.length - 1]),
              hint: `${first.label} → ${last.label}`,
            },
            biggestDrop
              ? {
                  label: 'Biggest drop',
                  value: `-${formatShare(biggestDrop.ratio)}`,
                  hint: `${biggestDrop.from.label} → ${biggestDrop.to.label}`,
                }
              : { label: 'Biggest drop', value: '—' },
          ]}
        />
      ) : null}
    </ChartCard>
  )
}
