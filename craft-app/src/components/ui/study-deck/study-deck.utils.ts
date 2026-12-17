import { DAY_MS, FORGETTING } from './study-deck.constants'
import type {
  DeckSummary,
  DeckTimeFormat,
  FsrsCard,
  FsrsState,
  TopicCount,
} from './study-deck.types'

/** Chance of recalling a card `days` after its last review, from its stability. */
export function retrievability(stability: number, days: number) {
  if (stability <= 0) return 0
  return (1 + (FORGETTING.factor * Math.max(days, 0)) / stability) ** FORGETTING.decay
}

export function summarizeDeck(cards: readonly FsrsCard[], now: Date): DeckSummary {
  const byState: Record<FsrsState, number> = { 0: 0, 1: 0, 2: 0, 3: 0 }
  const topics = new Map<string, TopicCount>()
  let dueNow = 0
  let nextDue: Date | null = null
  let recallSum = 0
  let reviewed = 0

  for (const card of cards) {
    byState[card.state] += 1
    if (card.due <= now) dueNow += 1
    else if (!nextDue || card.due < nextDue) nextDue = card.due
    if (card.lastReview) {
      reviewed += 1
      recallSum += retrievability(
        card.stability,
        (now.getTime() - card.lastReview.getTime()) / DAY_MS,
      )
    }
    for (const topic of card.topics) {
      const entry = topics.get(topic) ?? { topic, count: 0, lapses: 0 }
      entry.count += 1
      entry.lapses += card.lapses
      topics.set(topic, entry)
    }
  }

  const sorted = [...topics.values()].sort((a, b) => b.count - a.count)
  const weakest = sorted.reduce<TopicCount | null>(
    (worst, entry) => (entry.lapses > (worst?.lapses ?? 0) ? entry : worst),
    null,
  )

  return {
    total: cards.length,
    dueNow,
    nextDue,
    byState,
    learned: byState[2],
    recall: reviewed ? recallSum / reviewed : null,
    topics: sorted,
    weakest,
  }
}

const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate())

const hourCycle = (clock: DeckTimeFormat['clock']) =>
  clock === '12h' ? ('h12' as const) : clock === '24h' ? ('h23' as const) : undefined

/** "in 2 h", "9:00 AM", "tomorrow", "Mon 4 Jan": when the next card is due, read from `now`. */
export function formatDue(due: Date, now: Date, { locale, clock }: DeckTimeFormat) {
  const hours = (due.getTime() - now.getTime()) / (60 * 60 * 1000)
  if (hours < 1) return `in ${Math.max(1, Math.round(hours * 60))} min`
  if (hours < 12) return `in ${Math.round(hours)} h`
  const days = Math.round((startOfDay(due).getTime() - startOfDay(now).getTime()) / DAY_MS)
  if (days === 0)
    return due.toLocaleTimeString(locale, {
      hour: 'numeric',
      minute: '2-digit',
      hourCycle: hourCycle(clock),
    })
  if (days === 1) return 'tomorrow'
  if (days < 7) return due.toLocaleDateString(locale, { weekday: 'long' })
  return due.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' })
}
