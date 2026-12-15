import { useState } from 'react'

import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { PhoneFrame } from '@/components/ui/phone-frame'
import {
  DEFAULT_MEMBERS,
  DEFAULT_PEOPLE,
  DEFAULT_SETTINGS,
  DEFAULT_SLOTS,
  RoomSheet,
  type RoomDraft,
} from '@/components/ui/room-sheet'

const PROPS: DemoPropDoc[] = [
  {
    name: 'people',
    type: 'RoomPerson[]',
    description: 'Everyone who can be added: id, name, role and avatar.',
  },
  {
    name: 'defaultMembers',
    type: 'string[]',
    description: 'Ids of the people already in. The first one is you and cannot be removed.',
  },
  {
    name: 'settings',
    type: 'RoomSetting[]',
    description: 'The switch cards: id, title, description, an icon for off and on, defaultOn.',
  },
  { name: 'slots', type: 'string[]', description: 'Times the schedule card steps through.' },
  {
    name: 'onCreate',
    type: '(draft: RoomDraft) => void | Promise<void>',
    description: 'Creates the room. The button waits for the promise and then shows a check.',
  },
  {
    name: '...props',
    type: "ComponentProps<'form'>",
    description: 'Any other form attribute, merged onto the root.',
  },
]

const USAGE = toUsageSnippet({
  component: 'RoomSheet',
  from: '@/components/ui/room-sheet',
  props: {
    people: { expression: 'people' },
    defaultMembers: { expression: "['you', 'diana']" },
    settings: { expression: 'settings' },
    slots: { expression: 'slots' },
    onCreate: { expression: 'createRoom' },
  },
})

/** Stands in for a server. */
const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms))

export function RoomSheetPage() {
  const [created, setCreated] = useState<RoomDraft | null>(null)

  const handleCreate = async (draft: RoomDraft) => {
    await wait(900)
    setCreated(draft)
  }

  return (
    <DemoPage
      eyebrow="ui / room-sheet"
      title="Room Sheet"
      align="stretch"
      description="A phone sheet for setting up a meeting room. Name it, add people and tap them to take them out, step through the times, flip the switches, then start: the button waits and confirms with a check."
      docs={{ paths: ['src/components/ui/room-sheet/'], usage: USAGE, props: PROPS }}
    >
      <div className="flex w-full flex-col items-center gap-2">
        <PhoneFrame>
          <div className="-mt-14 flex min-h-0 flex-1 bg-linear-to-b from-foreground/10 to-foreground/30 pt-16">
            <RoomSheet
              className="overflow-y-auto [scrollbar-width:none]"
              people={DEFAULT_PEOPLE}
              defaultMembers={DEFAULT_MEMBERS}
              settings={DEFAULT_SETTINGS}
              slots={DEFAULT_SLOTS}
              onCreate={handleCreate}
            />
          </div>
        </PhoneFrame>
        <p className="text-sm text-muted-foreground">
          {created
            ? `Created “${created.name}” with ${created.members.length} people, ${created.slot ?? 'starting now'}`
            : 'Nothing created yet'}
        </p>
      </div>
    </DemoPage>
  )
}
