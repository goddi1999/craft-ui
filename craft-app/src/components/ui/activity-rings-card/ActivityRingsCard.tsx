import { useReducedMotion } from 'motion/react'
import { useId, useState } from 'react'

import { ChartCard, ChartCardHeader } from '@/components/ui/chart-card'

import { ACTIVITY_RINGS_DEFAULTS, RING_BOX } from './activity-rings-card.constants'
import type { ActivityRingsCardProps } from './activity-rings-card.types'
import {
  averagePercent,
  describeRing,
  ringPercent,
  ringRadius,
  ringStroke,
} from './activity-rings-card.utils'
import { CapShadow, Ring, RingTile } from './activity-rings-card-parts'

/**
 * Apple-Watch-style goal rings in a dashboard card: one concentric ring per goal, drawn on
 * mount, running past the top once a goal is beaten. Hover, focus or tap a ring or its tile to
 * bring it forward and read its value in the headline.
 */
export function ActivityRingsCard({
  rings = ACTIVITY_RINGS_DEFAULTS,
  title = 'Activity',
  day,
  showTiles = true,
  action,
  className,
  ...props
}: ActivityRingsCardProps) {
  const reduceMotion = useReducedMotion() === true
  // a bare id, so it is safe inside url(#…)
  const shadowId = `activity-ring-shadow-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [pinnedId, setPinnedId] = useState<string | null>(null)

  const active = rings.find((ring) => ring.id === (hoveredId ?? pinnedId))
  const stroke = ringStroke(rings.length)

  const header = active
    ? {
        label: active.label,
        value: active.value,
        format: (value: number) =>
          `${Math.round(value).toLocaleString()} / ${active.goal.toLocaleString()} ${active.unit}`,
        caption: `${ringPercent(active)}% of goal${day ? ` · ${day.label}` : ''}`,
      }
    : {
        label: title,
        value: averagePercent(rings),
        format: (value: number) => `${Math.round(value)}%`,
        caption: day ? `${day.label} · goals closed on average` : 'Goals closed on average',
      }

  return (
    <ChartCard data-slot="activity-rings-card" className={className} {...props}>
      <ChartCardHeader
        label={header.label}
        value={header.value}
        format={header.format}
        caption={header.caption}
        action={action}
        valueKey={active?.id ?? 'all'}
      />
      <svg
        viewBox={`0 0 ${RING_BOX} ${RING_BOX}`}
        role={showTiles ? 'img' : 'group'}
        aria-label={`${title}${day ? `, ${day.label}` : ''}: ${rings.map(describeRing).join('; ')}`}
        className="mx-auto aspect-square w-full max-w-48 overflow-visible"
      >
        <CapShadow id={shadowId} stroke={stroke} />
        {rings.map((ring, index) => (
          <Ring
            key={ring.id}
            ring={ring}
            index={index}
            radius={ringRadius(index, stroke)}
            stroke={stroke}
            dimmed={active !== undefined && active.id !== ring.id}
            focusable={!showTiles}
            shadowId={shadowId}
            reduceMotion={reduceMotion}
            pinned={pinnedId === ring.id}
            onActiveChange={setHoveredId}
            onPinnedChange={setPinnedId}
          />
        ))}
      </svg>
      {showTiles && (
        <div
          data-slot="activity-rings-card-tiles"
          className="grid gap-2"
          style={{ gridTemplateColumns: `repeat(${rings.length}, minmax(0, 1fr))` }}
        >
          {rings.map((ring) => (
            <RingTile
              key={ring.id}
              ring={ring}
              pinned={pinnedId === ring.id}
              dimmed={active !== undefined && active.id !== ring.id}
              onActiveChange={setHoveredId}
              onPinnedChange={setPinnedId}
            />
          ))}
        </div>
      )}
    </ChartCard>
  )
}
