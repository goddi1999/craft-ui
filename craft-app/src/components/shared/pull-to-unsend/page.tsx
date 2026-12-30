import { useState } from 'react'

import {
  DemoSettings,
  DemoSlider,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { PullToUnsend } from '@/components/ui/pull-to-unsend'

const DEFAULTS = { message: 'I overslept', threshold: 0.7 }

const PROPS: DemoPropDoc[] = [
  {
    name: 'label',
    type: 'string',
    default: "'Chat'",
    description: 'What the chat is, for screen readers.',
  },
  {
    name: 'defaultMessages',
    type: 'ThreadMessage[]',
    description:
      'The messages at the start: `{ id, kind, text }` with the kind `received`, `sent` or `unsent`.',
  },
  {
    name: 'onSend / onUnsend',
    type: '(message: ThreadMessage) => void',
    description: 'Called with the message that was sent or taken back.',
  },
  {
    name: 'threshold',
    type: 'number',
    default: '0.7',
    description: 'How far towards the field a message has to go before letting go unsends it.',
  },
  {
    name: 'placeholder',
    type: 'string',
    default: "'Message'",
    description: 'What the empty field says.',
  },
  {
    name: 'copy',
    type: 'Partial<PullToUnsendCopy>',
    description: 'All other words: the two hints, the note, the status and the buttons.',
  },
  {
    name: '...props',
    type: "ComponentProps<'section'>",
    description: 'Any other section attribute.',
  },
]

export function PullToUnsendPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { message, threshold } = settings.values
  const [note, setNote] = useState('Pull the blue message down into the field.')

  return (
    <DemoPage
      eyebrow="ui / pull-to-unsend"
      title="Pull to Unsend"
      description="Take a message back the way it came. Pulled down, it turns to glass and melts into the text field, where its words stand selected and ready to change. Sending lifts them out again."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoTextField
            label="Message"
            value={message}
            maxLength={60}
            onValueChange={(next) => settings.set('message', next)}
          />
          <DemoSlider
            label="Threshold"
            value={threshold}
            onValueChange={(next) => settings.set('threshold', next)}
            min={0.4}
            max={1}
            step={0.05}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/pull-to-unsend/'],
        usage: toUsageSnippet({
          component: 'PullToUnsend',
          from: '@/components/ui/pull-to-unsend',
          props: { threshold },
          defaults: { threshold: 0.7 },
        }),
        props: PROPS,
      }}
    >
      <div className="flex w-full flex-col items-center gap-4 py-8">
        <PullToUnsend
          key={message}
          label="Chat with Mara"
          defaultMessages={[
            { id: 'first', kind: 'received', text: 'The ferry leaves at nine' },
            { id: 'second', kind: 'sent', text: message || 'I overslept' },
          ]}
          threshold={threshold}
          onSend={() => setNote('Sent. You can pull this one back too.')}
          onUnsend={() => setNote('Taken back. Change the words and send them again.')}
          className="shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_12px_32px_-12px_rgb(0_0_0/0.18)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08)]"
        />
        <p className="px-6 text-center text-sm text-muted-foreground">{note}</p>
      </div>
    </DemoPage>
  )
}
