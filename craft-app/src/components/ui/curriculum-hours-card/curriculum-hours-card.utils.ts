import {
  COMPETENCE_LEVEL_MAX,
  SIMPLICITY_EASY_FROM,
  SIMPLICITY_FULL_GROWTH_DAYS,
  SIMPLICITY_HARD_BELOW,
  SIMPLICITY_WEIGHTS,
  STABILITY_TARGET_DAYS,
} from './curriculum-hours-card.constants'
import type {
  CompetenceProgress,
  CurriculumItem,
  CurriculumSummary,
  FsrsSummary,
} from './curriculum-hours-card.types'

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)

export const formatNumber = (value: number, digits = 0) =>
  value.toLocaleString('de-DE', { minimumFractionDigits: digits, maximumFractionDigits: digits })

export const formatHours = (value: number) => `${formatNumber(Math.round(value))} Std.`

export const formatPercent = (value: number) => `${formatNumber(Math.round(value))} %`

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' })

/** "III.1 Title", or the title alone for an item without a code. */
export const itemName = (item: CurriculumItem) =>
  item.code ? `${item.code} ${item.title}` : item.title

/** Direct children of `parentId` (null for the roots), in `position` order. */
export function childrenOf(items: CurriculumItem[], parentId: string | null) {
  return items.filter((item) => item.parent_id === parentId).sort((a, b) => a.position - b.position)
}

/** The leaves under `id` (null for the whole tree); a leaf is its own only leaf. */
export function leavesOf(items: CurriculumItem[], id: string | null): CurriculumItem[] {
  const children = childrenOf(items, id)
  if (children.length === 0) return items.filter((item) => item.id === id)
  return children.flatMap((child) => leavesOf(items, child.id))
}

/** Planned hours of `id` (null for the whole tree): its own, or the sum of its children. */
export function plannedHours(items: CurriculumItem[], id: string | null): number {
  const own = items.find((item) => item.id === id)?.hours
  if (own !== null && own !== undefined) return own
  return sum(childrenOf(items, id).map((child) => plannedHours(items, child.id)))
}

/**
 * Simplicity: how easily the learner picks this competence up, 0 (hard) to 100 (easy), from
 * the FSRS state of its cards. Null before the first review.
 *
 *   ease      = (10 − D) / 9                  D is FSRS difficulty, 1 to 10
 *   retention = 1 − lapses / reps             share of reviews that were not forgotten
 *   growth    = S / (reps / cards) / 10       stability in days gained per review of a
 *                                             card; 10 days per review is full marks
 *   Simplicity = 100 × (0.5 · ease + 0.3 · retention + 0.2 · growth), each part cut to 0…1
 *
 * Retrievability R is left out on purpose: it says how fresh the memory is today, not how
 * easy the competence is to learn. It has its own radar axis.
 */
export function computeSimplicity(fsrs: FsrsSummary | null): number | null {
  if (!fsrs || fsrs.reps <= 0 || fsrs.cards <= 0) return null
  const ease = clamp01((10 - fsrs.difficulty) / 9)
  const retention = clamp01(1 - fsrs.lapses / fsrs.reps)
  const repsPerCard = fsrs.reps / fsrs.cards
  const growth = clamp01(fsrs.stability / repsPerCard / SIMPLICITY_FULL_GROWTH_DAYS)
  const { ease: wEase, retention: wRetention, growth: wGrowth } = SIMPLICITY_WEIGHTS
  return Math.round(100 * (wEase * ease + wRetention * retention + wGrowth * growth))
}

/** One word for a Simplicity score. */
export function simplicityWord(simplicity: number) {
  if (simplicity >= SIMPLICITY_EASY_FROM) return 'leicht'
  if (simplicity < SIMPLICITY_HARD_BELOW) return 'schwer'
  return 'mittel'
}

/** Card-weighted mean of the FSRS averages; reviews, lapses and cards add up. */
function mergeFsrs(parts: FsrsSummary[]): FsrsSummary | null {
  const cards = sum(parts.map((part) => part.cards))
  if (cards === 0) return null
  const mean = (pick: (part: FsrsSummary) => number) =>
    sum(parts.map((part) => pick(part) * part.cards)) / cards
  return {
    cards,
    difficulty: mean((part) => part.difficulty),
    stability: mean((part) => part.stability),
    retrievability: mean((part) => part.retrievability),
    reps: sum(parts.map((part) => part.reps)),
    lapses: sum(parts.map((part) => part.lapses)),
  }
}

/** Planned and done hours, level and FSRS state of `id` (null for the whole tree). */
export function summarize(
  items: CurriculumItem[],
  progress: Map<string, CompetenceProgress>,
  id: string | null,
): CurriculumSummary {
  const leaves = leavesOf(items, id)
  const rated = leaves.flatMap((leaf) => {
    const level = progress.get(leaf.id)?.level
    return level ? [{ level, weight: plannedHours(items, leaf.id) || 1 }] : []
  })
  const weight = sum(rated.map((entry) => entry.weight))
  const fsrs = mergeFsrs(
    leaves.flatMap((leaf) => {
      const state = progress.get(leaf.id)?.fsrs
      return state ? [state] : []
    }),
  )
  return {
    planned: plannedHours(items, id),
    done: sum(leaves.map((leaf) => progress.get(leaf.id)?.hours_done ?? 0)),
    level: weight > 0 ? sum(rated.map((entry) => entry.level * entry.weight)) / weight : null,
    fsrs,
    simplicity: computeSimplicity(fsrs),
  }
}

/** Share of the planned hours done, 0 to 100. */
export const hoursScore = (summary: CurriculumSummary) =>
  summary.planned > 0 ? clamp01(summary.done / summary.planned) * 100 : 0

/** The five radar scores in `CURRICULUM_MEASURES` order, each 0 to 100; no data counts as 0. */
export function measureScores(summary: CurriculumSummary): number[] {
  return [
    hoursScore(summary),
    ((summary.level ?? 0) / COMPETENCE_LEVEL_MAX) * 100,
    summary.simplicity ?? 0,
    (summary.fsrs?.retrievability ?? 0) * 100,
    clamp01((summary.fsrs?.stability ?? 0) / STABILITY_TARGET_DAYS) * 100,
  ]
}
