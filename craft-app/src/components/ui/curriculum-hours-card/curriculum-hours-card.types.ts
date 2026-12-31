import type { ComponentProps } from 'react'

import type { StageBarsMeasure } from '@/components/ui/stage-bars-card'

/** Row of `qualifications`: what the curriculum leads to. */
export type Qualification = {
  id: string
  title: string
  /** Where the title is defined, e.g. "§ 1 PflBG". */
  legal_basis?: string | null
}

export type CurriculumVersionStatus = 'draft' | 'published' | 'superseded'

/** Row of `curriculum_versions`: one dated edition of a qualification's curriculum. */
export type CurriculumVersion = {
  id: string
  qualification_id: string
  status: CurriculumVersionStatus
  /** ISO date. */
  valid_from: string
  /** ISO date, or null while it is the current edition. */
  valid_until: string | null
  regulation_title: string
  regulation_url: string | null
}

export type CurriculumItemKind = 'year' | 'area' | 'field'

/**
 * Row of `curriculum_items`: one node of the curriculum tree, linked through `parent_id`.
 * PflAPrV Anlage 2 is area → field (Kompetenzbereich → Kompetenzschwerpunkt); a school
 * curriculum can be year → area → field (Jahrgang → Lernbereich → Lernfeld).
 */
export type CurriculumItem = {
  id: string
  curriculum_version_id: string
  parent_id: string | null
  kind: CurriculumItemKind
  /**
   * Numbering as printed, e.g. "III" or "III.1". Null marks hours outside the structure, such
   * as hours for free distribution: shown as a bar, left out of the counts.
   */
  code: string | null
  title: string
  /** A few words for the narrow label column of the overview. @default `title` */
  short_title?: string | null
  /** Planned teaching hours. Null means the sum of the children. */
  hours: number | null
  /** Order among siblings. */
  position: number
  exam_relevant: boolean
  key_focus: boolean
}

/** Per-card FSRS state, averaged over the cards that belong to one curriculum item. */
export type FsrsSummary = {
  /** Cards behind the averages. */
  cards: number
  /** Mean FSRS difficulty D, 1 (easy) to 10 (hard). */
  difficulty: number
  /** Mean FSRS stability S in days: how long until recall drops to 90 %. */
  stability: number
  /** Mean FSRS retrievability R today, 0 to 1. */
  retrievability: number
  /** All reviews of these cards. */
  reps: number
  /** Reviews answered "Again" after the card had been learned. */
  lapses: number
}

/** One learner's state on one leaf item. */
export type CompetenceProgress = {
  item_id: string
  hours_done: number
  /** Competence level on the 1 to 4 taxonomy, null before the first assessment. */
  level: 1 | 2 | 3 | 4 | null
  /** Null before the first review. */
  fsrs: FsrsSummary | null
}

/** An item's numbers, summed or averaged over its leaves. */
export type CurriculumSummary = {
  planned: number
  done: number
  /** Hours-weighted mean of the leaves' levels. */
  level: number | null
  fsrs: FsrsSummary | null
  /** 0 to 100, see `computeSimplicity`. */
  simplicity: number | null
}

/** Singular and plural for one kind, e.g. `{ one: 'Lernfeld', many: 'Lernfelder' }`. */
export type CurriculumKindLabels = Record<CurriculumItemKind, { one: string; many: string }>

export type CurriculumHoursCardProps = Omit<ComponentProps<'div'>, 'children' | 'title'> & {
  qualification: Qualification
  version: CurriculumVersion
  /** Every item of the version, in any order. */
  items: CurriculumItem[]
  /** The learner's state per leaf item. Leave it out to show planned hours only. */
  progress?: CompetenceProgress[]
  /**
   * `value` compares the hours of the areas, each in its own colour. `done` makes each
   * bar the whole area: its own colour as far as it is done, grey for the rest. Without
   * `progress` there is nothing done to show, so it stays with `value`. @default 'value'
   */
  measure?: StageBarsMeasure
  /** What the three kinds are called in this regulation. */
  kindLabels?: Partial<CurriculumKindLabels>
  /** Item to open first, e.g. an area's id. @default the overview */
  defaultItemId?: string | null
  /** Called with the opened item's id, or null for the overview. */
  onItemChange?: (itemId: string | null) => void
}
