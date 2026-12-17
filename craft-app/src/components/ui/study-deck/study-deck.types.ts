import type { GlowProgressTone } from '@/components/ui/glow-progress'

/** FSRS card states: 0 New, 1 Learning, 2 Review, 3 Relearning. */
export type FsrsState = 0 | 1 | 2 | 3

/** One flashcard as FSRS keeps it, plus the topics it belongs to. */
export type FsrsCard = {
  id: string
  state: FsrsState
  /** When the card is next shown. */
  due: Date
  /** Days until the chance of remembering drops to 90%. */
  stability: number
  /** 1 to 10, how hard the card is for this learner. */
  difficulty: number
  elapsedDays: number
  scheduledDays: number
  learningSteps: number
  reps: number
  lapses: number
  lastReview: Date | null
  topics: readonly string[]
}

/** How times are written: the viewer's locale, or 12-hour / 24-hour on purpose. */
export type DeckClock = 'auto' | '12h' | '24h'

/** Locale and clock, for every date and time the card writes. */
export type DeckTimeFormat = { locale?: string; clock: DeckClock }

export type TopicCount = { topic: string; count: number; lapses: number }

/** What the card shows, worked out once from the cards. */
export type DeckSummary = {
  total: number
  /** Cards whose `due` has passed. */
  dueNow: number
  /** The earliest `due` still ahead, or null when every card is due or the deck is empty. */
  nextDue: Date | null
  byState: Record<FsrsState, number>
  /** Cards in the Review state: learned, with a long gap ahead. */
  learned: number
  /** Mean chance of recalling a reviewed card right now, 0 to 1; null before any review. */
  recall: number | null
  /** Topics by size, most cards first. */
  topics: TopicCount[]
  /** The topic with the most lapses, when any card has lapsed. */
  weakest: TopicCount | null
}

export type StudyDeckProps = {
  title: string
  description?: string
  cards: readonly FsrsCard[]
  pinned?: boolean
  /** Called with the new pinned state; omit to hide the pin. */
  onPinnedChange?: (pinned: boolean) => void
  /** The study action; omit to hide the button. */
  onStudy?: () => void
  /** Colour of the progress bar. @default 'lime' */
  tone?: GlowProgressTone
  /** "Now" for due and recall maths. @default new Date() */
  now?: Date
  /** Chance of recall right now, 0 to 1, when you have it from elsewhere; else worked out from the cards. */
  recall?: number
  /** Any other summary values to show instead of the ones worked out from the cards. */
  summary?: Partial<DeckSummary>
  /** 12-hour or 24-hour times; `auto` follows the viewer. @default 'auto' */
  clock?: DeckClock
  /** BCP 47 locale for dates and times, e.g. `de-DE`. Defaults to the viewer's. */
  locale?: string
  /** Topic badges before the rest fold into "+n". @default 3 */
  topicsShown?: number
  /** Open at first render, when uncontrolled. @default false */
  defaultExpanded?: boolean
  /** Controlled open state; pair with `onExpandedChange`. */
  expanded?: boolean
  onExpandedChange?: (expanded: boolean) => void
  className?: string
}
