import { X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion, useTransform } from 'motion/react'
import { useState } from 'react'

import { EASE_OUT, KIND_META, RING_WIDTH, TILE_RADIUS, TILE_SIZE } from './composer-panel.constants'
import type { ComposerAttachment } from './composer-panel.types'
import { isUploading } from './composer-panel.utils'
import { useUploadProgress } from './use-upload-progress'

import { cn } from '@/lib/utils'

/** Gap between the tile edge and the progress ring. */
const RING_GAP = 3
const RING_BOX = TILE_SIZE + (RING_GAP + RING_WIDTH) * 2
const RING_INSET = RING_WIDTH / 2
const RING_RECT = RING_BOX - RING_WIDTH
const RING_RADIUS = TILE_RADIUS + RING_GAP + RING_WIDTH / 2

const SWAP = { duration: 0.2, ease: EASE_OUT }

type AttachmentStripProps = {
  attachments: readonly ComposerAttachment[]
  simulate: boolean
  onRemove: (id: string) => void
  onComplete: (id: string) => void
}

/** A row of 56 px tiles above the prompt. Uploads land one after another. */
export function AttachmentStrip({
  attachments,
  simulate,
  onRemove,
  onComplete,
}: AttachmentStripProps) {
  const reduceMotion = useReducedMotion() ?? false
  const activeId = simulate ? attachments.find(isUploading)?.id : undefined
  const offscreen = reduceMotion
    ? { opacity: 0 }
    : { opacity: 0, scale: 0.96, x: -8, filter: 'blur(2px)' }

  return (
    <AnimatePresence initial={false}>
      {attachments.length > 0 && (
        <motion.div
          key="strip"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.24, ease: EASE_OUT }}
          className="overflow-hidden"
        >
          <motion.ul
            layoutScroll
            aria-label="Attachments"
            className="relative flex gap-0.5 overflow-x-auto px-[15px] pt-3 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            <AnimatePresence mode="popLayout">
              {attachments.map((attachment) => (
                <motion.li
                  key={attachment.id}
                  layout={!reduceMotion}
                  initial={offscreen}
                  animate={{ opacity: 1, scale: 1, x: 0, filter: 'blur(0px)' }}
                  exit={offscreen}
                  transition={{ duration: 0.26, ease: EASE_OUT }}
                  className="shrink-0 p-[5px]"
                >
                  <AttachmentTile
                    attachment={attachment}
                    active={attachment.id === activeId}
                    simulate={simulate}
                    reduceMotion={reduceMotion}
                    onRemove={() => onRemove(attachment.id)}
                    onComplete={() => onComplete(attachment.id)}
                  />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

type AttachmentTileProps = {
  attachment: ComposerAttachment
  active: boolean
  simulate: boolean
  reduceMotion: boolean
  onRemove: () => void
  onComplete: () => void
}

function AttachmentTile({
  attachment,
  active,
  simulate,
  reduceMotion,
  onRemove,
  onComplete,
}: AttachmentTileProps) {
  const progress = useUploadProgress({ attachment, active, simulate, onComplete })
  const dashOffset = useTransform(progress, (value) => 100 - value)
  const fill = useTransform(progress, (value) => value / 100)
  const percent = useTransform(progress, (value) => `${Math.round(value)}%`)
  const [cornerHovered, setCornerHovered] = useState(false)

  const uploading = isUploading(attachment)
  // Without a simulation every unfinished tile follows its own progress.
  const moving = uploading && (active || !simulate)
  const queued = uploading && !moving
  const showDismiss = !uploading || cornerHovered
  const meta = KIND_META[attachment.kind]
  const Icon = meta.icon
  const showImage = attachment.kind === 'image' && attachment.src !== undefined

  const swapIn = reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.6, filter: 'blur(4px)' }

  return (
    <div
      data-slot="composer-attachment"
      data-state={queued ? 'queued' : uploading ? 'uploading' : 'done'}
      title={attachment.name}
      className="relative"
      style={{ width: TILE_SIZE, height: TILE_SIZE }}
    >
      <div
        className={cn(
          'relative size-full overflow-hidden rounded-xl ring-1 ring-foreground/8 transition-[opacity,filter] duration-300 ring-inset',
          !showImage && meta.surface,
          queued && 'opacity-45 saturate-50',
        )}
      >
        {showImage ? (
          <img
            src={attachment.src}
            alt=""
            draggable={false}
            decoding="async"
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center gap-1 px-1.5 pt-1">
            <Icon className={cn('size-[18px]', meta.tint)} strokeWidth={1.8} aria-hidden />
            <span className="w-full truncate text-center text-[9px] leading-tight font-medium text-foreground/75">
              {attachment.name}
            </span>
          </div>
        )}
        {showImage && (
          <div className="pointer-events-none absolute inset-0 rounded-xl ring-1 ring-black/5 ring-inset" />
        )}

        {reduceMotion && uploading && (
          <div className="absolute inset-x-1.5 bottom-1.5 h-1 overflow-hidden rounded-full bg-background/70">
            <motion.div
              className="size-full origin-left rounded-full bg-(--composer-accent)"
              style={{ scaleX: fill }}
            />
          </div>
        )}
      </div>

      {!reduceMotion && (
        <motion.svg
          aria-hidden
          width={RING_BOX}
          height={RING_BOX}
          viewBox={`0 0 ${RING_BOX} ${RING_BOX}`}
          initial={false}
          // Only the tile that is actually uploading shows its ring: an empty round-capped
          // stroke still paints a dot at its start, which read as a tick on every queued tile.
          animate={{ opacity: moving ? 1 : 0, scale: moving ? 1 : 1.04 }}
          transition={{ duration: 0.3, ease: EASE_OUT }}
          className="pointer-events-none absolute"
          style={{ left: -(RING_GAP + RING_WIDTH), top: -(RING_GAP + RING_WIDTH) }}
        >
          <rect
            x={RING_INSET}
            y={RING_INSET}
            width={RING_RECT}
            height={RING_RECT}
            rx={RING_RADIUS}
            fill="none"
            strokeWidth={RING_WIDTH}
            className="stroke-foreground/8"
          />
          <motion.rect
            x={RING_INSET}
            y={RING_INSET}
            width={RING_RECT}
            height={RING_RECT}
            rx={RING_RADIUS}
            fill="none"
            strokeWidth={RING_WIDTH}
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray="100 100"
            className="stroke-(--composer-accent)"
            style={{ strokeDashoffset: dashOffset }}
          />
        </motion.svg>
      )}

      <button
        type="button"
        onClick={onRemove}
        onPointerEnter={() => setCornerHovered(true)}
        onPointerLeave={() => setCornerHovered(false)}
        onFocus={() => setCornerHovered(true)}
        onBlur={() => setCornerHovered(false)}
        aria-label={uploading ? `Cancel upload of ${attachment.name}` : `Remove ${attachment.name}`}
        className="absolute top-1 right-1 grid h-4 min-w-4 place-items-end rounded-full outline-none before:absolute before:-inset-1.5 focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.9] motion-reduce:active:scale-100"
      >
        <AnimatePresence initial={false}>
          {showDismiss ? (
            <motion.span
              key="dismiss"
              initial={swapIn}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={swapIn}
              transition={SWAP}
              className="col-start-1 row-start-1 grid size-4 place-items-center rounded-full bg-foreground/80 text-background shadow-sm backdrop-blur-sm"
            >
              <X className="size-2.5" strokeWidth={3} aria-hidden />
            </motion.span>
          ) : (
            <motion.span
              key="percent"
              initial={swapIn}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              exit={swapIn}
              transition={SWAP}
              className={cn(
                'col-start-1 row-start-1 flex h-4 min-w-[26px] items-center justify-center rounded-full bg-background/90 px-1 text-[9px] leading-none font-semibold tabular-nums shadow-sm ring-1 ring-foreground/6 backdrop-blur-sm',
                queued ? 'text-muted-foreground' : 'text-foreground',
              )}
            >
              <motion.span>{percent}</motion.span>
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    </div>
  )
}
