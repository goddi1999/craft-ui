import { motion, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'

import { CHART_SERIES, type ChartColor } from '@/components/ui/chart-card'
import { RadarChartCard } from '@/components/ui/radar-chart-card'
import { StageBarsCard, type StageBarsStage } from '@/components/ui/stage-bars-card'
import { cn } from '@/lib/utils'

import {
  CompetenceList,
  CurriculumBackButton,
  CurriculumVersionNote,
} from './curriculum-hours-card-parts'
import {
  COMPETENCE_LEVEL_MAX,
  CURRICULUM_COMPACT_WIDTH,
  CURRICULUM_MEASURES,
  DEFAULT_KIND_LABELS,
  EASE_OUT,
  STABILITY_TARGET_DAYS,
} from './curriculum-hours-card.constants'
import type {
  CurriculumHoursCardProps,
  CurriculumItem,
  CurriculumItemKind,
  CurriculumSummary,
} from './curriculum-hours-card.types'
import {
  childrenOf,
  formatHours,
  formatNumber,
  formatPercent,
  hoursScore,
  itemName,
  measureScores,
  summarize,
} from './curriculum-hours-card.utils'

const KINDS: CurriculumItemKind[] = ['year', 'area', 'field']

/** What the hovered radar axis stands for, in the units behind its score. */
function describeAxis(axis: number, summary: CurriculumSummary) {
  const { fsrs, level } = summary
  switch (CURRICULUM_MEASURES[axis]) {
    case 'Stunden':
      return `${formatNumber(summary.done)} von ${formatHours(summary.planned)} erledigt`
    case 'Niveau':
      return level === null
        ? 'noch nicht eingestuft'
        : `Stufe ${formatNumber(level, Number.isInteger(level) ? 0 : 1)} von ${COMPETENCE_LEVEL_MAX}`
    case 'Simplicity':
      return summary.simplicity === null
        ? 'noch keine Wiederholung'
        : 'wie leicht dir das fällt · aus FSRS'
    case 'Abruf':
      return fsrs ? 'Wahrscheinlichkeit, es heute abzurufen' : 'noch keine Wiederholung'
    default:
      return fsrs
        ? `${formatNumber(fsrs.stability)} Tage · Ziel ${STABILITY_TARGET_DAYS} Tage`
        : 'noch keine Wiederholung'
  }
}

/**
 * A curriculum as hours per area, with a drill-down. The overview is a `StageBarsCard`: one bar
 * per top-level item, its darker run the hours already done, or with `measure="done"` coloured for
 * what is done and grey for the rest. Clicking an item whose children are
 * leaves opens a `RadarChartCard` with five measures as axes and the children as rows beside it; opening
 * a row puts that competence on the radar against the area's average and shows its detail.
 */
export function CurriculumHoursCard({
  qualification,
  version,
  items,
  progress,
  measure = 'value',
  kindLabels,
  defaultItemId = null,
  onItemChange,
  className,
  ...props
}: CurriculumHoursCardProps) {
  const reduced = useReducedMotion() === true
  const rootRef = useRef<HTMLDivElement>(null)
  const [moved, setMoved] = useState(false)
  const [openId, setOpenId] = useState<string | null>(defaultItemId)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [compact, setCompact] = useState(false)

  // Below the compact width the bars keep their room: codes as labels, no share column.
  useEffect(() => {
    const root = rootRef.current
    if (!root || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) =>
      setCompact(entry.contentRect.width < CURRICULUM_COMPACT_WIDTH),
    )
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  const labels = { ...DEFAULT_KIND_LABELS, ...kindLabels }
  const showProgress = progress !== undefined
  const byDone = showProgress && measure === 'done'
  const byItem = useMemo(
    () => new Map((progress ?? []).map((entry) => [entry.item_id, entry])),
    [progress],
  )

  // An id from another curriculum falls back to the overview.
  const current = items.find((item) => item.id === openId) ?? null
  const currentId = current?.id ?? null
  const parent = current ? (items.find((item) => item.id === current.parent_id) ?? null) : null
  const children = childrenOf(items, currentId)
  const isLeaf = (item: CurriculumItem) => childrenOf(items, item.id).length === 0
  const isProfile = current !== null && children.length > 0 && children.every(isLeaf)

  const open = (id: string | null) => {
    setMoved(true)
    setOpenId(id)
    setSelectedId(null)
    onItemChange?.(id)
  }

  // After a level change, keyboard focus follows into the new card.
  useEffect(() => {
    if (!moved) return
    const root = rootRef.current
    const target = root?.querySelector<HTMLElement>('[data-slot="curriculum-back"]') ?? root
    target?.focus({ preventScroll: true })
  }, [currentId, moved])

  const back = current ? (
    <CurriculumBackButton
      label={parent ? (parent.code ?? parent.title) : 'Übersicht'}
      onClick={() => open(parent?.id ?? null)}
    />
  ) : undefined

  // The area keeps the colour of its bar in the overview.
  const colorOf = (item: CurriculumItem | null): ChartColor => {
    if (!item) return CHART_SERIES[0]
    const siblings = childrenOf(items, item.parent_id)
    return CHART_SERIES[
      siblings.findIndex((sibling) => sibling.id === item.id) % CHART_SERIES.length
    ]
  }

  let card
  if (isProfile) {
    const entries = children.map((item) => ({ item, summary: summarize(items, byItem, item.id) }))
    const area = summarize(items, byItem, currentId)
    const selected = entries.find((entry) => entry.item.id === selectedId) ?? null
    const focus = selected?.summary ?? area
    const reference = selected ? area : summarize(items, byItem, null)
    const kind = labels[children[0].kind]
    const count = `${children.length} ${children.length === 1 ? kind.one : kind.many}`

    card = (
      <RadarChartCard
        accent={colorOf(current)}
        label={itemName(selected?.item ?? current)}
        value={showProgress ? hoursScore(focus) : focus.planned}
        format={showProgress ? formatPercent : formatHours}
        caption={
          showProgress
            ? `${formatNumber(focus.done)} von ${formatHours(focus.planned)} erledigt${selected ? '' : ` · ${count}`}`
            : count
        }
        axes={[...CURRICULUM_MEASURES]}
        series={
          showProgress
            ? [
                {
                  id: 'focus',
                  label: selected?.item.code ?? current.code ?? current.title,
                  values: measureScores(focus),
                },
                {
                  id: 'reference',
                  label: selected ? `Ø ${current.code ?? current.title}` : 'Ø Curriculum',
                  color: 'grey',
                  values: measureScores(reference),
                },
              ]
            : [{ id: 'focus', label: current.code ?? current.title, values: [0, 0, 0, 0, 0] }]
        }
        axisCaption={(axis) => describeAxis(axis, focus)}
        action={back}
        aside={
          <CompetenceList
            label={kind.many}
            entries={entries}
            selectedId={selected?.item.id ?? null}
            onSelect={setSelectedId}
            showProgress={showProgress}
          />
        }
      />
    )
  } else {
    const total = summarize(items, byItem, currentId)
    const stages: StageBarsStage[] = children.map((item, index) => {
      const summary = summarize(items, byItem, item.id)
      return {
        label:
          compact && item.code
            ? item.code
            : [item.code, item.short_title ?? item.title].filter(Boolean).join(' '),
        description: itemName(item),
        value: summary.planned,
        done: showProgress ? summary.done : undefined,
        color: CHART_SERIES[index % CHART_SERIES.length],
      }
    })
    const counts = KINDS.map((kind) => ({
      kind,
      count: items.filter((item) => item.kind === kind && item.code !== null).length,
    })).filter((entry) => entry.count > 0)

    card = (
      <StageBarsCard
        title={current ? itemName(current) : qualification.title}
        stages={stages}
        measure={byDone ? 'done' : 'value'}
        total={total.planned}
        format={formatHours}
        showTiles={false}
        showShare={byDone || !compact}
        delta={
          showProgress
            ? { label: `${formatPercent(hoursScore(total))} erledigt`, tone: 'neutral' }
            : undefined
        }
        shareLabel={(share, stage) =>
          stage.done === undefined
            ? `${share} % der Stunden`
            : `${formatNumber(stage.done)} Std. erledigt`
        }
        onStageSelect={(_, index) => {
          if (!isLeaf(children[index])) open(children[index].id)
        }}
        action={back}
      >
        {current ? null : (
          <>
            <p
              data-slot="curriculum-counts"
              className="-mt-1 text-sm text-muted-foreground tabular-nums"
            >
              {[
                ...(showProgress
                  ? [`${formatNumber(total.done)} von ${formatHours(total.planned)} erledigt`]
                  : []),
                ...counts.map(
                  ({ kind, count }) =>
                    `${formatNumber(count)} ${count === 1 ? labels[kind].one : labels[kind].many}`,
                ),
              ].join(' · ')}
            </p>
            <CurriculumVersionNote version={version} legalBasis={qualification.legal_basis} />
          </>
        )}
      </StageBarsCard>
    )
  }

  return (
    <div
      ref={rootRef}
      data-slot="curriculum-hours-card"
      data-view={isProfile ? 'profile' : 'overview'}
      tabIndex={-1}
      className={cn('w-full min-w-0 outline-none', className)}
      {...props}
    >
      <motion.div
        key={currentId ?? 'overview'}
        // the radar needs room for the table beside it, the bars read best narrow
        className={cn('mx-auto', !isProfile && 'max-w-md')}
        initial={reduced || !moved ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: EASE_OUT }}
      >
        {card}
      </motion.div>
    </div>
  )
}
