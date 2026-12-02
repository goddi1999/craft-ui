import { useState } from 'react'

import { DemoAction, DemoSettings, DemoSlider, DemoSwitch, DemoTextField, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { BuildPreviewCard } from '@/components/ui/build-preview-card'

const DEFAULTS = { caption: 'Creating landing page', previewTitle: 'Landing page', tokenMs: 85, playing: true }

const PROPS: DemoPropDoc[] = [
  { name: 'caption', type: 'string', default: "'Creating landing page'", description: 'Text under the cards; also the status label.' },
  { name: 'fileName', type: 'string', default: "'app/page.tsx'", description: 'Editor title.' },
  { name: 'previewTitle', type: 'string', default: "'Landing page'", description: 'Outlined heading in the wireframe.' },
  { name: 'code', type: 'CodeLine[]', description: '{ indent, tokens: { tone, width? }[] } per line; tones teal, blue, pale, dot.' },
  { name: 'boxes', type: 'WireBox[]', description: '{ x, y, width, height, radius? } in a 340 × 232 space, drawn in order.' },
  { name: 'tokenMs', type: 'number', default: '85', description: 'Milliseconds per typed token.' },
  { name: 'playing', type: 'boolean', default: 'true', description: 'Pauses the loop where it is.' },
  { name: 'className', type: 'string', description: 'Merged onto the root (max 476 px wide; it shrinks to fit).' },
]

export function BuildPreviewCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { caption, previewTitle, tokenMs, playing } = settings.values
  const [run, setRun] = useState(0)

  const usage = toUsageSnippet({
    component: 'BuildPreviewCard',
    from: '@/components/ui/build-preview-card',
    props: { caption, previewTitle, tokenMs, playing },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / build-preview-card"
      title="Build Preview Card"
      description="A loading card for page generation. An editor card types pastel code-skeleton bars line by line and scrolls to keep up, then the row slides to a wireframe preview whose boxes grow in as dashed blue outlines and settle to grey, then slides back and starts over."
      previewClassName="bg-[#fcfcfc]"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoTextField label="Caption" value={caption} onValueChange={(next) => settings.set('caption', next)} maxLength={32} />
          <DemoTextField label="Preview title" value={previewTitle} onValueChange={(next) => settings.set('previewTitle', next)} maxLength={20} />
          <DemoSlider label="Token speed" value={tokenMs} onValueChange={(next) => settings.set('tokenMs', next)} min={30} max={200} step={5} unit="ms" />
          <DemoSwitch label="Playing" checked={playing} onCheckedChange={(next) => settings.set('playing', next)} />
          <DemoAction onClick={() => setRun((current) => current + 1)}>Replay</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/build-preview-card/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex w-full justify-center py-6">
        <BuildPreviewCard key={run} caption={caption} previewTitle={previewTitle} tokenMs={tokenMs} playing={playing} />
      </div>
    </DemoPage>
  )
}
