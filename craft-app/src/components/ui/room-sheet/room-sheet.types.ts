import type { LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'

export type RoomPerson = {
  id: string
  name: string
  role: string
  avatar: string
}

export type RoomSetting = {
  id: string
  title: string
  description: string
  /** Icons inside the switch, off and on. */
  off: LucideIcon
  on: LucideIcon
  defaultOn?: boolean
}

export type RoomDraft = {
  name: string
  description: string
  /** Ids of the people in the room. */
  members: string[]
  /** Ids of the settings that are on. */
  settings: string[]
  /** The picked time, or `null` for right away. */
  slot: string | null
}

export type RoomSheetProps = Omit<ComponentProps<'form'>, 'children' | 'onSubmit'> & {
  /** Everyone who can be added; “Add” brings in the next one. */
  people: readonly RoomPerson[]
  /** Ids of the people already in the room. The first one is you and cannot be removed. */
  defaultMembers: readonly string[]
  settings: readonly RoomSetting[]
  /** Times the schedule card steps through. */
  slots: readonly string[]
  /** Creates the room. The button waits for the promise and then shows a check. */
  onCreate?: (draft: RoomDraft) => void | Promise<void>
}
