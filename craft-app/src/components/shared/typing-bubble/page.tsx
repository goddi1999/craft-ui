import { useState } from 'react'

import {
  DemoAction,
  DemoSettings,
  DemoSlider,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { TypingBubble } from '@/components/ui/typing-bubble'

const DEFAULTS = {
  text: 'It definitely makes you pause and analyze the details',
  charMs: 40,
}
const COMPONENT_DEFAULTS = { charMs: 40 }

const PROPS: DemoPropDoc[] = [
  { name: 'text', type: 'string', description: 'What the bubble types out. Screen readers get it whole.' },
  { name: 'media', type: 'ReactNode', description: 'Shown above the bubble in a rounded card, usually an image or video.' },
  { name: 'charMs', type: 'number', default: '40', description: 'Milliseconds per character.' },
  { name: 'startDelay', type: 'number', default: '300', description: 'Milliseconds before typing starts.' },
  { name: 'onDone', type: '() => void', description: 'Called once every character is on screen.' },
  { name: 'className', type: 'string', description: 'Merged onto the figure. Set a max width here.' },
]

export function TypingBubblePage() {
  const settings = useDemoSettings(DEFAULTS)
  const { text, charMs } = settings.values
  const [run, setRun] = useState(0)

  const usage = toUsageSnippet({
    component: 'TypingBubble',
    from: '@/components/ui/typing-bubble',
    props: { text, media: { expression: '<img src="…" alt="" />' }, charMs },
    defaults: COMPONENT_DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / typing-bubble"
      title="Typing Bubble"
      description="A media card with a blue message bubble under it that types its text out letter by letter and grows a line at a time, glowing onto a dark background. Rebuilt frame by frame from a short-form editing video."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoTextField label="Text" value={text} onValueChange={(next) => settings.set('text', next)} maxLength={140} />
          <DemoSlider label="Speed" value={charMs} onValueChange={(next) => settings.set('charMs', next)} min={10} max={120} step={5} unit="ms" />
          <DemoAction onClick={() => setRun((current) => current + 1)}>Replay</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/typing-bubble/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex w-full justify-center rounded-2xl bg-[#0d1117] px-6 py-14">
        <TypingBubble
          key={`${run}-${text}-${charMs}`}
          text={text}
          charMs={charMs}
          className="max-w-[17rem]"
          media={<img src="/lightbox/3-640w.webp" alt="" className="aspect-[16/10] w-full object-cover" />}
        />
      </div>
    </DemoPage>
  )
}
