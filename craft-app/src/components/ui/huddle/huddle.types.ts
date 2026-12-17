import type { ComponentProps, ReactNode } from 'react'

export type HuddlePerson = {
  id: string
  name: string
  /** A photo. Without one, the person is an orb of light. */
  image?: string
}

export type HuddleProps = Omit<ComponentProps<'section'>, 'children' | 'title'> & {
  /** Everyone in the room without you. */
  people: readonly HuddlePerson[]
  /** You, last in the row once you have joined. */
  you: HuddlePerson
  joined: boolean
  onJoinedChange: (joined: boolean) => void
  muted: boolean
  onMutedChange: (muted: boolean) => void
  /** The id of whoever is talking. Shown only while you are in the room. */
  speaking?: string
  /** @default 'Huddle' */
  title?: string
  /** More round keys between mute and leave, such as a menu. Shown while you are in the room. */
  actions?: ReactNode
}
