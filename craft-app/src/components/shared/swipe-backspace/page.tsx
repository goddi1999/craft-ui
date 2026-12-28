import { useState } from 'react'

import {
  DemoAction,
  DemoSettings,
  DemoSlider,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { SwipeBackspace } from '@/components/ui/swipe-backspace'

const START = 'See you Friday after work'
const DEFAULTS = { holdDelay: 380, wordDistance: 56 }

const PROPS: DemoPropDoc[] = [
  {
    name: 'value / defaultValue',
    type: 'string',
    description: 'The text, held by you or by the field.',
  },
  {
    name: 'onValueChange',
    type: '(value: string) => void',
    description: 'Called when the text changes. Words only go once the key is let go.',
  },
  {
    name: 'onSend',
    type: '(value: string) => void',
    description:
      'Called by the round button, by return and by Enter. Left out, there is no button.',
  },
  {
    name: 'holdDelay',
    type: 'number',
    default: '380',
    description: 'How long the key is held before it turns into a handle, in ms.',
  },
  {
    name: 'wordDistance',
    type: 'number',
    default: '56',
    description: 'Px of travel for each word. Less when the text has more words than fit.',
  },
  { name: 'label', type: 'string', default: "'Message'", description: 'Name of the field.' },
  { name: 'placeholder', type: 'string', description: 'Shown while the field is empty.' },
  { name: '...props', type: "ComponentProps<'div'>", description: 'Any other div attribute.' },
]

export function SwipeBackspacePage() {
  const settings = useDemoSettings(DEFAULTS)
  const [text, setText] = useState(START)
  const [sent, setSent] = useState<string>()

  const handleSend = (message: string) => {
    if (!message.trim()) return
    setSent(message)
    setText('')
  }

  return (
    <DemoPage
      eyebrow="ui / swipe-backspace"
      title="Swipe Backspace"
      description="A Backspace that works both ways. Hold it and the key turns into a handle: to the left it strikes out word after word, to the right it gives them back. They only go once you let go. With a keyboard, use the arrow keys on it, then Enter."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider
            label="Hold"
            value={settings.values.holdDelay}
            onValueChange={(next) => settings.set('holdDelay', next)}
            min={150}
            max={800}
            step={10}
            unit="ms"
          />
          <DemoSlider
            label="Per word"
            value={settings.values.wordDistance}
            onValueChange={(next) => settings.set('wordDistance', next)}
            min={24}
            max={90}
            step={2}
            unit="px"
          />
          <DemoAction onClick={() => setText(START)}>Text again</DemoAction>
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/swipe-backspace/'],
        usage: toUsageSnippet({
          component: 'SwipeBackspace',
          from: '@/components/ui/swipe-backspace',
          props: { defaultValue: START, onSend: { expression: 'send' }, ...settings.values },
          defaults: DEFAULTS,
        }),
        props: PROPS,
      }}
    >
      <div className="flex w-full flex-col items-center gap-6 py-6">
        <SwipeBackspace
          value={text}
          onValueChange={setText}
          onSend={handleSend}
          placeholder="Message"
          {...settings.values}
        />
        <p role="status" className="text-sm text-muted-foreground">
          {sent ? `Sent: ${sent}` : 'Hold ⌫, then drag left and right.'}
        </p>
      </div>
    </DemoPage>
  )
}
