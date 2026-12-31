import { motion, useReducedMotion } from 'motion/react'

import { EASE_OUT, NAME_AS_LABEL, NAME_IN_FIELD } from './new-folder.constants'
import { FolderCount } from './FolderCount'

type FolderLabelProps = {
  name: string
  count: string
  /** Lets the name travel here from the text field it was typed in. */
  isJustNamed: boolean
}

const at = ({ x, y }: { x: number; y: number }) => `translate(${x}px, ${y}px)`

/** The name and the number of works, on the front of the folder. */
export function FolderLabel({ name, count, isJustNamed }: FolderLabelProps) {
  const reduced = useReducedMotion()
  const travels = isJustNamed && !reduced

  return (
    <>
      <motion.p
        initial={travels ? { transform: at(NAME_IN_FIELD) } : false}
        animate={{ transform: at(NAME_AS_LABEL) }}
        transition={{ duration: 0.3, delay: 0.08, ease: EASE_OUT }}
        className="absolute top-0 left-0 w-52 truncate text-left text-base leading-6 font-medium text-(--folder-ink)"
      >
        {name}
      </motion.p>
      <span className="absolute bottom-3.5 left-[15px] grid text-left text-sm leading-5 text-(--folder-quiet)">
        <FolderCount count={count} isJustNamed={isJustNamed} />
      </span>
    </>
  )
}
