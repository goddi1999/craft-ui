import { AnimatePresence, motion } from 'motion/react'

type FolderCountProps = { count: string; isJustNamed: boolean }

/** The number of works, which changes behind a short blur. Its parent has to be a grid. */
export function FolderCount({ count, isJustNamed }: FolderCountProps) {
  return (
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
  )
}
