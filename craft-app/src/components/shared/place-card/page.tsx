import { PLACES } from '@/components/shared/agent-map'
import {
  DemoControlGroup,
  DemoSettings,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { PlaceCard, PlaceList } from '@/components/ui/place-card'

const LAYOUTS = ['Cards', 'List'] as const

const DEFAULTS = {
  layout: 'Cards' as (typeof LAYOUTS)[number],
  place: 'bridge' as string | undefined,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'place',
    type: 'Place',
    description: 'PlaceCard: { id, name, kind, icon, rating?, description?, image? }.',
  },
  {
    name: 'note',
    type: 'ReactNode',
    description: 'PlaceCard: a small line above the name, such as "Start here".',
  },
  {
    name: 'selected',
    type: 'boolean',
    default: 'false',
    description: 'PlaceCard: marks the card as the one in focus.',
  },
  {
    name: 'places, value, onValueChange',
    type: 'Place[], string, (id) => void',
    description: 'PlaceList: the same places in full, with their description.',
  },
]

const USAGE = toUsageSnippet({
  component: 'PlaceCard',
  from: '@/components/ui/place-card',
  props: {
    place: { expression: 'bridge' },
    note: 'Walk 18 min',
    selected: { expression: "focus === 'bridge'" },
    onClick: { expression: "() => setFocus('bridge')" },
  },
})

export function PlaceCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { layout, place } = settings.values
  const handlePlaceChange = (id: string) => settings.set('place', id === place ? undefined : id)

  return (
    <DemoPage
      eyebrow="ui / place-card"
      title="Place Card"
      description="A place in short: its photo, its name, what it is and how people rate it. Alone in an answer, or next to a map that goes where the card says."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Layout"
            options={LAYOUTS}
            value={layout}
            onChange={(next) => settings.set('layout', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/place-card/'], usage: USAGE, props: PROPS }}
    >
      <div className="mx-auto w-full max-w-120 py-4">
        {layout === 'Cards' ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {PLACES.map((entry) => (
              <PlaceCard
                key={entry.id}
                place={entry}
                selected={entry.id === place}
                onClick={() => handlePlaceChange(entry.id)}
              />
            ))}
          </div>
        ) : (
          <PlaceList places={PLACES} value={place} onValueChange={handlePlaceChange} />
        )}
      </div>
    </DemoPage>
  )
}
