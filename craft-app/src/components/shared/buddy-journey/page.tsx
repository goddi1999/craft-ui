import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { BuddyJourney } from '@/components/ui/buddy-journey'

import {
  JOURNEY_EDGES,
  JOURNEY_NODES,
  JOURNEY_SCENARIO_NAMES,
  JOURNEY_SCENARIOS,
  type JourneyScenario,
} from './buddy-journey.sample'

const VIEWS = ['Auto', 'Whole graph', 'Follow first'] as const
type View = (typeof VIEWS)[number]

const DEFAULTS = {
  scenario: 'Own paths' as JourneyScenario,
  view: 'Auto' as View,
  speed: 1,
  playing: true,
  showGrid: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'nodes / edges',
    type: 'AgentNode[] / AgentEdge[]',
    description: 'The graph, as in Agent Studio. Several edges may leave the same port.',
  },
  {
    name: 'travelers',
    type: 'BuddyTraveler[]',
    description:
      'One per head: id, name, steps ({ nodeId, message }), color, skin, expression, tone of the bubble, travel and pace.',
  },
  {
    name: 'travelers[].travel',
    type: "'glide' | 'hop' | 'dash' | 'roll'",
    default: "'glide'",
    description: 'How the head gets from one card to the next.',
  },
  {
    name: 'travelers[].pace / speed',
    type: 'number',
    default: '1',
    description: 'Speed of one buddy, and of all of them.',
  },
  {
    name: 'playing / loop',
    type: 'boolean',
    default: 'true',
    description: 'Pauses on the spot and goes on from there; starts again after the last card.',
  },
  {
    name: 'follow',
    type: 'string | null',
    description:
      'Id of the buddy the view goes along with, null for the whole graph. Left out, narrow screens follow the first buddy.',
  },
  {
    name: 'showGrid / readOnly',
    type: 'boolean',
    default: 'true / false',
    description: 'The dot grid, and whether cards can be moved.',
  },
]

export function BuddyJourneyPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { scenario, view, speed, playing, showGrid } = settings.values
  const travelers = JOURNEY_SCENARIOS[scenario]
  const follow = { Auto: undefined, 'Whole graph': null, 'Follow first': travelers[0].id }[view]

  const usage = toUsageSnippet({
    component: 'BuddyJourney',
    from: '@/components/ui/buddy-journey',
    props: {
      nodes: '{nodes}',
      edges: '{edges}',
      travelers: '{travelers}',
      speed,
      playing,
      showGrid,
    },
    defaults: { speed: DEFAULTS.speed, playing: DEFAULTS.playing, showGrid: DEFAULTS.showGrid },
  })

  return (
    <DemoPage
      eyebrow="ui / buddy-journey"
      title="Buddy Journey"
      description="Buddy heads travel through a nursing case of open questions, image pins and branches, each on its own branch and in its own way: one glides, one hops, one rolls. A speech bubble in their colour carries the name and opens on every card to say what they are learning. Drag a card and the heads go along."
      bleed
      align="stretch"
      previewClassName="h-[640px]"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Scenario"
            options={JOURNEY_SCENARIO_NAMES}
            value={scenario}
            onChange={(next) => settings.set('scenario', next)}
          />
          <DemoControlGroup
            title="View"
            options={VIEWS}
            value={view}
            onChange={(next) => settings.set('view', next)}
          />
          <DemoControlGroup
            title="Speed"
            options={[0.5, 1, 2] as const}
            value={speed as 0.5 | 1 | 2}
            onChange={(next) => settings.set('speed', next)}
            format={(next) => `${next}×`}
          />
          <DemoSwitch
            label="Playing"
            checked={playing}
            onCheckedChange={(next) => settings.set('playing', next)}
          />
          <DemoSwitch
            label="Grid"
            checked={showGrid}
            onCheckedChange={(next) => settings.set('showGrid', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/buddy-journey/'], usage, props: PROPS }}
    >
      <BuddyJourney
        key={scenario}
        nodes={JOURNEY_NODES}
        edges={JOURNEY_EDGES}
        travelers={travelers}
        speed={speed}
        playing={playing}
        follow={follow}
        showGrid={showGrid}
        className="size-full"
      />
    </DemoPage>
  )
}
