import { useState } from 'react'

import {
  DemoAction,
  DemoSettings,
  DemoSlider,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { DEFAULT_FACES, WaitlistCard } from '@/components/ui/waitlist-card'

const DEFAULTS = { drift: 18 }

const PROPS: DemoPropDoc[] = [
  { name: 'eyebrow', type: 'string', description: 'The name of the thing, above the title.' },
  { name: 'title', type: 'string', description: 'The promise, in one sentence.' },
  { name: 'description', type: 'string', description: 'What people get, in a line or two.' },
  { name: 'benefits', type: 'string[]', description: 'The short list before the form.' },
  { name: 'faces', type: 'string[]', description: 'Portraits before the line about who joined.' },
  { name: 'joined', type: 'string', description: 'The line about who joined.' },
  {
    name: 'pieces',
    type: 'WaitlistPiece[]',
    default: 'DEFAULT_PIECES',
    description:
      'The collage: art, x and y in percent of the card, width, rotate and depth for the drift.',
  },
  {
    name: 'drift',
    type: 'number',
    default: '18',
    description: 'Px the nearest piece drifts with the pointer, 0 to keep the collage still.',
  },
  {
    name: 'onJoin',
    type: '(entry: WaitlistEntry) => void | Promise<void>',
    description: 'Adds the person. The button waits for the promise, then the collage bursts.',
  },
  {
    name: '...props',
    type: "ComponentProps<'section'>",
    description: 'Any other section attribute, merged onto the root.',
  },
]

const COPY = {
  eyebrow: 'Shape School',
  title: 'Learn to draw interfaces people remember.',
  description: 'Four weeks of small projects that take your ideas from a sketch to something real.',
  benefits: ['Short video lessons', 'Projects with feedback', 'Live sessions every week'],
  joined: '1500+ designers joined',
}

/** Stands in for a server. */
const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

export function WaitlistCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const [run, setRun] = useState(0)

  const usage = toUsageSnippet({
    component: 'WaitlistCard',
    from: '@/components/ui/waitlist-card',
    props: {
      eyebrow: COPY.eyebrow,
      title: COPY.title,
      description: { expression: 'description' },
      benefits: { expression: 'benefits' },
      faces: { expression: 'faces' },
      joined: COPY.joined,
      onJoin: { expression: 'joinWaitlist' },
      ...settings.values,
    },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / waitlist-card"
      title="Waitlist Card"
      align="stretch"
      bleed
      description="A sign-up card with a collage tucked behind it. The pieces spring out as it appears, drift against the pointer at their own depths, and jump outward once someone joins."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider
            label="Drift"
            value={settings.values.drift}
            onValueChange={(next) => settings.set('drift', next)}
            min={0}
            max={48}
            step={2}
            unit="px"
          />
          <DemoAction onClick={() => setRun(run + 1)}>Replay</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/waitlist-card/'], usage, props: PROPS }}
    >
      <WaitlistCard
        key={run}
        {...COPY}
        faces={DEFAULT_FACES}
        onJoin={() => wait(900)}
        {...settings.values}
      />
    </DemoPage>
  )
}
