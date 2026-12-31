import type { NewFolderCopy } from './new-folder.types'

export const EASE_OUT = [0.23, 1, 0.32, 1] as const

export const FOLDER = { width: 240, height: 176 } as const

/** A folder with its tab on the left, drawn half a px inside so the dashes are not cut. */
export const FOLDER_PATH =
  'M20 .5H78C96 .5 97 17.5 116 17.5H220A19.5 19.5 0 0 1 239.5 37V156A19.5 19.5 0 0 1 220 175.5H20A19.5 19.5 0 0 1 .5 156V20A19.5 19.5 0 0 1 20 .5Z'

/** The folder in a compact row: 60 x 44 px. */
export const COMPACT_SCALE = 0.25

/** Where the front starts, in px from the top of the folder. */
export const FRONT_TOP = { new: 100, naming: 54, folder: 80 } as const
/** How far the front gives way and the works come up under a pointer, in px. */
export const PEEK = { front: 8, works: 5 } as const

/** The typed name: where it stands in the text field, and as the label. Px from the folder. */
export const NAME_IN_FIELD = { x: 28, y: 78 } as const
export const NAME_AS_LABEL = { x: 15, y: 119 } as const

export const RISE = { type: 'spring', duration: 0.5, bounce: 0.22 } as const
export const WORK = { width: 110, height: 116 } as const

/** Places of the works, by how many there are: left, right, then the middle in front. */
export const WORK_SPOTS = {
  1: [{ x: 0, y: 24, rotate: -2 }],
  2: [
    { x: -36, y: 26, rotate: -5 },
    { x: 36, y: 22, rotate: 3 },
  ],
  3: [
    { x: -52, y: 33, rotate: -6 },
    { x: 52, y: 31, rotate: 6 },
    { x: 0, y: 22, rotate: -1 },
  ],
} as const

export const DEFAULT_COPY: NewFolderCopy = {
  create: 'Create',
  cancel: 'Cancel',
  count: (works) => (works === 0 ? 'Empty' : works === 1 ? '1 work' : `${works} works`),
}
