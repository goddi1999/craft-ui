import { ArrowLeft, ChevronDown, ExternalLink } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useId, type ReactNode } from 'react'

import { cn } from '@/lib/utils'

import { COMPETENCE_LEVEL_MAX, EASE_OUT, STATUS_LABELS } from './curriculum-hours-card.constants'
import type {
  CurriculumItem,
  CurriculumSummary,
  CurriculumVersion,
} from './curriculum-hours-card.types'
import {
  formatDate,
  formatHours,
  formatNumber,
  formatPercent,
  hoursScore,
  simplicityWord,
} from './curriculum-hours-card.utils'

type BackButtonProps = { label: string; onClick: () => void }

/** Top-right button that leaves the current level. */
export function CurriculumBackButton({ label, onClick }: BackButtonProps) {
  return (
    <button
      type="button"
      data-slot="curriculum-back"
      onClick={onClick}
      className="inline-flex h-9 max-w-40 items-center gap-1.5 rounded-lg bg-background px-3 text-sm font-medium outline-none transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] dark:bg-muted"
    >
      <ArrowLeft aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      <span className="truncate">{label}</span>
    </button>
  )
}

type VersionNoteProps = { version: CurriculumVersion; legalBasis?: string | null }

/** Which regulation the hours come from, its status and validity. */
export function CurriculumVersionNote({ version, legalBasis }: VersionNoteProps) {
  const validity = version.valid_until
    ? `gültig ${formatDate(version.valid_from)} bis ${formatDate(version.valid_until)}`
    : `gültig ab ${formatDate(version.valid_from)}`

  return (
    <p
      data-slot="curriculum-version"
      className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground"
    >
      <span
        className={cn(
          'rounded-md px-1.5 py-0.5 font-medium',
          version.status === 'published'
            ? 'bg-[#d9f99d] text-[#365314] dark:bg-lime-400/15 dark:text-lime-300'
            : 'bg-foreground/8',
        )}
      >
        {STATUS_LABELS[version.status]}
      </span>
      {version.regulation_url ? (
        <a
          href={version.regulation_url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 rounded-sm underline-offset-2 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          {version.regulation_title}
          <ExternalLink aria-hidden className="size-3" />
        </a>
      ) : (
        <span>{version.regulation_title}</span>
      )}
      <span className="tabular-nums">{[legalBasis, validity].filter(Boolean).join(' · ')}</span>
    </p>
  )
}

type MeterProps = { value: number; label: string }

/** A thin 0 to 100 bar in the card accent. */
function Meter({ value, label }: MeterProps) {
  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value)}
      className="block h-1.5 overflow-hidden rounded-full bg-(--chart-card-track)"
    >
      <span
        className="block h-full origin-left rounded-full bg-(--chart-card-accent) transition-transform duration-500 ease-out motion-reduce:transition-none"
        style={{ transform: `scaleX(${Math.min(100, Math.max(0, value)) / 100})` }}
      />
    </span>
  )
}

/** The taxonomy as steps: filled up to the reached level. */
function LevelSteps({ level }: { level: number }) {
  return (
    <span aria-hidden className="flex gap-1">
      {Array.from({ length: COMPETENCE_LEVEL_MAX }, (_, index) => (
        <span
          key={index}
          className={cn(
            'h-1.5 flex-1 rounded-full',
            index < level ? 'bg-(--chart-card-accent)' : 'bg-(--chart-card-track)',
          )}
        />
      ))}
    </span>
  )
}

type StatProps = { label: string; value: ReactNode; hint?: ReactNode; children?: ReactNode }

function Stat({ label, value, hint, children }: StatProps) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5 rounded-xl bg-background px-3 py-3 dark:bg-muted">
      <span className="truncate text-sm text-muted-foreground">{label}</span>
      <span className="text-base font-medium whitespace-nowrap tabular-nums">{value}</span>
      {children}
      {hint ? <span className="text-xs text-muted-foreground tabular-nums">{hint}</span> : null}
    </div>
  )
}

type DetailProps = { summary: CurriculumSummary }

