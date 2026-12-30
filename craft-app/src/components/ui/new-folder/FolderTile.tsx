import { useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Plus } from 'lucide-react'

import { cn } from '@/lib/utils'

import { EASE_OUT, FOLDER, FOLDER_PATH, FRONT_TOP, PEEK } from './new-folder.constants'
import type { FolderData, FolderMode, NewFolderCopy } from './new-folder.types'
import { FolderLabel } from './FolderLabel'
import { FolderNaming } from './FolderNaming'
import { FolderWorks } from './FolderWorks'

type FolderTileProps = {
  /** Missing on the last tile, until its name is set. */
  folder?: FolderData
  label: string
  placeholder: string
  maxLength: number
  copy: NewFolderCopy
  /** Fades in, because the tile before it has just become a folder. */
  isNext: boolean
  onCreate: (name: string) => void
  onOpen?: (folder: FolderData) => void
}

const FILL: Record<FolderMode, string> = {
  new: 'fill-transparent',
  naming: 'fill-(--folder-back)',
  folder: 'fill-(--folder-back)',
}

/**
 * One tile for all three states, so the dashed outline, the form and the folder are the same
 * object that changes, not three that swap.
 */
export function FolderTile({
  folder,
  label,
  placeholder,
  maxLength,
  copy,
  isNext,
  onCreate,
  onOpen,
}: FolderTileProps) {
  const reduced = useReducedMotion()
  const opener = useRef<HTMLButtonElement>(null)
  const [isNaming, setIsNaming] = useState(false)
  const [isHovered, setIsHovered] = useState(false)
  const [startedEmpty] = useState(!folder)

  const mode: FolderMode = folder ? 'folder' : isNaming ? 'naming' : 'new'
  const isPeeking = isHovered && mode === 'folder' && folder!.works.length > 0
  const frontTop = FRONT_TOP[mode] + (isPeeking ? PEEK.front : 0)

  const cancel = () => {
    setIsNaming(false)
    // the outline is back after this render, and takes the focus it gave away
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }))
  }

  return (
    <motion.li
      initial={isNext ? { opacity: 0, transform: `translateX(${reduced ? 0 : -12}px)` } : false}
      animate={{ opacity: 1, transform: 'translateX(0px)' }}
      transition={{ duration: 0.25, delay: 0.32, ease: EASE_OUT }}
      onPointerEnter={(event) => event.pointerType === 'mouse' && setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      data-mode={mode}
      className="group/tile relative shrink-0 snap-start list-none"
      style={{ width: FOLDER.width, height: FOLDER.height }}
    >
      <div
        className={cn(
          'absolute inset-0 transition-transform duration-150 ease-out',
          mode === 'new' && 'has-[button:active]:scale-[0.98]',
        )}
      >
        <svg
          viewBox={`0 0 ${FOLDER.width} ${FOLDER.height}`}
          className="absolute inset-0 size-full"
          aria-hidden="true"
        >
          <path
            d={FOLDER_PATH}
            className={cn(
              'transition-[fill] duration-200',
              FILL[mode],
              mode === 'new' && '[@media(hover:hover)]:group-hover/tile:fill-foreground/5',
            )}
          />
          <path
            d={FOLDER_PATH}
            fill="none"
            strokeDasharray="5 5"
            className={cn(
              'stroke-foreground/30 transition-[opacity,stroke] duration-200',
              '[@media(hover:hover)]:group-hover/tile:stroke-foreground/50',
              mode !== 'new' && 'opacity-0',
            )}
          />
        </svg>
        {/* open at the top, so the works may look over the edge */}
        <div className="absolute inset-0 [clip-path:inset(-24px_0_0_0_round_0_0_20px_20px)]">
          {folder && <FolderWorks works={folder.works} isPeeking={isPeeking} />}
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={{
              transform: `translateY(${frontTop}px)`,
              opacity: mode === 'new' ? 0 : 1,
            }}
            transition={{ duration: reduced ? 0 : 0.25, ease: EASE_OUT }}
            className="absolute inset-0 z-50 rounded-t-[20px] bg-linear-to-b from-(--folder-front)/62 to-(--folder-front) to-[42px] shadow-[inset_0_1px_0_var(--folder-edge),0_-1px_6px_rgb(0_0_0/0.05)] backdrop-blur-[10px]"
          />
        </div>
      </div>

      <div className="absolute inset-0 z-10">
        {folder && (
          <FolderLabel
            name={folder.name}
            count={copy.count(folder.works.length)}
            isJustNamed={startedEmpty}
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
                onCancel={cancel}
              />
            )}
          </AnimatePresence>
        </div>
        <AnimatePresence initial={false}>
          {mode === 'new' && (
            <motion.button
              key="new"
              ref={opener}
              type="button"
              onClick={() => setIsNaming(true)}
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
