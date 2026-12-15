import { Bell, BellOff, Lock, LockOpen, Video, VideoOff } from 'lucide-react'

import type { RoomPerson, RoomSetting } from './room-sheet.types'

const face = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&crop=faces&w=128&h=128&q=80`

export const DEFAULT_PEOPLE: RoomPerson[] = [
  { id: 'you', name: 'You', role: 'Designer', avatar: face('1534528741775-53994a69daeb') },
  { id: 'diana', name: 'Diana', role: 'Designer', avatar: face('1438761681033-6461ffad8d80') },
  { id: 'harry', name: 'Harry', role: 'Manager', avatar: face('1500648767791-00dcc994a43e') },
  { id: 'noah', name: 'Noah', role: 'Engineer', avatar: face('1507003211169-0a1dd7228f2d') },
  { id: 'lena', name: 'Lena', role: 'Writer', avatar: face('1494790108377-be9c29b29330') },
]

export const DEFAULT_MEMBERS = ['you', 'diana', 'harry']

export const DEFAULT_SETTINGS: RoomSetting[] = [
  {
    id: 'private',
    title: 'Privacy',
    description: 'Make this room private',
    off: LockOpen,
    on: Lock,
    defaultOn: true,
  },
  {
    id: 'camera',
    title: 'Camera',
    description: 'Join with video on',
    off: VideoOff,
    on: Video,
  },
  {
    id: 'alerts',
    title: 'Alerts',
    description: 'Tell everyone when it starts',
    off: BellOff,
    on: Bell,
  },
]

export const DEFAULT_SLOTS = ['Today, 4:00 pm', 'Tomorrow, 10:00 am', 'Friday, 2:30 pm']

/** Ms the check stays on the button before it is ready again. */
export const DONE_MS = 1800

export const EASE_OUT = [0.23, 1, 0.32, 1] as const
export const MEMBER_SPRING = { type: 'spring', visualDuration: 0.3, bounce: 0.2 } as const
export const THUMB_SPRING = { type: 'spring', visualDuration: 0.22, bounce: 0.15 } as const
export const SWAP = { duration: 0.2, ease: EASE_OUT } as const
export const INSTANT = { duration: 0 } as const

/** The blue of the switch and the button: the accent token, deep enough for white text. */
export const ACCENT =
  'bg-[oklch(from_oklch(var(--oklch-blue))_calc(l-0.22)_calc(c+0.08)_calc(h+17))]'
