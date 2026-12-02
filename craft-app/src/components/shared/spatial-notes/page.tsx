import { useMemo, useState } from 'react'

import { DemoAction, DemoSettings, DemoTextField, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { SpatialNotes, type SpatialNote } from '@/components/ui/spatial-notes'

const LOREM =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.'

const buildNotes = (title: string): SpatialNote[] => [
  {
    id: 'spatial',
    kind: 'doc',
    x: -380,
    y: -190,
    doc: {
      title,
      lede: 'Capture ideas, thoughts and inspiration in a way that promotes clear thinking. Notes are automatically beautiful. Keep to-dos and stickies to the side, but close at hand while writing.',
      todos: ['Listed thing one', 'Listed thing two', 'Listed thing three'],
      sections: [
        { heading: 'Lorem ipsum', text: LOREM },
        { heading: 'Dolor sit amet', text: LOREM },
        { heading: 'Consectetur', text: LOREM },
      ],
    },
  },
  {
    id: 'free-flow',
    kind: 'doc',
    x: -196,
    y: -170,
    doc: {
      title: 'Free flowing organisation to collect your thoughts',
      lede: 'A canvas where nothing has to be in its place yet.',
      sections: [
        { heading: 'Why a canvas', text: LOREM },
        { heading: 'What goes here', text: LOREM },
      ],
    },
  },
  { id: 'draft', kind: 'sticky', tone: 'grey', text: 'Draft version', x: -96, y: -60 },
  {
    id: 'meeting',
    kind: 'doc',
    x: -330,
    y: 40,
    doc: {
      title: 'Meeting notes',
      lede: 'Thursday sync, design and engineering.',
      todos: ['Share the outline', 'Book the review', 'Collect feedback'],
      sections: [{ heading: 'Notes', text: LOREM }],
    },
  },
  { id: 'change', kind: 'sticky', tone: 'lime', text: 'Change it up, then sleep on it', x: -170, y: 92, rotate: -3 },
  { id: 'final', kind: 'sticky', tone: 'mint', text: 'Final version', x: -122, y: 150, rotate: 4 },
  { id: 'bay', kind: 'photo', src: '/lightbox/1-640w.webp', alt: 'A bay of limestone islands with boats', x: 70, y: -210, rotate: -4 },
  { id: 'trees', kind: 'photo', src: '/lightbox/2-640w.webp', alt: 'A river under arching trees', x: 250, y: -120, rotate: 3 },
  { id: 'temple', kind: 'photo', src: '/lightbox/3-640w.webp', alt: 'A temple among green cliffs on a river', x: 40, y: 10, rotate: 2 },
  { id: 'city', kind: 'photo', src: '/lightbox/6-640w.webp', alt: 'A city skyline at sunset over a river', x: 230, y: 90, rotate: -5 },
]

const DEFAULTS = { title: 'Spatial organisation for thoughts, notes and other things.' }

const PROPS: DemoPropDoc[] = [
  { name: 'notes', type: 'SpatialNote[]', description: "Cards: { kind: 'doc', doc } | { kind: 'sticky', text, tone? } | { kind: 'photo', src, alt }, each with id, x, y, rotate?." },
  { name: 'title', type: 'string', default: "'Board'", description: 'Board name, top left and in the region label.' },
  { name: 'onArchiveChange', type: '(archivedIds) => void', description: 'Called when a card is archived or the toast’s Undo restores it.' },
  { name: 'className', type: 'string', description: 'Merged onto the board. Set a height; the board fills it.' },
]

export function SpatialNotesPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { title } = settings.values
  const [run, setRun] = useState(0)
  const notes = useMemo(() => buildNotes(title), [title])

  const usage = toUsageSnippet({
    component: 'SpatialNotes',
    from: '@/components/ui/spatial-notes',
    props: { notes: { expression: 'notes' }, title: 'Untitled board', className: 'h-[34rem]' },
  })

  return (
    <DemoPage
      eyebrow="ui / spatial-notes"
      title="Spatial Notes"
      description="A board of notes, stickies and photos you can drag anywhere. Click a document card and its paper grows to fill the board while the text scales up into the reading column; Back or Escape shrinks it home. Delete or Archive a card for an “Archived note” toast with Undo, and Tidy snaps the photos into a grid."
      align="stretch"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoTextField label="First document" value={title} onValueChange={(next) => settings.set('title', next)} maxLength={70} />
          <DemoAction onClick={() => setRun((current) => current + 1)}>Reset board</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/spatial-notes/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="w-full">
        <SpatialNotes key={`${run}-${title}`} notes={notes} title="Untitled board" className="h-[34rem]" />
      </div>
    </DemoPage>
  )
}
