import { useState } from 'react'

import { DemoSettings, DemoSwitch, DemoTextField, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { TreeSidebar, type TreeSidebarNode } from '@/components/ui/tree-sidebar'

const DEFAULTS = { title: 'Untitled Version', actions: true }

const PROPS: DemoPropDoc[] = [
  { name: 'items', type: 'TreeSidebarNode[]', description: '{ id, label, icon?, children? } per row. A node with children is a group that folds.' },
  { name: 'defaultExpanded', type: 'string[]', default: 'every group', description: 'Open group ids at first, when uncontrolled.' },
  { name: 'expanded / onExpandedChange', type: 'string[] / (ids) => void', description: 'Control which groups are open.' },
  { name: 'onSelect', type: '(node) => void', description: 'Called when a row without children is clicked or chosen with Enter.' },
  { name: 'onAdd', type: '(node) => void', description: 'Called from a group’s + button. Leave it out to hide the button.' },
  { name: 'onMore', type: '(node) => void', description: 'Called from a row’s … button. Leave it out to hide the button.' },
  { name: 'label', type: 'string', default: "'Pages'", description: 'Accessible name of the tree.' },
  { name: 'className', type: 'string', description: 'Merged onto the list. Set a width.' },
]

function buildTree(title: string): TreeSidebarNode[] {
  return [
    {
      id: 'version',
      label: title || 'Untitled Version',
      icon: 'version',
      children: [
        {
          id: 'group',
          label: 'Untitled Group',
          children: [
            { id: 'inner', label: 'Untitled Group', children: [{ id: 'link', label: 'Untitled Link', icon: 'link' }] },
            { id: 'page', label: 'Untitled Page', icon: 'page' },
          ],
        },
      ],
    },
  ]
}

export function TreeSidebarPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { title, actions } = settings.values
  const [last, setLast] = useState<string | null>(null)

  const usage = toUsageSnippet({
    component: 'TreeSidebar',
    from: '@/components/ui/tree-sidebar',
    props: {
      items: { expression: 'items' },
      onSelect: { expression: '(node) => open(node.id)' },
      onAdd: actions ? { expression: '(node) => add(node.id)' } : undefined,
      onMore: actions ? { expression: '(node) => menu(node.id)' } : undefined,
    },
  })

  return (
    <DemoPage
      eyebrow="ui / tree-sidebar"
      title="Tree Sidebar"
      description="A file-tree sidebar with curved indent guides. The row under the pointer gets a rounded highlight that cross-fades from row to row and shows its + and … actions; chevrons fold groups with a quick height tween. Arrow keys walk the tree, Right and Left open and close groups, Enter picks a row."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoTextField label="Root label" value={title} onValueChange={(next) => settings.set('title', next)} maxLength={28} />
          <DemoSwitch label="Row actions" checked={actions} onCheckedChange={(next) => settings.set('actions', next)} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/tree-sidebar/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex w-full flex-col items-center gap-3">
        <div className="w-full max-w-[340px] rounded-2xl bg-[#f3f3f3] py-4 pr-3 dark:bg-neutral-900">
          <TreeSidebar
            items={buildTree(title)}
            onSelect={(node) => setLast(`Opened “${node.label}”`)}
            onAdd={actions ? (node) => setLast(`Add to “${node.label}”`) : undefined}
            onMore={actions ? (node) => setLast(`More for “${node.label}”`) : undefined}
          />
        </div>
        <p className="m-0 h-5 text-sm text-muted-foreground" aria-live="polite">
          {last ?? 'Hover a row, or fold a group'}
        </p>
      </div>
    </DemoPage>
  )
}
