import { useMemo, useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwatches,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { GLOW_PROGRESS_TONES, type GlowProgressTone } from '@/components/ui/glow-progress'
import { StudyDeck, type DeckClock } from '@/components/ui/study-deck'

import { buildCards, SAMPLE_DECKS } from './study-deck.samples'

/** One swatch per bar tone, in the colour the bar starts with. */
const TONE_SWATCHES = Object.fromEntries(
  Object.entries(GLOW_PROGRESS_TONES).map(([name, { from }]) => [name, from]),
) as Record<GlowProgressTone, string>

const DEFAULTS = {
  tone: 'lime' as GlowProgressTone,
  pinnable: true,
  study: true,
  clock: 'auto' as DeckClock,
  topicsShown: 3,
}

const PROPS: DemoPropDoc[] = [
  { name: 'title', type: 'string', description: 'Name of the deck.' },
  {
    name: 'description',
    type: 'string',
    description: 'One line under the title; truncated while collapsed.',
  },
  {
    name: 'cards',
    type: 'FsrsCard[]',
    description:
      'The cards as FSRS keeps them: state, due, stability, difficulty, reps, lapses, lastReview, plus their topics. Everything shown is worked out from this.',
  },
  {
    name: 'pinned / onPinnedChange',
    type: 'boolean / (pinned) => void',
    description: 'The pin in the corner. Omit the callback to hide it.',
  },
  {
    name: 'onStudy',
    type: '() => void',
    description: 'The one action. Its label follows the deck: Study n, Continue, or Study ahead.',
  },
  {
    name: 'tone',
    type: 'GlowProgressTone',
    default: "'lime'",
    description: 'Colour of the progress bar.',
  },
  {
    name: 'now',
    type: 'Date',
    default: 'new Date()',
    description: 'The moment due counts and recall are measured from.',
  },
  {
    name: 'recall',
    type: 'number',
    description:
      'Chance of recall right now, 0 to 1, given from outside; otherwise computed from stability and time since review.',
  },
  {
    name: 'summary',
    type: 'Partial<DeckSummary>',
    description:
      'Overrides any value the card would work out: dueNow, nextDue, learned, topics, weakest.',
  },
  {
    name: 'clock',
    type: "'auto' | '12h' | '24h'",
    default: "'auto'",
    description: 'How times are written; auto follows the viewer.',
  },
  {
    name: 'locale',
    type: 'string',
    description: 'Locale for dates and times, e.g. de-DE. Defaults to the viewer.',
  },
  {
    name: 'topicsShown',
    type: 'number',
    default: '3',
    description: 'Topic badges before the rest fold into +n; the badge opens them in place.',
  },
  {
    name: 'defaultExpanded',
    type: 'boolean',
    default: 'false',
    description: 'Open at first render when uncontrolled.',
  },
  {
    name: 'expanded / onExpandedChange',
    type: 'boolean / (open) => void',
    description: 'Controlled open state; left out, the card opens on click or Enter.',
  },
]

export function StudyDeckPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { tone, pinnable, study, clock, topicsShown } = settings.values
  const [pinned, setPinned] = useState<Record<string, boolean>>({ 'german-a2': true })
  const now = useMemo(() => new Date(), [])
  const decks = useMemo(
    () => SAMPLE_DECKS.map((deck) => ({ ...deck, cards: buildCards(deck, now) })),
    [now],
  )

  const usage = toUsageSnippet({
    component: 'StudyDeck',
    from: '@/components/ui/study-deck',
    props: {
      title: 'German A2 · Verbs',
      cards: '{cards}',
      tone,
      clock,
      topicsShown,
      onStudy: '{startSession}',
    },
    defaults: { tone: DEFAULTS.tone, clock: DEFAULTS.clock, topicsShown: DEFAULTS.topicsShown },
  })

  return (
    <DemoPage
      eyebrow="ui / study-deck"
      title="Study Deck"
      description="A flashcard deck as one card. Collapsed it tells you what it covers and whether it is due; opened it shows how many cards are left, how much you would recall right now and which topic keeps slipping. All of it comes from the FSRS data of the cards."
      align="start"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwatches
            label="Bar colour"
            colors={TONE_SWATCHES}
            value={tone}
            onChange={(next) => settings.set('tone', next)}
          />
          <DemoControlGroup
            title="Clock"
            options={['auto', '12h', '24h'] as const}
            value={clock}
            onChange={(next) => settings.set('clock', next)}
          />
          <DemoSlider
            label="Topics shown"
            value={topicsShown}
            onValueChange={(next) => settings.set('topicsShown', next)}
            min={0}
            max={6}
          />
          <DemoSwitch
            label="Pin"
            checked={pinnable}
            onCheckedChange={(next) => settings.set('pinnable', next)}
          />
          <DemoSwitch
            label="Study button"
            checked={study}
            onCheckedChange={(next) => settings.set('study', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/study-deck/'], usage, props: PROPS }}
    >
      <div className="mx-auto grid w-full max-w-5xl grid-cols-1 items-start justify-items-center gap-4 md:grid-cols-2 lg:grid-cols-3">
        {decks.map((deck) => (
          <StudyDeck
            key={deck.id}
            title={deck.title}
            description={deck.description}
            cards={deck.cards}
            tone={tone}
            now={now}
            clock={clock}
            topicsShown={topicsShown}
            pinned={pinned[deck.id] ?? false}
            onPinnedChange={
              pinnable ? (next) => setPinned((all) => ({ ...all, [deck.id]: next })) : undefined
            }
            onStudy={study ? () => {} : undefined}
          />
        ))}
      </div>
    </DemoPage>
  )
}