/** Everything known about one competence: hours, level, Simplicity and the FSRS state behind it. */
function CompetenceDetail({ summary }: DetailProps) {
  const { fsrs, simplicity, level } = summary
  const facts = fsrs
    ? [
        ['Schwierigkeit', `${formatNumber(fsrs.difficulty, 1)} / 10`],
        ['Stabilität', `${formatNumber(fsrs.stability)} Tage`],
        ['Abruf heute', formatPercent(fsrs.retrievability * 100)],
        ['Wiederholungen', formatNumber(fsrs.reps)],
        ['Vergessen', `${formatNumber(fsrs.lapses)}×`],
        ['Karten', formatNumber(fsrs.cards)],
      ]
    : []

  return (
    <div className="@container flex flex-col gap-3 px-1 pt-1 pb-3">
      <div className="grid grid-cols-1 gap-2 @[19rem]:grid-cols-3">
        <Stat
          label="Stunden"
          value={`${formatNumber(summary.done)} / ${formatNumber(summary.planned)}`}
          hint={`Std. · ${formatPercent(hoursScore(summary))}`}
        >
          <Meter value={hoursScore(summary)} label="Stunden erledigt" />
        </Stat>
        <Stat
          label="Niveau"
          value={level === null ? 'Offen' : `${level} / ${COMPETENCE_LEVEL_MAX}`}
          hint={level === null ? 'nicht eingestuft' : `Stufe ${level}`}
        >
          <LevelSteps level={level ?? 0} />
        </Stat>
        <Stat
          label="Simplicity"
          value={simplicity === null ? 'Offen' : `${simplicity} / 100`}
          hint={simplicity === null ? 'keine Daten' : simplicityWord(simplicity)}
        >
          <Meter value={simplicity ?? 0} label="Simplicity" />
        </Stat>
      </div>

      {facts.length > 0 ? (
        <dl className="grid grid-cols-1 gap-x-4 gap-y-2 px-1 text-xs @[17rem]:grid-cols-2">
          {facts.map(([term, value]) => (
            <div key={term} className="flex items-baseline justify-between gap-2">
              <dt className="text-muted-foreground">{term}</dt>
              <dd className="font-medium whitespace-nowrap tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  )
}

type CompetenceListProps = {
  /** Heading for screen readers, e.g. "Kompetenzschwerpunkte". */
  label: string
  entries: { item: CurriculumItem; summary: CurriculumSummary }[]
  selectedId: string | null
  onSelect: (id: string | null) => void
  showProgress: boolean
}

/** The competences of one area as rows; a row opens its detail and puts it on the radar. */
export function CompetenceList({
  label,
  entries,
  selectedId,
  onSelect,
  showProgress,
}: CompetenceListProps) {
  const reduced = useReducedMotion() === true
  const baseId = useId()

  return (
    <ul
      data-slot="curriculum-competences"
      aria-label={label}
      className="-mx-1 -mb-1 flex flex-col gap-1"
    >
      {entries.map(({ item, summary }) => {
        const open = item.id === selectedId
        const panelId = `${baseId}-${item.id}`
        return (
          <li
            key={item.id}
            className={cn('rounded-xl transition-colors duration-200', open && 'bg-foreground/5')}
          >
            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => onSelect(open ? null : item.id)}
              className="grid min-h-11 w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 rounded-xl px-2 py-2 text-left outline-none transition-colors duration-150 hover:bg-foreground/5 focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="min-w-9 text-sm font-medium whitespace-nowrap tabular-nums">
                {item.code}
              </span>
              <span className="flex min-w-0 flex-col gap-1.5">
                <span className="text-sm leading-snug">{item.title}</span>
                <span className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
                  {showProgress ? (
                    <span className="min-w-0 flex-1">
                      <Meter
                        value={hoursScore(summary)}
                        label={`${item.title}: Stunden erledigt`}
                      />
                    </span>
                  ) : null}
                  <span className="whitespace-nowrap">
                    {showProgress
                      ? `${formatNumber(summary.done)} / ${formatHours(summary.planned)}`
                      : formatHours(summary.planned)}
                  </span>
                </span>
              </span>
              <ChevronDown
                aria-hidden
                className={cn(
                  'size-4 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none',
                  open && 'rotate-180',
                )}
              />
            </button>
            <AnimatePresence initial={false}>
              {open ? (
                <motion.div
                  id={panelId}
                  key="detail"
                  initial={reduced ? false : { height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.28, ease: EASE_OUT }}
                  className="overflow-hidden px-2"
                >
                  <CompetenceDetail summary={summary} />
                </motion.div>
              ) : null}
            </AnimatePresence>
          </li>
        )
      })}
    </ul>
  )
}
