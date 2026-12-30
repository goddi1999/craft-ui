import type { ComponentProps, ReactNode } from 'react'

export type FolderWork = {
  id: string
  /** Fills the card: an image, a drawing, anything that can take the full size. */
  art: ReactNode
}

export type FolderData = {
  id: string
  name: string
  works: readonly FolderWork[]
}

export type NewFolderCopy = {
  create: string
  cancel: string
  /** The line under the name. */
  count: (works: number) => string
}

export type NewFolderProps = Omit<ComponentProps<'ul'>, 'children' | 'onSelect'> & {
  /** The folders in order. Add the new one at the end when `onCreate` is called. */
  folders: readonly FolderData[]
  onCreate: (name: string) => void
  /** Makes the folders pressable. */
  onOpen?: (folder: FolderData) => void
  /** What the empty folder says. */
  label?: string
  /** What the text field asks for. */
  placeholder?: string
  maxLength?: number
  copy?: Partial<NewFolderCopy>
}

/** `new` is the dashed outline, `naming` shows the text field, `folder` is a real folder. */
export type FolderMode = 'new' | 'naming' | 'folder'
