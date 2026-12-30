import { useEffect, useRef, useState } from 'react'

import {
  DemoSettings,
  DemoSwitch,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { NewFolder, type FolderData } from '@/components/ui/new-folder'

import { toWork } from './new-folder.art'

const START: FolderData[] = [
  { id: 'rooms', name: 'Rooms', works: [toWork('chair', 5), toWork('plant', 4)] },
]

const DEFAULTS = { label: 'New collection', fillsItself: true }
/** When the first works arrive in a new folder, in ms. */
const ARRIVALS = [900, 1700, 2500]

const PROPS: DemoPropDoc[] = [
  {
    name: 'folders',
    type: 'FolderData[]',
    description: 'The folders in order: `{ id, name, works: { id, art }[] }`.',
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
  const { label, fillsItself } = settings.values
  const [folders, setFolders] = useState(START)
  const nextArt = useRef(0)
  const timers = useRef<number[]>([])

  useEffect(() => {
    const running = timers.current
    return () => running.forEach((timer) => window.clearTimeout(timer))
  }, [])

  const addWork = (folderId: string) => {
    const art = nextArt.current++
    setFolders((current) =>
      current.map((folder) =>
        folder.id === folderId
          ? { ...folder, works: [...folder.works, toWork(`work-${art}`, art)] }
          : folder,
      ),
    )
  }

  const handleCreate = (name: string) => {
    const id = `folder-${folders.length}`
    setFolders((current) => [...current, { id, name, works: [] }])
    if (!fillsItself) return
    ARRIVALS.forEach((delay) => {
      timers.current.push(window.setTimeout(() => addWork(id), delay))
    })
  }

  return (
    <DemoPage
      eyebrow="ui / new-folder"
      title="New Folder"
      description="The dashed outline is the folder that is about to exist. Press it and its front rises with a text field, press Create and the name slides to its place while the next outline steps in beside it."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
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
        paths: ['src/components/ui/new-folder/'],
        usage: toUsageSnippet({
          component: 'NewFolder',
          from: '@/components/ui/new-folder',
          props: {
            folders: { expression: 'folders' },
            onCreate: { expression: 'addFolder' },
            label,
          },
          defaults: { label: 'New collection' },
        }),
        props: PROPS,
      }}
    >
      <div className="flex w-full flex-col items-center gap-2 py-8">
        <NewFolder
          aria-label="Collections"
          folders={folders}
          onCreate={handleCreate}
          onOpen={(folder) => addWork(folder.id)}
          label={label}
        />
        <p className="px-6 text-center text-sm text-balance text-muted-foreground">
          Name a collection. Press a folder to put one more work in.
        </p>
      </div>
    </DemoPage>
  )
}
