import { useMemo, useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwatches,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { KnowledgeGraph } from '@/components/ui/knowledge-graph'

import { PALETTE, type PaletteColor } from '@/lib/colors'

import { KIND_ICONS, KIND_NAMES, NOTES, type NoteKind } from './notes'

const DEFAULTS = {
  colorBy: 'kind' as 'kind' | 'note',
  Incidents: 'red' as PaletteColor,
  Guides: 'blue' as PaletteColor,
  Stories: 'purple' as PaletteColor,
  Projects: 'orange' as PaletteColor,
  Objectives: 'green' as PaletteColor,
  height: 560,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'notes',
    type: 'KnowledgeGraphNote[]',
    description:
      '{ id, title, links, kind?, color?, icon?, tag?, properties?, heading?, summary?, bullets? } per note. Links are undirected.',
  },
  {
    name: 'defaultFocusId',
    type: 'string',
    description: 'Note in the centre first. Defaults to the first note.',
  },
  {
    name: 'title',
    type: 'string',
    default: "'Notes Graph'",
    description: 'Name in the header bar.',
  },
  { name: 'height', type: 'number', default: '560', description: 'Height in px.' },
  {
    name: 'kinds',
    type: 'Record<string, { color?: PaletteColor; icon?: LucideIcon }>',
    description:
      'Colour and icon per kind. Any palette colour works; a kind without one gets the next free colour.',
  },
  {
    name: 'colorBy',
    type: "'kind' | 'note'",
    default: "'kind'",
    description: 'One colour per kind, or a different one for every note.',
  },
  {
    name: 'onFocusChange',
    type: '(id: string) => void',
    description: 'Called when the centred note changes.',
  },
  { name: 'className', type: 'string', description: 'Merged onto the root.' },
]

export function KnowledgeGraphPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { colorBy, height, Incidents, Guides, Stories, Projects, Objectives } = settings.values
  const [kind, setKind] = useState<NoteKind>('Incidents')
  const kinds = useMemo(
    () => ({
      Incidents: { color: Incidents, icon: KIND_ICONS.Incidents },
      Guides: { color: Guides, icon: KIND_ICONS.Guides },
      Stories: { color: Stories, icon: KIND_ICONS.Stories },
      Projects: { color: Projects, icon: KIND_ICONS.Projects },
      Objectives: { color: Objectives, icon: KIND_ICONS.Objectives },
    }),
    [Incidents, Guides, Stories, Projects, Objectives],
  )
  const [focus, setFocus] = useState('drill')

  const usage = toUsageSnippet({
    component: 'KnowledgeGraph',
    from: '@/components/ui/knowledge-graph',
    props: {
      notes: { expression: 'notes' },
      kinds: { expression: 'kinds' },
      defaultFocusId: 'drill',
      colorBy,
      height,
    },
    defaults: { colorBy: 'kind', height: 560 },
  })

  return (
    <DemoPage
      eyebrow="ui / knowledge-graph"
      title="Knowledge Graph"
      description="An Obsidian-style local graph: the centred note and every note it links to, laid out by a small force simulation. Every note is a disc in its colour with its icon and name, in any colour of the palette. Hover a note to keep its neighbours and dim the rest, click one to recentre the graph on it and swap the detail panel, drag a note to pull the web around. Tab through the notes and press Enter to open one; Back walks your trail."
      align="stretch"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Colour by"
            options={['kind', 'note'] as const}
            value={colorBy}
            onChange={(next) => settings.set('colorBy', next)}
            format={(option) => (option === 'kind' ? 'Kind' : 'Every note')}
          />
          {colorBy === 'kind' ? (
            <>
              <DemoControlGroup title="Kind" options={KIND_NAMES} value={kind} onChange={setKind} />
              <DemoSwatches
                label={`Colour of ${kind}`}
                colors={PALETTE}
                value={settings.values[kind]}
                onChange={(next) => settings.set(kind, next)}
              />
            </>
          ) : null}
          <DemoSlider
            label="Height"
            value={height}
            min={420}
            max={720}
            step={20}
            unit="px"
            onValueChange={(next) => settings.set('height', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/knowledge-graph/', 'src/lib/colors.ts'],
        usage,
        props: PROPS,
      }}
    >
      <div data-testid="stage" className="mx-auto flex w-full max-w-[56rem] flex-col gap-2">
        <KnowledgeGraph
          notes={NOTES}
          kinds={kinds}
          colorBy={colorBy}
          defaultFocusId="drill"
          height={height}
          onFocusChange={setFocus}
        />
        <p className="m-0 h-5 text-center text-xs text-muted-foreground">
          Centred on {NOTES.find((note) => note.id === focus)?.title}
        </p>
      </div>
    </DemoPage>
  )
}
