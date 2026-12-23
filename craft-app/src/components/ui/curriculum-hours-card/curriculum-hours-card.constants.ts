import type { CurriculumKindLabels, CurriculumVersionStatus } from './curriculum-hours-card.types'

/** Highest step of the competence taxonomy. */
export const COMPETENCE_LEVEL_MAX = 4

/** Radar axes, clockwise from the top. Every one is a 0 to 100 score, higher is better. */
export const CURRICULUM_MEASURES = [
  'Stunden',
  'Niveau',
  'Simplicity',
  'Abruf',
  'Stabilität',
] as const

/** How much each part counts in the Simplicity score. They add up to 1. */
export const SIMPLICITY_WEIGHTS = { ease: 0.5, retention: 0.3, growth: 0.2 } as const

/** Days of stability gained per review that count as full marks for growth. */
export const SIMPLICITY_FULL_GROWTH_DAYS = 10

/** Stability in days that fills the Stabilität axis. */
export const STABILITY_TARGET_DAYS = 60

/** From this Simplicity on a competence counts as easy for the learner. */
export const SIMPLICITY_EASY_FROM = 67
/** Below this it counts as hard. */
export const SIMPLICITY_HARD_BELOW = 40

export const DEFAULT_KIND_LABELS: CurriculumKindLabels = {
  year: { one: 'Jahrgang', many: 'Jahrgänge' },
  area: { one: 'Bereich', many: 'Bereiche' },
  field: { one: 'Schwerpunkt', many: 'Schwerpunkte' },
}

export const STATUS_LABELS: Record<CurriculumVersionStatus, string> = {
  draft: 'Entwurf',
  published: 'Veröffentlicht',
  superseded: 'Abgelöst',
}

export const EASE_OUT = [0.23, 1, 0.32, 1] as const

/** Card width in px below which the overview drops short titles and the share column. */
export const CURRICULUM_COMPACT_WIDTH = 384
