import { ImagePlus, Pencil, Plus, TextAlignStart, Trash2 } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import { useRef, useState, type FormEvent } from 'react'

import { cn } from '@/lib/utils'

import {
  CreateButton,
  RoomField,
  RoomMember,
  RoundButton,
  ScheduleCard,
  SwitchCard,
} from './room-sheet-parts'
import type { RoomSheetProps } from './room-sheet.types'
import { useRoomDraft } from './use-room-draft'

/**
 * The sheet for setting up a meeting room: name it, bring people in, pick a time, flip a few
 * switches and start. The button needs a name, waits for `onCreate`, then confirms with a check.
 */
export function RoomSheet({
  people,
  defaultMembers,
  settings,
  slots,
  onCreate,
  className,
  ...props
}: RoomSheetProps) {
  const room = useRoomDraft({ people, defaultMembers, settings, slots, onCreate })
  const { draft, nextPerson } = room
  const nameRef = useRef<HTMLInputElement>(null)
  const [needsName, setNeedsName] = useState(false)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!draft.name.trim()) {
      setNeedsName(true)
      nameRef.current?.focus()
      return
    }
    void room.create()
  }

  const handleName = (name: string) => {
    setNeedsName(false)
    room.update({ name })
  }

  const handleReset = () => {
    setNeedsName(false)
    room.reset()
  }

  return (
    <form
      noValidate
      {...props}
      onSubmit={handleSubmit}
      data-slot="room-sheet"
      className={cn(
        'flex w-full flex-col gap-5 rounded-t-[2.5rem] bg-background px-4 pt-5 pb-7 text-foreground',
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <RoundButton icon={Pencil} label="Edit the name" onClick={() => nameRef.current?.focus()} />
        <div className="text-center">
          <h2 className="text-lg tracking-tight">Create a room</h2>
          <p className="text-xs text-muted-foreground">Settings</p>
        </div>
        <RoundButton icon={Trash2} label="Start over" onClick={handleReset} />
      </div>

      <div className="divide-y divide-border rounded-3xl bg-muted">
        <RoomField
          raised
          icon={ImagePlus}
          label="Room name"
          value={draft.name}
          invalid={needsName}
          inputRef={nameRef}
          onChange={handleName}
        />
        <RoomField
          icon={TextAlignStart}
          label="Add description"
          value={draft.description}
          onChange={(description) => room.update({ description })}
        />
      </div>

      <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none]">
        <li className="w-16 shrink-0 text-center">
          <button
            type="button"
            aria-label={nextPerson ? `Add ${nextPerson.name}` : 'Everyone is in the room'}
            disabled={!nextPerson}
            onClick={room.addMember}
            className="mx-auto grid size-12 place-items-center rounded-full border outline-none transition-[scale,opacity] duration-150 ease-out focus-visible:ring-2 focus-visible:ring-ring active:scale-95 disabled:opacity-40"
          >
            <Plus aria-hidden className="size-4" />
          </button>
          <span className="mt-1.5 block text-xs">Add</span>
          <span className="block text-[0.6875rem] text-muted-foreground">Member</span>
        </li>
        <AnimatePresence initial={false} mode="popLayout">
          {room.members.map((person, index) => (
            <RoomMember
              key={person.id}
              person={person}
              onRemove={index === 0 ? undefined : () => room.removeMember(person.id)}
            />
          ))}
        </AnimatePresence>
      </ul>

      <div>
        <h3 className="mb-2 px-1 text-sm text-muted-foreground">Settings</h3>
        <div className="-mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 py-0.5 [scrollbar-width:none]">
          <ScheduleCard slot={draft.slot} onNext={room.nextSlot} />
          {settings.map((setting) => (
            <SwitchCard
              key={setting.id}
              setting={setting}
              on={draft.settings.includes(setting.id)}
              onToggle={() => room.toggleSetting(setting.id)}
            />
          ))}
        </div>
      </div>

      <div className="mt-auto">
        {room.failed && (
          <p role="alert" className="mb-2 text-center text-xs text-destructive">
            The room could not be created. Try again.
          </p>
        )}
        <CreateButton status={room.status} />
      </div>
    </form>
  )
}
