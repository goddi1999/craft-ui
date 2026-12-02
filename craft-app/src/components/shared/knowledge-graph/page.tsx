import { useState } from 'react'

import { DemoSettings, DemoSlider, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { KnowledgeGraph } from '@/components/ui/knowledge-graph'

import { NOTES } from './notes'

const DEFAULTS = { height: 560 }

const PROPS: DemoPropDoc[] = [
  { name: 'notes', type: 'KnowledgeGraphNote[]', description: '{ id, title, links, kind?, tag?, properties?, heading?, summary?, bullets? } per note. Links are undirected.' },
  { name: 'defaultFocusId', type: 'string', description: 'Note in the centre first. Defaults to the first note.' },
  { name: 'title', type: 'string', default: "'Notes Graph'", description: 'Name in the header bar.' },
  { name: 'height', type: 'number', default: '560', description: 'Height in px.' },
  { name: 'accent', type: 'string', default: "'#7c4dff'", description: 'Highlight colour for a hovered note and its neighbours.' },
  { name: 'onFocusChange', type: '(id: string) => void', description: 'Called when the centred note changes.' },
  { name: 'className', type: 'string', description: 'Merged onto the root.' },
]

export function KnowledgeGraphPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { height } = settings.values
  const [focus, setFocus] = useState('drill')

  const usage = toUsageSnippet({
    component: 'KnowledgeGraph',
    from: '@/components/ui/knowledge-graph',
    props: { notes: { expression: 'notes' }, defaultFocusId: 'drill', height },
    defaults: { height: 560 },
  })

  return (
    <DemoPage
      eyebrow="ui / knowledge-graph"
      title="Knowledge Graph"
      description="An Obsidian-style local graph: the centred note and every note it links to, laid out by a small force simulation. Hover a note to light it and its neighbours in purple, click one to recentre the graph on it and swap the detail panel, drag a note to pull the web around. Tab through the notes and press Enter to open one; Back walks your trail."
      align="stretch"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSlider label="Height" value={height} min={420} max={720} step={20} unit="px" onValueChange={(next) => settings.set('height', next)} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/knowledge-graph/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="mx-auto flex w-full max-w-[56rem] flex-col gap-2">
        <KnowledgeGraph notes={NOTES} defaultFocusId="drill" height={height} onFocusChange={setFocus} />
        <p className="m-0 h-5 text-center text-xs text-muted-foreground">
          Centred on {NOTES.find((note) => note.id === focus)?.title}
        </p>
      </div>
    </DemoPage>
  )
}
