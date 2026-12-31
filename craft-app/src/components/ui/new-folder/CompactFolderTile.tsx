import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { COMPACT_SCALE, EASE_OUT, FOLDER } from './new-folder.constants'
import { toFolderStyle } from './new-folder.tones'
import type { FolderTileProps } from './new-folder.types'
import { FolderCount } from './FolderCount'
import { FolderNaming } from './FolderNaming'
import { FolderShape } from './FolderShape'
import { useFolderTile } from './use-folder-tile'

const PRESSABLE =
  'absolute inset-0 touch-manipulation rounded-2xl outline-none select-none focus-visible:ring-2 focus-visible:ring-ring [@media(hover:hover)]:hover:bg-foreground/5 active:bg-foreground/8'

/** The same three states in a slim row: a small folder, and its name or the text field beside it. */
export function CompactFolderTile({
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
      initial={isNext ? { opacity: 0, transform: `translateY(${reduced ? 0 : -8}px)` } : false}
      animate={{ opacity: 1, transform: 'translateY(0px)' }}
      transition={{ duration: 0.25, delay: 0.2, ease: EASE_OUT }}
      onPointerEnter={(event) => event.pointerType === 'mouse' && setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      data-mode={mode}
      className="group/tile relative flex h-15 list-none items-center gap-3 px-2"
    >
      {/* under the text, so that the whole row can be pressed */}
      {mode === 'new' && (
        <button
          ref={openerRef}
          type="button"
          aria-label={label}
          onClick={startNaming}
          className={PRESSABLE}
        />
      )}
      {folder && onOpen && (
        <button
          type="button"
          aria-label={`${folder.name}, ${copy.count(folder.works.length)}`}
          onClick={() => onOpen(folder)}
          onFocus={(event) => setIsHovered(event.currentTarget.matches(':focus-visible'))}
          onBlur={() => setIsHovered(false)}
          className={PRESSABLE}
        />
      )}

      {/* only the folder has the colour: the text stands on the page */}
      <span
        className="pointer-events-none relative shrink-0"
        style={{
          width: FOLDER.width * COMPACT_SCALE,
          height: FOLDER.height * COMPACT_SCALE,
          ...toFolderStyle(color),
        }}
      >
        <span
          className="absolute top-0 left-0 block origin-top-left"
          style={{
            width: FOLDER.width,
            height: FOLDER.height,
            transform: `scale(${COMPACT_SCALE})`,
          }}
        >
          <FolderShape
            mode={mode}
            works={folder?.works}
            isPeeking={isPeeking}
            scale={COMPACT_SCALE}
          />
        </span>
      </span>

      <div className="pointer-events-none relative flex h-full min-w-0 flex-1 items-center">
        {folder && (
          <div className="grid min-w-0">
            <motion.p
              initial={isJustNamed && !reduced ? { transform: 'translate(10px, 10px)' } : false}
              animate={{ transform: 'translate(0px, 0px)' }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
              className="truncate text-base leading-6 font-medium"
            >
              {folder.name}
            </motion.p>
            <span className="grid text-sm leading-5 text-(--folder-quiet)">
              <FolderCount count={copy.count(folder.works.length)} isJustNamed={isJustNamed} />
            </span>
          </div>
        )}
        {mode === 'new' && (
          <span aria-hidden="true" className="truncate text-base font-medium">
            {label}
          </span>
        )}
        <AnimatePresence initial={false}>
          {mode === 'naming' && (
            <FolderNaming
              key="naming"
              size="compact"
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
    </motion.li>
  )
}
