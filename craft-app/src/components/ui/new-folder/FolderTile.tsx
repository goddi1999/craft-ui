import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Plus } from 'lucide-react'

import { cn } from '@/lib/utils'

import { EASE_OUT, FOLDER, FRONT_TOP } from './new-folder.constants'
import { toFolderStyle } from './new-folder.tones'
import type { FolderTileProps } from './new-folder.types'
import { FolderLabel } from './FolderLabel'
import { FolderNaming } from './FolderNaming'
import { FolderShape } from './FolderShape'
import { useFolderTile } from './use-folder-tile'

/**
 * One tile for all three states, so the dashed outline, the form and the folder are the same
 * object that changes, not three that swap.
 */
export function FolderTile({
  folder,
  color,
  label,
  placeholder,
  maxLength,
  copy,
  isNext,
  onCreate,
  onOpen,
}: FolderTileProps) {
  const reduced = useReducedMotion()
  const { mode, openerRef, isJustNamed, isPeeking, setIsHovered, startNaming, cancelNaming } =
    useFolderTile(folder)

  return (
    <motion.li
      initial={isNext ? { opacity: 0, transform: `translateX(${reduced ? 0 : -12}px)` } : false}
      animate={{ opacity: 1, transform: 'translateX(0px)' }}
      transition={{ duration: 0.25, delay: 0.32, ease: EASE_OUT }}
      onPointerEnter={(event) => event.pointerType === 'mouse' && setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      data-mode={mode}
      className="group/tile relative shrink-0 snap-start list-none"
      style={{ width: FOLDER.width, height: FOLDER.height, ...toFolderStyle(color) }}
    >
      <div
        className={cn(
          'absolute inset-0 transition-transform duration-150 ease-out',
          mode === 'new' && 'has-[button:active]:scale-[0.98]',
        )}
      >
        <FolderShape mode={mode} works={folder?.works} isPeeking={isPeeking} />
      </div>

      <div className="absolute inset-0 z-10">
        {folder && (
          <FolderLabel
            name={folder.name}
            count={copy.count(folder.works.length)}
            isJustNamed={isJustNamed}
          />
        )}
        {folder && onOpen && (
          <button
            type="button"
            aria-label={`${folder.name}, ${copy.count(folder.works.length)}`}
            onClick={() => onOpen(folder)}
            onFocus={(event) => setIsHovered(event.currentTarget.matches(':focus-visible'))}
            onBlur={() => setIsHovered(false)}
            className="absolute inset-0 touch-manipulation rounded-[20px] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          />
        )}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0"
          style={{ top: FRONT_TOP.naming }}
        >
          <AnimatePresence initial={false}>
            {mode === 'naming' && (
              <FolderNaming
                key="naming"
                placeholder={placeholder}
                maxLength={maxLength}
                createLabel={copy.create}
                cancelLabel={copy.cancel}
                onCreate={onCreate}
                onCancel={cancelNaming}
              />
            )}
          </AnimatePresence>
        </div>
        <AnimatePresence initial={false}>
          {mode === 'new' && (
            <motion.button
              key="new"
              ref={openerRef}
              type="button"
              onClick={startNaming}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.08 } }}
              transition={{ duration: 0.15 }}
              className="absolute inset-0 flex touch-manipulation flex-col items-start justify-end gap-2 rounded-[20px] p-[15px] text-base leading-6 font-medium outline-none select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Plus className="-ml-0.5 size-5" strokeWidth={2} aria-hidden="true" />
              {label}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.li>
  )
}
