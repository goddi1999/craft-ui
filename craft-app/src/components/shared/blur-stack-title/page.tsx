import { useState } from 'react'

import {
  DemoAction,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { BlurStackTitle } from '@/components/ui/blur-stack-title'

const DEFAULTS = { top: 'Freeze', bottom: 'Frame', stagger: 0.36, indent: 1.9, show: true }
const COMPONENT_DEFAULTS = { stagger: 0.36, indent: 1.9, show: true }

const PROPS: DemoPropDoc[] = [
  { name: 'lines', type: 'readonly string[]', description: 'One string per line, top to bottom.' },
  { name: 'show', type: 'boolean', default: 'true', description: 'Flip to false to blur the lines away, top first.' },
  { name: 'delay', type: 'number', default: '0', description: 'Seconds before the first line starts.' },
  { name: 'stagger', type: 'number', default: '0.36', description: 'Seconds between one line and the next.' },
  { name: 'indent', type: 'number', default: '1.9', description: 'How far each following line steps right, in em.' },
  { name: 'onExitComplete', type: '() => void', description: 'Called once the exit has finished.' },
  { name: 'className', type: 'string', description: 'Set the text size here; the indent scales with it.' },
]

export function BlurStackTitlePage() {
  const settings = useDemoSettings(DEFAULTS)
  const { top, bottom, stagger, indent, show } = settings.values
  const [run, setRun] = useState(0)
  const lines = [top, bottom].filter(Boolean)

  const usage = toUsageSnippet({
    component: 'BlurStackTitle',
    from: '@/components/ui/blur-stack-title',
    props: { lines: { expression: JSON.stringify(lines) }, stagger, indent, show },
    defaults: COMPONENT_DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / blur-stack-title"
      title="Blur Stack Title"
      description="Two words sharpen out of a heavy blur one after the other, the second stepped to the right of the first, then blur away top first. White type with a soft grey shadow, so it sits on top of footage. Rebuilt frame by frame from a short-form editing video."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoTextField label="Top line" value={top} onValueChange={(next) => settings.set('top', next)} maxLength={14} />
          <DemoTextField label="Bottom line" value={bottom} onValueChange={(next) => settings.set('bottom', next)} maxLength={14} />
          <DemoSlider label="Stagger" value={stagger} onValueChange={(next) => settings.set('stagger', next)} min={0.1} max={0.8} step={0.02} unit="s" />
          <DemoSlider label="Indent" value={indent} onValueChange={(next) => settings.set('indent', next)} min={0} max={4} step={0.1} unit="em" />
          <DemoSwitch label="Show" checked={show} onCheckedChange={(next) => settings.set('show', next)} />
          <DemoAction onClick={() => setRun((current) => current + 1)}>Replay</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/blur-stack-title/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="relative flex w-[20rem] flex-col items-center pt-24">
        <div className="absolute top-2 left-4 z-10 text-[2.6rem]">
          <BlurStackTitle key={run} lines={lines} stagger={stagger} indent={indent} show={show} delay={0.1} />
        </div>
        <img
          src="/lightbox/2-640w.webp"
          alt=""
          className="aspect-[4/5] w-full rounded-xl object-cover shadow-lg"
        />
      </div>
    </DemoPage>
  )
}
