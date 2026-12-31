import { useRef, useState } from 'react'

import type { FolderData, FolderMode } from './new-folder.types'

/** The state of one place in the list: dashed outline, text field or folder. */
export function useFolderTile(folder: FolderData | undefined) {
  const openerRef = useRef<HTMLButtonElement>(null)
  const [isNaming, setIsNaming] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [startedEmpty] = useState(!folder)

  const mode: FolderMode = folder ? 'folder' : isNaming ? 'naming' : 'new'

  const cancelNaming = () => {
    setIsNaming(false)
    // the outline is back after this render, and takes the focus it gave away
    requestAnimationFrame(() => openerRef.current?.focus({ preventScroll: true }))
  }

  return {
    mode,
    openerRef,
    /** The folder was named here, so its name comes out of the text field. */
    isJustNamed: startedEmpty,
    isPeeking: isHovered && folder !== undefined && folder.works.length > 0,
    setIsHovered,
    startNaming: () => setIsNaming(true),
    cancelNaming,
  }
}
