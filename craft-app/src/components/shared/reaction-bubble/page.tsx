import { useState } from 'react'

import { DemoAction, DemoSettings, DemoTextField, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { ReactionBubble } from '@/components/ui/reaction-bubble'

const DEFAULTS = { color: '#9a8cf7' }

const PROPS: DemoPropDoc[] = [
  { name: 'reactions', type: 'Reaction[]', default: 'flame, crown, toast', description: '{ id, label, icon } for each button; icons are filled 24×24 SVGs in currentColor.' },
  { name: 'value / defaultValue', type: 'string', default: "'crown'", description: 'The picked reaction id, controlled or not.' },
  { name: 'onValueChange', type: '(id: string) => void', description: 'Called with the picked id.' },
  { name: 'color', type: 'string', default: "'#9a8cf7'", description: 'Bubble colour.' },
  { name: 'label', type: 'string', default: "'Reaction'", description: 'Accessible name of the bar.' },
]

export function ReactionBubblePage() {
  const settings = useDemoSettings(DEFAULTS)
  const { color } = settings.values
  const [replay, setReplay] = useState(0)

  const usage = toUsageSnippet({
    component: 'ReactionBubble',
    from: '@/components/ui/reaction-bubble',
    props: { color, onValueChange: { expression: 'setReaction' } },
    defaults: { color: '#9a8cf7' },
  })

  return (
    <DemoPage
      eyebrow="ui / reaction-bubble"
      title="Reaction Bubble"
      description="A black reaction bar with a round coloured bubble above it. Hover lights a button, picking one moves the selected disc to it, and the bubble's icon melts into the new reaction through a goo filter with a small overshoot. Arrow keys move between reactions."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoTextField label="Bubble colour" value={color} maxLength={24} onValueChange={(next) => settings.set('color', next)} />
          <DemoAction onClick={() => setReplay((count) => count + 1)}>Replay entrance</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/reaction-bubble/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex min-h-[20rem] w-full items-center justify-center rounded-2xl bg-white px-4 py-10">
        <ReactionBubble key={replay} color={color} />
      </div>
    </DemoPage>
  )
}
