import { useState } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { InviteCard, type InviteCardMedia } from '@/components/ui/invite-card'

import { INVITE_SAMPLES, type InviteSample } from './invite-card.samples'

const SAMPLE_NAMES = Object.keys(INVITE_SAMPLES) as InviteSample[]
const LABELS: Record<InviteSample, string> = {
  event: 'Event',
  pdf: 'PDF',
  doc: 'Document',
  sheet: 'Table',
  slides: 'Slides',
  photos: 'Photos',
  voice: 'Voice',
  note: 'Note',
}

const DEFAULTS = { sample: 'pdf' as InviteSample, stagger: 0.06 }

const PROPS: DemoPropDoc[] = [
  { name: 'guest', type: 'string', description: 'Who it comes from.' },
  { name: 'avatar', type: 'InviteCardPicture', description: 'The round picture before the name.' },
  {
    name: 'subject',
    type: 'string',
    description: 'The event, the name of the file or the album, or the words of the note.',
  },
  {
    name: 'media',
    type: 'InviteCardMedia',
    description:
      "What the card is about: `{ kind: 'event', picture }`, `{ kind: 'file', type }` with pdf, doc, sheet, slides or zip, `{ kind: 'photos', photos }`, `{ kind: 'voice', levels }` or `{ kind: 'note', paper? }`.",
  },
  {
    name: 'message',
    type: 'string',
    description: 'The muted line in the middle. Every kind of media has its own.',
  },
  {
    name: 'details',
    type: 'string[]',
    description: 'Muted lines under the rule: the day, the size, the place.',
  },
  {
    name: 'size',
    type: "'full' | 'mini'",
    default: "'full'",
    description: 'Mini is the same content as a small sheet, for a folder or a stack.',
  },
  {
    name: 'stagger',
    type: 'number',
    default: '0.06',
    description: 'Seconds between one line and the next as the full card comes in.',
  },
  {
    name: '...props',
    type: "ComponentProps<'article'>",
    description: 'Any other article attribute, merged onto the root.',
  },
]

function toMediaUsage(media: InviteCardMedia) {
  switch (media.kind) {
    case 'event':
      return "{ kind: 'event', picture }"
    case 'file':
      return `{ kind: 'file', type: '${media.type}' }`
    case 'photos':
      return "{ kind: 'photos', photos }"
    case 'voice':
      return "{ kind: 'voice', levels }"
    case 'note':
      return "{ kind: 'note' }"
  }
}

export function InviteCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { sample, stagger } = settings.values
  const [run, setRun] = useState(0)
  const card = INVITE_SAMPLES[sample]

  const usage = toUsageSnippet({
    component: 'InviteCard',
    from: '@/components/ui/invite-card',
    props: {
      guest: card.guest,
      avatar: { expression: 'avatar' },
      subject: card.subject,
      media: {
        expression: toMediaUsage(card.media),
      },
      details: { expression: `[${card.details.map((detail) => `'${detail}'`).join(', ')}]` },
      stagger,
    },
    defaults: { stagger: DEFAULTS.stagger },
  })

  return (
    <DemoPage
      eyebrow="ui / invite-card"
      title="Invite Card"
      align="stretch"
      description="A notification that reads as one sentence: who it comes from and what it is about. An event, a PDF, photos, a voice message or a note sits in the text like a word, and the lines rise into focus one after another."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="About"
            options={SAMPLE_NAMES}
            value={sample}
            onChange={(next) => settings.set('sample', next)}
            format={(name) => LABELS[name]}
          />
          <DemoSlider
            label="Stagger"
            value={stagger}
            onValueChange={(next) => settings.set('stagger', next)}
            min={0}
            max={0.2}
            step={0.01}
            unit="s"
          />
          <DemoAction onClick={() => setRun(run + 1)}>Replay</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/invite-card/', 'src/lib/colors.ts'], usage, props: PROPS }}
    >
      <div className="flex w-full flex-col items-center gap-10 py-4">
        <InviteCard key={`${sample}-${run}`} {...card} stagger={stagger} />
        <ul
          aria-label="The same cards, small"
          className="flex max-w-132 flex-wrap justify-center gap-3 sm:gap-4"
        >
          {SAMPLE_NAMES.map((name) => (
            <li key={name}>
              <InviteCard
                size="mini"
                {...INVITE_SAMPLES[name]}
                className="shadow-md ring-1 shadow-foreground/10 ring-foreground/8"
              />
            </li>
          ))}
        </ul>
      </div>
    </DemoPage>
  )
}
