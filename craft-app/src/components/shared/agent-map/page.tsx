import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { AgentPlacesMap, AgentRouteMap } from '@/components/ui/agent-map'
import { PlaceCard } from '@/components/ui/place-card'

import { BRIDGE, MARKET, PLACES, ROUTES } from './agent-map.data'

const VIEWS = ['Route', 'Places'] as const
type View = (typeof VIEWS)[number]

const DEFAULTS = {
  view: 'Route' as View,
  route: 'walk',
  cards: false,
  place: undefined as string | undefined,
}

const CHAT: Record<View, { question: string; answer: string }> = {
  Route: {
    question: 'How do I get from Han Market to the Dragon Bridge?',
    answer: 'Walk down the river, about 18 minutes. Pick another way to get there above the map:',
  },
  Places: {
    question: 'What should I see in the centre of Da Nang?',
    answer: 'Four places within a short walk. Start at the market and end at the bridge:',
  },
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'from, to',
    type: 'MapPlace',
    description: 'AgentRouteMap: the two ends. { id, name, point, icon, rating? }.',
  },
  {
    name: 'routes',
    type: 'MapRoute[]',
    description: 'AgentRouteMap: the ways to travel. { id, label, icon, minutes, path, dotted? }.',
  },
  {
    name: 'places',
    type: 'MapPlace[]',
    description: 'AgentPlacesMap: what the agent found. { id, name, point, icon, rating? }.',
  },
  {
    name: 'value, onValueChange',
    type: 'string, (id) => void',
    description: 'The id of the route that is drawn, or of the place in focus.',
  },
  {
    name: 'focus',
    type: 'string',
    description: 'AgentRouteMap: the id of the end to look at closely. Without it, the whole route.',
  },
]

const USAGE = toUsageSnippet({
  component: 'AgentRouteMap',
  from: '@/components/ui/agent-map',
  props: {
    from: { expression: 'market' },
    to: { expression: 'bridge' },
    routes: { expression: 'routes' },
    value: { expression: 'route' },
    onValueChange: { expression: 'setRoute' },
  },
})

export function AgentMapPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { view, route, cards, place } = settings.values
  const { question, answer } = CHAT[view]
  const chosenRoute = ROUTES.find(({ id }) => id === route)
  // pressed again, a place lets go and the whole map comes back
  const handlePlaceChange = (id: string) =>
    settings.set('place', id === place ? undefined : id)

  return (
    <DemoPage
      eyebrow="ui / agent-map"
      title="Agent Map"
      description="Places and routes that an agent found, as an answer in a chat. Change the way to travel and the camera moves while the new line draws itself. The map needs no key: it uses OpenFreeMap."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="View"
            options={VIEWS}
            value={view}
            onChange={(next) => settings.set('view', next)}
          />
          <DemoSwitch
            label="With place cards"
            checked={cards}
            onCheckedChange={(next) => settings.set('cards', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/agent-map/'], usage: USAGE, props: PROPS }}
    >
      <div className="mx-auto flex w-full max-w-120 flex-col gap-4 py-4">
        <p className="max-w-[85%] self-end rounded-2xl bg-muted px-4 py-2.5">{question}</p>
        <p>{answer}</p>
        {view === 'Route' ? (
          <AgentRouteMap
            from={MARKET}
            to={BRIDGE}
            routes={ROUTES}
            value={route}
            onValueChange={(next) => settings.set('route', next)}
            focus={place}
          />
        ) : (
          <AgentPlacesMap places={PLACES} value={place} onValueChange={handlePlaceChange} />
        )}
        {cards && (
          <div className="grid gap-3 sm:grid-cols-2">
            {(view === 'Route' ? [MARKET, BRIDGE] : PLACES).map((entry) => (
              <PlaceCard
                key={entry.id}
                place={entry}
                note={view === 'Route' && (entry === MARKET ? 'Start here' : chosenRoute?.label)}
                selected={entry.id === place}
                onClick={() => handlePlaceChange(entry.id)}
              />
            ))}
          </div>
        )}
      </div>
    </DemoPage>
  )
}
