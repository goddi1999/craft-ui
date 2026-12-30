import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { EASE_OUT, NAME_AS_LABEL, NAME_IN_FIELD } from './new-folder.constants'

type FolderLabelProps = {
  name: string
  count: string
  /** Lets the name travel here from the text field it was typed in. */
  isJustNamed: boolean
}

const at = ({ x, y }: { x: number; y: number }) => `translate(${x}px, ${y}px)`

/** The name and the number of works. The number changes behind a short blur. */
export function FolderLabel({ name, count, isJustNamed }: FolderLabelProps) {
  const reduced = useReducedMotion()
  const travels = isJustNamed && !reduced

  return (
    <>
      <motion.p
        initial={travels ? { transform: at(NAME_IN_FIELD) } : false}
        animate={{ transform: at(NAME_AS_LABEL) }}
        transition={{ duration: 0.3, delay: 0.08, ease: EASE_OUT }}
        className="absolute top-0 left-0 w-52 truncate text-left text-base leading-6 font-medium"
      >
        {name}
      </motion.p>
      <span className="absolute bottom-3.5 left-[15px] grid text-left text-sm leading-5 text-(--folder-quiet)">
        <AnimatePresence initial={isJustNamed}>
          <motion.span
            key={count}
            initial={{ opacity: 0, filter: 'blur(4px)', transform: 'translateY(3px)' }}
            animate={{
              opacity: 1,
              filter: 'blur(0px)',
              transform: 'translateY(0px)',
              transition: { duration: 0.2, delay: 0.12 },
            }}
            exit={{
              opacity: 0,
              filter: 'blur(4px)',
              transform: 'translateY(-2px)',
              transition: { duration: 0.12 },
            }}
            className="col-start-1 row-start-1"
          >
            {count}
          </motion.span>
        </AnimatePresence>
      </span>
    </>
  )
}
