import { useEffect, useRef, useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSwatches,
  DemoSwitch,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { INVITE_SAMPLES } from '@/components/shared/invite-card'
import {
  FOLDER_TONES,
  NewFolder,
  type FolderColor,
  type NewFolderSize,
} from '@/components/ui/new-folder'

import { FolderContents, type CardFolder } from './FolderContents'

const COLOR_NAMES = Object.keys(FOLDER_TONES) as FolderColor[]
const SWATCHES = Object.fromEntries(
  COLOR_NAMES.map((name) => [name, FOLDER_TONES[name].front]),
) as Record<FolderColor, string>
/** What new folders are, one after another, while every folder has its own colour. */
const RUN: readonly FolderColor[] = ['purple', 'amber', 'rose', 'turquoise', 'navy', 'lime', 'plum']

const { event, pdf, doc, sheet, slides, photos, voice, note } = INVITE_SAMPLES

const START: CardFolder[] = [
  {
    id: 'studio',
    name: 'Studio papers',
    color: 'blue',
    works: [
      { id: 'sheet', card: sheet },
      { id: 'slides', card: slides },
      { id: 'pdf', card: pdf },
    ],
  },
  {
    id: 'vietnam',
    name: 'Vietnam',
    color: 'coral',
    works: [
      { id: 'doc', card: doc },
      { id: 'event', card: event },
      { id: 'photos', card: photos },
    ],
  },
  {
    id: 'band',
    name: 'Band',
    color: 'green',
    works: [
      { id: 'note', card: note },
      { id: 'voice', card: voice },
    ],
  },
]
/** What arrives in a new folder, and when, in ms. */
const ARRIVALS = [
  { card: photos, delay: 900 },
  { card: note, delay: 1700 },
  { card: pdf, delay: 2500 },
]

const SIZES: readonly NewFolderSize[] = ['default', 'compact']
const SIZE_LABELS: Record<NewFolderSize, string> = { default: 'Default', compact: 'Compact' }

const DEFAULTS = {
  size: 'default' as NewFolderSize,
  color: 'paper' as FolderColor,
  mixed: true,
  label: 'New collection',
  fillsItself: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'folders',
    type: 'FolderData[]',
    description:
      'The folders in order: `{ id, name, color?, works }`. A work is `{ id, card }` with the content of an Invite Card, or `{ id, art }` with a picture of your own.',
  },
  {
    name: 'onCreate',
    type: '(name: string) => void',
    description: 'Called with the new name. Add the folder at the end of the list.',
  },
  {
    name: 'onOpen',
    type: '(folder: FolderData) => void',
    description: 'Makes the folders pressable.',
  },
  {
    name: 'size',
    type: "'default' | 'compact'",
    default: "'default'",
    description: 'Compact is a list of slim rows, for a sidebar or a menu.',
  },
  {
    name: 'color',
    type: 'FolderColor',
    default: "'paper'",
    description: `The colour of folders without one of their own, and of the next one. One of ${COLOR_NAMES.length}: ${COLOR_NAMES.join(', ')}.`,
  },
  {
    name: 'label',
    type: 'string',
    default: "'New collection'",
    description: 'What the dashed outline says.',
  },
  {
    name: 'placeholder',
    type: 'string',
    default: "'Collection name'",
    description: 'What the text field asks for.',
  },
  { name: 'maxLength', type: 'number', default: '40', description: 'The longest name.' },
  {
    name: 'copy',
    type: 'Partial<NewFolderCopy>',
    description: 'The words on the buttons, and the line that counts the works.',
  },
  { name: '...props', type: "ComponentProps<'ul'>", description: 'Any other list attribute.' },
]

export function NewFolderPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { size, color, mixed, label, fillsItself } = settings.values
  const [folders, setFolders] = useState(START)
  const [openId, setOpenId] = useState<string | null>(null)
  const timers = useRef<number[]>([])

  useEffect(() => {
    const running = timers.current
    return () => running.forEach((timer) => window.clearTimeout(timer))
  }, [])

  const nextColor = mixed ? RUN[(folders.length - START.length) % RUN.length] : color
  const shown = mixed ? folders : folders.map((folder) => ({ ...folder, color }))
  const open = folders.find((folder) => folder.id === openId)

  const handleCreate = (name: string) => {
    const id = `folder-${folders.length}`
    setFolders((current) => [...current, { id, name, color: nextColor, works: [] }])
    if (!fillsItself) return
    ARRIVALS.forEach(({ card, delay }, index) => {
      const work = { id: `${id}-${index}`, card }
      const arrive = () =>
        setFolders((current) =>
          current.map((folder) =>
            folder.id === id ? { ...folder, works: [...folder.works, work] } : folder,
          ),
        )
      timers.current.push(window.setTimeout(arrive, delay))
    })
  }

  return (
    <DemoPage
      eyebrow="ui / new-folder"
      title="New Folder"
      description="The dashed outline is the folder that is about to exist. Press it and its front rises with a text field, press Create and the name slides to its place. Folders come in every colour of the palette, and PDFs, photos, notes and voice messages look out of them."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Size"
            options={SIZES}
            value={size}
            onChange={(next) => settings.set('size', next)}
            format={(name) => SIZE_LABELS[name]}
          />
          <DemoSwatches
            label="Colour"
            colors={SWATCHES}
            separatorBefore="ink"
            value={mixed ? undefined : color}
            onChange={(next) => {
              settings.set('color', next)
              settings.set('mixed', false)
            }}
          />
          <DemoSwitch
            label="Each its own colour"
            checked={mixed}
            onCheckedChange={(next) => settings.set('mixed', next)}
          />
          <DemoTextField
            label="Label"
            value={label}
            maxLength={22}
            onValueChange={(next) => settings.set('label', next)}
          />
          <DemoSwitch
            label="Fill new folders"
            checked={fillsItself}
            onCheckedChange={(next) => settings.set('fillsItself', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: [
          'src/components/ui/new-folder/',
          'src/components/ui/invite-card/',
          'src/lib/colors.ts',
        ],
        usage: toUsageSnippet({
          component: 'NewFolder',
          from: '@/components/ui/new-folder',
          props: {
            folders: { expression: 'folders' },
            onCreate: { expression: 'addFolder' },
            onOpen: { expression: 'openFolder' },
            size,
            color,
            label,
          },
          defaults: { size: DEFAULTS.size, color: DEFAULTS.color, label: DEFAULTS.label },
        }),
        props: PROPS,
      }}
    >
      <div className="flex w-full flex-col items-center gap-2 py-8">
        <NewFolder
          aria-label="Collections"
          folders={shown}
          onCreate={handleCreate}
          onOpen={({ id }) => setOpenId(id === openId ? null : id)}
          size={size}
          color={nextColor}
          label={label}
          copy={{
            count: (cards) => (cards === 0 ? 'Empty' : cards === 1 ? '1 card' : `${cards} cards`),
          }}
          className={size === 'default' ? 'sm:flex-wrap sm:justify-center' : 'mb-4'}
        />
        {open ? (
          <FolderContents key={open.id} folder={open} />
        ) : (
          <p className="px-6 text-center text-sm text-balance text-muted-foreground">
            Name a collection, or press a folder to see its cards.
          </p>
        )}
      </div>
    </DemoPage>
  )
}
