import { useState } from 'react'

import {
  DemoAction,
  DemoSettings,
  DemoSlider,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { DEFAULT_AVATAR, DEFAULT_PICTURE, InviteCard } from '@/components/ui/invite-card'

const DEFAULTS = { stagger: 0.06 }

const PROPS: DemoPropDoc[] = [
  { name: 'guest', type: 'string', description: 'Who is coming.' },
  { name: 'avatar', type: 'InviteCardPicture', description: 'The round picture before the name.' },
  {
    name: 'message',
    type: 'string',
    default: "'is going to join you for:'",
    description: 'The muted line between the guest and the event.',
  },
  { name: 'event', type: 'string', description: 'What they are coming to.' },
  {
    name: 'picture',
    type: 'InviteCardPicture',
    description: 'The tilted picture after the event.',
  },
  {
    name: 'details',
    type: 'string[]',
    description: 'Muted lines under the rule: the day, the time, the place.',
  },
  {
    name: 'stagger',
    type: 'number',
    default: '0.06',
    description: 'Seconds between one line and the next as the card comes in.',
  },
  {
    name: '...props',
    type: "ComponentProps<'article'>",
    description: 'Any other article attribute, merged onto the root.',
  },
]

const INVITE = {
  guest: 'Lena Moss',
  event: 'Yoga: Sunset class',
  details: ['Sun Jun 21', '8:00 pm – 9:00 pm', 'Riverside studio'],
}

export function InviteCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const [run, setRun] = useState(0)

  const usage = toUsageSnippet({
    component: 'InviteCard',
    from: '@/components/ui/invite-card',
    props: {
      guest: INVITE.guest,
      avatar: { expression: 'avatar' },
      event: INVITE.event,
      picture: { expression: 'picture' },
      details: { expression: "['Sun Jun 21', '8:00 pm – 9:00 pm', 'Riverside studio']" },
      ...settings.values,
    },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / invite-card"
      title="Invite Card"
      align="stretch"
      description="A notification that reads as one sentence: who is coming, to what, and when. The two pictures sit in the text like words, and the lines rise into focus one after another."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider
            label="Stagger"
            value={settings.values.stagger}
            onValueChange={(next) => settings.set('stagger', next)}
            min={0}
            max={0.2}
            step={0.01}
            unit="s"
          />
          <DemoAction onClick={() => setRun(run + 1)}>Replay</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/invite-card/'], usage, props: PROPS }}
    >
      <div className="flex w-full justify-center py-4">
        <InviteCard
          key={run}
          {...INVITE}
          avatar={DEFAULT_AVATAR}
          picture={DEFAULT_PICTURE}
          {...settings.values}
        />
      </div>
    </DemoPage>
  )
}
