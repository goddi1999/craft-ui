import type { ComponentProps, ReactNode } from 'react'

import type { InviteCardContent } from '@/components/ui/invite-card'

import type { FolderColor } from './new-folder.tones'

/** What sticks out of a folder: an invite card, or any picture of your own. */
export type FolderWork = { id: string } & (
  | {
      /** The content of an `InviteCard`: a file, photos, a voice message, a note or an event. */
      card: InviteCardContent
    }
  | {
      /** Fills the card: an image, a drawing, anything that can take the full size. */
      art: ReactNode
    }
)

export type FolderData = {
  id: string
  name: string
  /** The colour of this folder. Without one it takes the `color` of the list. */
  color?: FolderColor
  works: readonly FolderWork[]
}

export type NewFolderCopy = {
  create: string
  cancel: string
  /** The line under the name. */
  count: (works: number) => string
}

/** `default` is a row of large folders, `compact` a list of slim rows with a small one. */
export type NewFolderSize = 'default' | 'compact'

export type NewFolderProps = Omit<ComponentProps<'ul'>, 'children' | 'color' | 'onSelect'> & {
  /** The folders in order. Add the new one at the end when `onCreate` is called. */
  folders: readonly FolderData[]
  onCreate: (name: string) => void
  /** Makes the folders pressable. */
  onOpen?: (folder: FolderData) => void
  /** @default 'default' */
  size?: NewFolderSize
  /** The colour of folders without one of their own, and of the next one. @default 'paper' */
  color?: FolderColor
  /** What the empty folder says. */
  label?: string
  /** What the text field asks for. */
  placeholder?: string
  maxLength?: number
  copy?: Partial<NewFolderCopy>
}

/** `new` is the dashed outline, `naming` shows the text field, `folder` is a real folder. */
export type FolderMode = 'new' | 'naming' | 'folder'

export type FolderTileProps = {
  /** Missing on the last tile, until its name is set. */
  folder?: FolderData
  color: FolderColor
  label: string
  placeholder: string
  maxLength: number
  copy: NewFolderCopy
  /** Fades in, because the tile before it has just become a folder. */
  isNext: boolean
  onCreate: (name: string) => void
  onOpen?: (folder: FolderData) => void
}
