import type { FsrsCard, FsrsState } from '@/components/ui/study-deck'

const DAY = 24 * 60 * 60 * 1000

/** A small repeatable random, so the demo looks the same on every load. */
function seeded(seed: number) {
  let value = seed
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296
    return value / 4294967296
  }
}

export type SampleDeck = {
  id: string
  title: string
  description: string
  topics: readonly string[]
  size: number
  /** Share of cards in each state, in order New, Learning, Review, Relearning. */
  mix: readonly [number, number, number, number]
  /** Share of the Review cards already due. */
  dueShare: number
  seed: number
}

export const SAMPLE_DECKS: readonly SampleDeck[] = [
  {
    id: 'german-a2',
    title: 'German A2 · Verbs',
    description: 'Separable verbs, perfect tense and the dative that keeps slipping.',
    topics: ['Dativ', 'Perfekt', 'Trennbare Verben', 'Modalverben', 'Wortstellung'],
    size: 50,
    mix: [0.2, 0.16, 0.56, 0.08],
    dueShare: 0.3,
    seed: 7,
  },
  {
    id: 'wound-care',
    title: 'Wound care basics',
    description: 'Assessment, dressing choice and when to escalate.',
    topics: ['Assessment', 'Dressings', 'Infection'],
    size: 24,
    mix: [0, 0, 1, 0],
    dueShare: 0,
    seed: 3,
  },
  {
    id: 'anatomy',
    title: 'Anatomy · Upper limb',
    description: 'Bones, muscles, nerves and the vessels between them.',
    topics: ['Bones', 'Muscles', 'Nerves', 'Vessels', 'Joints', 'Surface'],
    size: 120,
    mix: [0.6, 0.1, 0.28, 0.02],
    dueShare: 0.6,
    seed: 11,
  },
]

/** Builds the cards of a sample deck around `now`. */
export function buildCards(
  { topics, size, mix, dueShare, seed }: SampleDeck,
  now: Date,
): FsrsCard[] {
  const random = seeded(seed)
  const states: FsrsState[] = []
  mix.forEach((share, state) => {
    for (let i = 0; i < Math.round(share * size); i++) states.push(state as FsrsState)
  })
  while (states.length < size) states.push(2)

  return states.slice(0, size).map((state, index) => {
    const topic = topics[Math.floor(random() * topics.length)]
    const reps = state === 0 ? 0 : 1 + Math.floor(random() * 9)
    const lapses =
      state === 3 ? 1 + Math.floor(random() * 3) : state === 2 && random() < 0.15 ? 1 : 0
    const stability = state === 0 ? 0 : state === 2 ? 4 + random() * 40 : 0.5 + random() * 2
    const scheduledDays = state === 2 ? Math.round(stability * 0.9) : 0
    const isDue = state === 1 || state === 3 || (state === 2 && random() < dueShare)
    const elapsedDays =
      state === 0 ? 0 : isDue ? scheduledDays + random() * 3 : random() * scheduledDays
    const lastReview = state === 0 ? null : new Date(now.getTime() - elapsedDays * DAY)
    const due =
      state === 0
        ? new Date(now.getTime() + 365 * DAY)
        : isDue
          ? new Date(now.getTime() - random() * 2 * DAY)
          : new Date(now.getTime() + (scheduledDays - elapsedDays) * DAY)
    return {
      id: `${seed}-${index}`,
      state,
      due,
      stability,
      difficulty: 3 + random() * 5,
      elapsedDays: Math.round(elapsedDays),
      scheduledDays,
      learningSteps: state === 1 || state === 3 ? 1 : 0,
      reps,
      lapses,
      lastReview,
      topics: [topic],
    }
  })
}
