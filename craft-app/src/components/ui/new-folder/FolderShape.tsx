import { motion, useReducedMotion } from 'motion/react'

import { cn } from '@/lib/utils'

import { EASE_OUT, FOLDER, FOLDER_PATH, FRONT_TOP, PEEK } from './new-folder.constants'
import type { FolderMode, FolderWork } from './new-folder.types'
import { FolderWorks } from './FolderWorks'

type FolderShapeProps = {
  mode: FolderMode
  works: readonly FolderWork[] | undefined
  isPeeking: boolean
  /** How much smaller the folder is shown. The dashes are drawn thicker to make up for it. */
  scale?: number
}

const FILL: Record<FolderMode, string> = {
  new: 'fill-transparent',
  naming: 'fill-(--folder-back)',
  folder: 'fill-(--folder-back)',
}

/** The folder itself: its back, the works, and the frosted front that rises over them. */
export function FolderShape({ mode, works, isPeeking, scale = 1 }: FolderShapeProps) {
  const reduced = useReducedMotion()
  const frontTop = FRONT_TOP[mode] + (isPeeking ? PEEK.front : 0)

  return (
    <>
      <svg
        viewBox={`0 0 ${FOLDER.width} ${FOLDER.height}`}
        className="absolute inset-0 size-full overflow-visible"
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
          strokeWidth={1 / scale}
          strokeDasharray={scale === 1 ? '5 5' : `${3 / scale} ${2.5 / scale}`}
          className={cn(
            'stroke-foreground/30 transition-[opacity,stroke] duration-200',
            '[@media(hover:hover)]:group-hover/tile:stroke-foreground/50',
            mode !== 'new' && 'opacity-0',
          )}
        />
      </svg>
      {/* open at the top, so the works may look over the edge */}
      <div className="absolute inset-0 [clip-path:inset(-24px_0_0_0_round_0_0_20px_20px)]">
        {works && <FolderWorks works={works} isPeeking={isPeeking} />}
        <motion.div
          aria-hidden="true"
          initial={false}
          animate={{ transform: `translateY(${frontTop}px)`, opacity: mode === 'new' ? 0 : 1 }}
          transition={{ duration: reduced ? 0 : 0.25, ease: EASE_OUT }}
          className="absolute inset-0 z-50 rounded-t-[20px] bg-linear-to-b from-(--folder-front)/62 to-(--folder-front) to-[42px] shadow-[inset_0_1px_0_var(--folder-edge),0_-1px_6px_rgb(0_0_0/0.05)] backdrop-blur-[10px]"
        />
      </div>
    </>
  )
}
