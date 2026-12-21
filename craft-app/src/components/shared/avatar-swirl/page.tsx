import { useState } from 'react'

import {
  DemoAction,
  DemoSettings,
  DemoSlider,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { AvatarSwirl } from '@/components/ui/avatar-swirl'

const DEFAULTS = { size: 72, drift: 48 }

const PROPS: DemoPropDoc[] = [
  {
    name: 'center',
    type: 'AvatarSwirlPhoto',
    default: 'DEFAULT_CENTER',
    description: 'The photo in the middle, as src and alt. It never moves.',
  },
  {
    name: 'photos',
    type: 'AvatarSwirlPhoto[]',
    default: 'DEFAULT_PHOTOS',
    description: 'The photos that fly in, in landing order. Six fill the ring.',
  },
  {
    name: 'size',
    type: 'number',
    default: '72',
    description: 'Px width of the centre photo; everything else scales with it.',
  },
  {
    name: 'drift',
    type: 'number',
    default: '48',
    description: 'Degrees a second the ring keeps turning once everyone has landed, 0 to stop it.',
  },
  {
    name: '...props',
    type: "ComponentProps<'div'>",
    description: 'Any other div attribute, merged onto the root.',
  },
]

export function AvatarSwirlPage() {
  const settings = useDemoSettings(DEFAULTS)
  const [run, setRun] = useState(0)

  const usage = toUsageSnippet({
    component: 'AvatarSwirl',
    from: '@/components/ui/avatar-swirl',
    props: { center: { expression: 'me' }, photos: { expression: 'friends' }, ...settings.values },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / avatar-swirl"
      title="Avatar Swirl"
      description="A centre photo with a ring of photos that fly in around it. Each one comes from in front of the ring, big and blurred, and lands in its slot while the ring spins down to a slow drift."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider
            label="Size"
            value={settings.values.size}
            onValueChange={(next) => settings.set('size', next)}
            min={40}
            max={120}
            step={4}
            unit="px"
          />
          <DemoSlider
            label="Drift"
            value={settings.values.drift}
            onValueChange={(next) => settings.set('drift', next)}
            min={0}
            max={120}
            step={4}
            unit="°/s"
          />
          <DemoAction onClick={() => setRun(run + 1)}>Replay</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/avatar-swirl/'], usage, props: PROPS }}
    >
      <AvatarSwirl key={run} {...settings.values} />
    </DemoPage>
  )
}
