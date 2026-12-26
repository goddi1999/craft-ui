import { useState } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwatches,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { SWARM_CURSORS, type SwarmCursorLook } from '@/components/ui/swarm-build'
import { SwarmDashboard } from '@/components/ui/swarm-dashboard'
import { pickColors } from '@/lib/colors'

import {
  EVENTS,
  METRICS,
  NAV,
  PERIODS,
  PROJECTS,
  TRENDS,
  type Period,
} from './swarm-dashboard.data'

const ACCENTS = pickColors(['indigo', 'purple', 'royal', 'pine', 'cherry', 'tangerine'])
type Accent = keyof typeof ACCENTS

const CURSOR_NAMES: Record<SwarmCursorLook, string> = { named: 'Named', tool: 'Tools' }

const DEFAULTS = {
  cursor: 'named' as SwarmCursorLook,
  accent: 'indigo' as Accent,
  crew: 18,
  speed: 1,
  flock: false,
  build: true,
  controls: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'build',
    type: 'boolean',
    default: 'true',
    description: 'Off shows the finished dashboard at once. Reduced motion does the same.',
  },
  {
    name: 'playKey',
    type: 'number',
    default: '0',
    description: 'Change it to build the dashboard again.',
  },
  {
    name: 'cursor',
    type: SWARM_CURSORS.map((look) => `'${look}'`).join(' | '),
    default: "'named'",
    description:
      'named uses `IllustrationCursor`, an arrow with a name tag. tool turns into a crosshair, text cursor or pen for each kind of work.',
  },
  {
    name: 'crew',
    type: 'number',
    default: '18',
    description: 'Cursors at full width. Narrow stages get fewer, but never less than eight.',
  },
  {
    name: 'speed',
    type: 'number',
    default: '1',
    description: 'Tempo of the build. It can change while the build runs.',
  },
  {
    name: 'flock',
    type: 'boolean',
    default: 'false',
    description:
      'The cursors stay after the build, circle the pointer and give way to it, instead of flying off.',
  },
  {
    name: 'controls',
    type: 'boolean',
    default: 'true',
    description: 'The bar with the progress and the Skip and Replay button.',
  },
  {
    name: 'onBuilt',
    type: '() => void',
    description: 'After the last step, or after a skip.',
  },
  {
    name: 'brand, nav, activeNav, onNavChange',
    type: 'string, string[], string, (item) => void',
    description: 'The sidebar. It becomes a row on top when there is little room.',
  },
  {
    name: 'title, description, action',
    type: 'string, string, { label, onClick }',
    description: 'The heading, and the button in the top bar.',
  },
  {
    name: 'periods, period, onPeriodChange',
    type: 'string[], string, (period) => void',
    description:
      'The switch next to the heading. Pass other data with it, and the numbers and bars move there.',
  },
  {
    name: 'metrics',
    type: 'DashboardMetric[]',
    description: 'id, label, value, format, change in percent and the history for the small line.',
  },
  {
    name: 'trend',
    type: 'DashboardTrend',
    description: 'The bar chart: title, unit and bars with a label and a value.',
  },
  {
    name: 'events',
    type: 'DashboardEvent[]',
    description: 'The activity list: id, person, text and time.',
  },
  {
    name: 'projects',
    type: 'DashboardProject[]',
    description: 'The cards at the bottom: id, tag, title and text. The search filters them.',
  },
  {
    name: 'accent',
    type: 'PaletteColor',
    default: "'indigo'",
    description: 'Colour of the button and the charts, from `@/lib/colors`.',
  },
]

export function SwarmDashboardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { cursor, accent, crew, speed, flock, build, controls } = settings.values
  const [plays, setPlays] = useState(0)
  const [activeNav, setActiveNav] = useState<string>(NAV[0])
  const [period, setPeriod] = useState<Period>('Month')
  const replay = () => setPlays((count) => count + 1)

  const usage = toUsageSnippet({
    component: 'SwarmDashboard',
    from: '@/components/ui/swarm-dashboard',
    props: {
      brand: 'Acme',
      nav: { expression: 'nav' },
      activeNav: { expression: 'activeNav' },
      onNavChange: { expression: 'setActiveNav' },
      title: 'Overview',
      description: 'What your agents did, and what it cost.',
      periods: { expression: 'periods' },
      period: { expression: 'period' },
      onPeriodChange: { expression: 'setPeriod' },
      metrics: { expression: 'metrics' },
      trend: { expression: 'trend' },
      events: { expression: 'events' },
      projects: { expression: 'projects' },
      cursor,
      accent,
      crew,
      speed,
      flock,
      build,
      controls,
    },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / swarm-dashboard"
      title="Swarm Dashboard"
      description="A dashboard that a crew of multiplayer cursors builds in front of you. They drag out the cards, type the text, pull a guide from the ruler and snap to it, and copy a finished card before they correct the copy. Skip it with the button or Escape."
      layout="fullscreen"
      previewClassName="mx-auto max-w-6xl px-4"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Cursors"
            options={SWARM_CURSORS}
            value={cursor}
            onChange={(next) => settings.set('cursor', next)}
            format={(look) => CURSOR_NAMES[look]}
          />
          <DemoSlider
            label="Crew"
            value={crew}
            onValueChange={(next) => settings.set('crew', next)}
            min={8}
            max={30}
            step={1}
          />
          <DemoSlider
            label="Speed"
            value={speed}
            onValueChange={(next) => settings.set('speed', next)}
            min={0.25}
            max={3}
            step={0.25}
            unit="x"
          />
          <DemoSwatches
            label="Accent"
            colors={ACCENTS}
            value={accent}
            onChange={(next) => settings.set('accent', next)}
          />
          <DemoSwitch
            label="Stay as a flock"
            checked={flock}
            onCheckedChange={(next) => settings.set('flock', next)}
          />
          <DemoSwitch
            label="Build"
            checked={build}
            onCheckedChange={(next) => settings.set('build', next)}
          />
          <DemoSwitch
            label="Progress bar"
            checked={controls}
            onCheckedChange={(next) => settings.set('controls', next)}
          />
          <DemoAction onClick={replay}>Replay</DemoAction>
        </DemoSettings>
      }
      docs={{
        paths: [
          'src/components/ui/swarm-dashboard/',
          'src/components/ui/swarm-build/',
          'src/components/ui/illustration-cursor/',
          'src/lib/colors.ts',
        ],
        usage,
        props: PROPS,
      }}
    >
      <SwarmDashboard
        brand="Acme"
        nav={NAV}
        activeNav={activeNav}
        onNavChange={setActiveNav}
        title="Overview"
        description="What your agents did, and what it cost."
        action={{ label: 'Build again', onClick: replay }}
        periods={PERIODS}
        period={period}
        onPeriodChange={(next) => setPeriod(next as Period)}
        metrics={METRICS[period]}
        trend={TRENDS[period]}
        events={EVENTS}
        projects={PROJECTS}
        cursor={cursor}
        accent={accent}
        crew={crew}
        speed={speed}
        flock={flock}
        build={build}
        controls={controls}
        playKey={plays}
        className="rounded-2xl border border-border"
      />
    </DemoPage>
  )
}
