import { Cloud, Home, Plus, Sparkles, Upload } from 'lucide-react'
import { useState } from 'react'

import {
  DemoAction,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { CommandPalette } from '@/components/ui/command-palette'

import { AddPanel, AskPanel, CloudPanel, UploadPanel } from './command-palette-panels'
import { COURSES, SEARCH_SCOPES } from './command-palette.data'

const DEFAULTS = { playsIntro: true }

const PROPS: DemoPropDoc[] = [
  {
    name: 'items',
    type: 'CommandPaletteItem[]',
    description:
      'CommandPalette: id, label, icon, and optional shortcut, panel and startsGroup. An item with a panel opens it; one without only calls onSelect.',
  },
  {
    name: 'search',
    type: 'CommandPaletteSearch',
    description:
      'CommandPalette: label, shortcut, scopes and onRun for the round button. The bar becomes the input, the panel shows the results, and the button turns into the way back.',
  },
  { name: 'activeId', type: 'string', description: 'CommandPalette: the page the user is on.' },
  {
    name: 'onSelect',
    type: '(id: string) => void',
    description: 'CommandPalette: called for items without a panel.',
  },
  {
    name: 'playsIntro',
    type: 'boolean',
    default: 'true',
    description:
      'CommandPalette: the entrance as one drop that splits. Never under reduced motion.',
  },
  {
    name: 'className',
    type: 'string',
    description:
      'CommandPalette: it sits at the bottom of its container. Pass "fixed" to put it on the screen.',
  },
  {
    name: 'useCommandPalette()',
    type: '{ close: () => void }',
    description: 'For your own panels: sends the panel back into its button.',
  },
  {
    name: '--command-accent',
    type: 'CSS colour',
    default: 'var(--foreground)',
    description: 'Colour of the chosen item and of the highlight behind it.',
  },
]

export function CommandPalettePage() {
  const settings = useDemoSettings(DEFAULTS)
  const { playsIntro } = settings.values
  const [lastRun, setLastRun] = useState('Press a button, or ⌘K')
  const [round, setRound] = useState(0)

  const usage = toUsageSnippet({
    component: 'CommandPalette',
    from: '@/components/ui/command-palette',
    props: {
      className: 'fixed',
      items: { expression: 'items' },
      search: {
        expression: "{ label: 'Search', shortcut: 'k', scopes, onRun: open }",
      },
      activeId: { expression: 'page' },
      onSelect: { expression: 'setPage' },
      playsIntro,
    },
    defaults: { playsIntro: true },
  })

  return (
    <DemoPage
      eyebrow="ui / command-palette"
      title="Command Palette"
      description="A command bar that arrives as one drop and splits into a pill and a round button. Each panel leaves its button as a drop, opens above the bar, and goes back in the same way. For the search the bar itself turns into the input. Press ⌘K, or drag the handle to put the bar away."
      align="stretch"
      bleed
      previewClassName="h-[42rem] overflow-hidden"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwitch
            label="Entrance"
            checked={playsIntro}
            onCheckedChange={(next) => settings.set('playsIntro', next)}
          />
          <DemoAction onClick={() => setRound((current) => current + 1)}>Play again</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/command-palette/'], usage, props: PROPS }}
    >
      <div className="flex h-full flex-col gap-6 p-6 sm:p-10">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Your courses</h2>
          <p role="status" className="mt-1 text-sm text-muted-foreground">
            {lastRun}
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
          {COURSES.map(({ title, done }) => (
            <div key={title} className="rounded-2xl border bg-background p-5 sm:h-40">
              <p className="font-medium">{title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{done}% done</p>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted sm:mt-12">
                <div
                  className="h-full rounded-full bg-foreground/70"
                  style={{ width: `${done}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <CommandPalette
        key={`${round}-${playsIntro}`}
        playsIntro={playsIntro}
        activeId="home"
        onSelect={() => setLastRun('You are home')}
        items={[
          { id: 'home', label: 'Home', icon: Home },
          {
            id: 'ask',
            label: 'Ask the agent',
            icon: Sparkles,
            shortcut: 'j',
            startsGroup: true,
            panel: <AskPanel onRun={setLastRun} />,
          },
          {
            id: 'cloud',
            label: 'Your cloud',
            icon: Cloud,
            panel: <CloudPanel onRun={setLastRun} />,
          },
          { id: 'add', label: 'Add', icon: Plus, panel: <AddPanel onRun={setLastRun} /> },
          {
            id: 'upload',
            label: 'Upload',
            icon: Upload,
            panel: <UploadPanel onRun={setLastRun} />,
          },
        ]}
        search={{
          label: 'Search',
          shortcut: 'k',
          scopes: SEARCH_SCOPES,
          onRun: (item) => setLastRun(`Opened ${item.label}`),
        }}
      />
    </DemoPage>
  )
}
