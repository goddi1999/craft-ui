import { useEffect, useRef, useState } from 'react'

import { DONE_MS } from './room-sheet.constants'
import type { RoomDraft, RoomSheetProps } from './room-sheet.types'

type RoomStatus = 'idle' | 'sending' | 'done'

type UseRoomDraftOptions = Pick<
  RoomSheetProps,
  'people' | 'defaultMembers' | 'settings' | 'slots' | 'onCreate'
>

const toggle = (list: string[], id: string) =>
  list.includes(id) ? list.filter((other) => other !== id) : [...list, id]

/** The room being set up, and everything the sheet can do to it. */
export function useRoomDraft({
  people,
  defaultMembers,
  settings,
  slots,
  onCreate,
}: UseRoomDraftOptions) {
  const blank = (): RoomDraft => ({
    name: '',
    description: '',
    members: [...defaultMembers],
    settings: settings.filter(({ defaultOn }) => defaultOn).map(({ id }) => id),
    slot: null,
  })
  const [draft, setDraft] = useState(blank)
  const [status, setStatus] = useState<RoomStatus>('idle')
  const [failed, setFailed] = useState(false)

  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const update = (change: Partial<RoomDraft>) => setDraft((last) => ({ ...last, ...change }))
  const waiting = people.filter(({ id }) => !draft.members.includes(id))

  const create = async () => {
    if (status !== 'idle') return
    setFailed(false)
    setStatus('sending')
    try {
      await onCreate?.({ ...draft, name: draft.name.trim() })
    } catch {
      setFailed(true)
      setStatus('idle')
      return
    }
    setStatus('done')
    timer.current = window.setTimeout(() => setStatus('idle'), DONE_MS)
  }

  return {
    draft,
    status,
    failed,
    /** In the order they were added. */
    members: draft.members.flatMap((id) => people.find((person) => person.id === id) ?? []),
    nextPerson: waiting.at(0),
    update,
    reset: () => setDraft(blank()),
    addMember: () => waiting[0] && update({ members: [...draft.members, waiting[0].id] }),
    removeMember: (id: string) =>
      update({ members: draft.members.filter((member) => member !== id) }),
    toggleSetting: (id: string) => update({ settings: toggle(draft.settings, id) }),
    /** Steps through the times, then back to none. */
    nextSlot: () => {
      const index = draft.slot === null ? -1 : slots.indexOf(draft.slot)
      update({ slot: slots.at(index + 1) ?? null })
    },
    create,
  }
}
