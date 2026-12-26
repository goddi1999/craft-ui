import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { Button } from '@/components/ui/button'
import { CardFall } from '@/components/ui/card-fall'

import { CARD_FALL_IMAGES } from './card-fall.images'

const SPEEDS = [0.5, 1, 1.5] as const
const TILTS = [0, 0.5, 1] as const

const DEFAULTS = {
  speed: 1 as (typeof SPEEDS)[number],
  tilt: 1 as (typeof TILTS)[number],
  drift: true,
}

const TILT_NAMES: Record<(typeof TILTS)[number], string> = { 0: 'None', 0.5: 'Half', 1: 'Full' }

const PROPS: DemoPropDoc[] = [
  {
    name: 'images',
    type: 'CardFallImage[]',
    description:
      'src and alt, and if you like a caption and an object-position. A list shorter than 18 starts over, so both columns stay full.',
  },
  { name: 'title', type: 'ReactNode', description: 'The headline up to its last word.' },
  {
    name: 'word',
    type: 'string',
    description: 'The last word. It lifts off as a card and becomes the picture in the middle.',
  },
  { name: 'lead', type: 'ReactNode', description: 'The line under the headline.' },
  { name: 'actions', type: 'ReactNode', description: 'Buttons under the lead.' },
  {
    name: 'drift',
    type: 'boolean',
    default: 'true',
    description: 'Whether the two columns move into the distance while nobody scrolls.',
  },
  {
    name: 'speed',
    type: 'number',
    default: '1',
    description: 'Speed of the flight: 2 is twice as fast.',
  },
  {
    name: 'tilt',
    type: 'number',
    default: '1',
    description: 'How far the cards lean in flight: 0 keeps them straight, 1 is up to 15 degrees.',
  },
  {
    name: 'children',
    type: 'ReactNode',
    description: 'Between the opening and the grid: a heading or filters.',
  },
  {
    name: '--card-fall-height',
    type: 'CSS length',
    default: '100svh',
    description: 'Height of the opening, for example less a fixed header.',
  },
]

export function CardFallPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { speed, tilt, drift } = settings.values

  const usage = toUsageSnippet({
    component: 'CardFall',
    from: '@/components/ui/card-fall',
    props: {
      images: { expression: 'images' },
      title: 'Fill the empty',
      word: 'page.',
      speed,
      tilt,
      drift,
    },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / card-fall"
      title="Card Fall"
      description="Two columns of cards drift into the distance beside a headline. The first bit of scroll lets them go: they lean, swing and drop into the grid below one after the other, and the last word of the headline turns into a picture on the way. Scroll back up and they return."
      layout="fullscreen"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Speed"
            options={SPEEDS}
            value={speed}
            onChange={(next) => settings.set('speed', next)}
            format={(option) => `${option}×`}
          />
          <DemoControlGroup
            title="Tilt"
            options={TILTS}
            value={tilt}
            onChange={(next) => settings.set('tilt', next)}
            format={(option) => TILT_NAMES[option]}
          />
          <DemoSwitch
            label="Drift at rest"
            checked={drift}
            onCheckedChange={(next) => settings.set('drift', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/card-fall/'], usage, props: PROPS }}
    >
      <CardFall
        images={CARD_FALL_IMAGES}
        title="Fill the empty"
        word="page."
        lead="Thirteen pictures, ready to look at."
        actions={
          <Button asChild size="lg">
            <a href="#card-fall-pictures">See the pictures</a>
          </Button>
        }
        speed={speed}
        tilt={tilt}
        drift={drift}
      >
        <h3
          id="card-fall-pictures"
          className="scroll-mt-20 pt-16 pb-6 text-2xl font-medium tracking-tight"
        >
          The pictures
        </h3>
      </CardFall>
    </DemoPage>
  )
}
