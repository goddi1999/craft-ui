import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import { DEFAULT_COPY } from './new-folder.constants'
import type { NewFolderProps } from './new-folder.types'
import { FolderTile } from './FolderTile'

const COLORS =
  '[--folder-back:#dfdfe1] [--folder-front:#f3f3f4] [--folder-edge:rgb(255_255_255/0.8)] [--folder-quiet:#62626a] dark:[--folder-back:#3a3a3f] dark:[--folder-front:#26262a] dark:[--folder-edge:rgb(255_255_255/0.1)] dark:[--folder-quiet:#a6a6ae]'

/** A row of folders whose last place is a dashed outline that turns into the next folder. */
export function NewFolder({
  folders,
  onCreate,
  onOpen,
  label = 'New collection',
  placeholder = 'Collection name',
  maxLength = 40,
  copy,
  className,
  ...props
}: NewFolderProps) {
  const reduced = useReducedMotion()
  const list = useRef<HTMLUListElement>(null)
  const [startCount] = useState(folders.length)
  const count = folders.length
  const lastCount = useRef(count)

  // brings the next outline into view, and hands it the focus the closed form has lost
  useEffect(() => {
    if (count > lastCount.current) {
      const row = list.current
      row?.scrollTo({ left: row.scrollWidth, behavior: reduced ? 'auto' : 'smooth' })
      if (document.activeElement === document.body) {
        row?.querySelector<HTMLElement>('li:last-child button')?.focus({ preventScroll: true })
      }
    }
    lastCount.current = count
  }, [count, reduced])

  // places are the keys: the outline at the end stays the same tile when it becomes a folder
  const places = [...folders, undefined]

  return (
    <ul
      ref={list}
      data-slot="new-folder"
      className={cn(
        'flex w-full snap-x gap-3.5 overflow-x-auto overscroll-x-contain scroll-px-4 p-4 [scrollbar-width:none] sm:scroll-px-6 sm:p-6',
        COLORS,
        className,
      )}
      {...props}
    >
      {places.map((folder, place) => (
        <FolderTile
          key={place}
          folder={folder}
          label={label}
          placeholder={placeholder}
          maxLength={maxLength}
          copy={{ ...DEFAULT_COPY, ...copy }}
          isNext={place > startCount}
          onCreate={onCreate}
          onOpen={onOpen}
        />
      ))}
    </ul>
  )
}
