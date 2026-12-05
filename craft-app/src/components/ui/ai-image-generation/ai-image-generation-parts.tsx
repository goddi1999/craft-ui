import {
  Check,
  Copy,
  Download,
  Ellipsis,
  ImagePlus,
  RotateCcw,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from 'lucide-react'
import {
  animate,
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useTransform,
} from 'motion/react'
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { GridReveal } from '@/components/ui/grid-reveal'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

import {
  COPIED_MS,
  EASE_OUT,
  RATIO_ASPECT,
  RATIO_NUMBER,
  RATIOS,
  REVEAL_BLUR_PX,
  REVEAL_S,
  UNFOLD_S,
} from './ai-image-generation.constants'
import type {
  AiGeneratedImage,
  AiGeneration,
  AiImageRatio,
  AiImageReveal,
  AiTurn,
} from './ai-image-generation.types'
import { excerpt, fileName } from './ai-image-generation.utils'

const ICON_BUTTON =
  'grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 ease-out hover:bg-foreground/6 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] aria-pressed:text-foreground motion-reduce:active:scale-100'

/** Widest a frame gets per ratio, so tall images don't fill the whole thread. */
const FRAME_WIDTH: Record<AiImageRatio, string> = {
  '1:1': 'max-w-[360px]',
  '4:5': 'max-w-[320px]',
  '16:9': 'max-w-[520px]',
}

/** Copies text and swaps its icon to a check for a moment. */
function useCopy() {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = (text: string) => {
    void navigator.clipboard?.writeText(text)
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), COPIED_MS)
  }

  return { copied, copy }
}

/** Whole seconds left of `from`, ticking while `running`. */
function useCountdown(from: number, running: boolean) {
  const [left, setLeft] = useState(Math.round(from))

  useEffect(() => {
    if (!running) return
    const start = performance.now()
    const id = setInterval(() => {
      setLeft(Math.max(0, Math.ceil(from - (performance.now() - start) / 1000)))
    }, 250)
    return () => clearInterval(id)
  }, [from, running])

  return left
}

function SwapIcon({ swapped, from, to }: { swapped: boolean; from: ReactNode; to: ReactNode }) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={swapped ? 'to' : 'from'}
        initial={{ opacity: 0, scale: 0.6 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.6 }}
        transition={{ duration: 0.15, ease: EASE_OUT }}
        className="grid place-items-center"
      >
        {swapped ? to : from}
      </motion.span>
    </AnimatePresence>
  )
}

function RatioGlyph({ ratio }: { ratio: AiImageRatio }) {
  const size = { '1:1': 'h-3 w-3', '4:5': 'h-3.5 w-[11px]', '16:9': 'h-[9px] w-4' }[ratio]
  return <span aria-hidden className={cn('rounded-[3px] border-[1.5px] border-current', size)} />
}

export function RatioPicker({
  value,
  onValueChange,
  className,
}: {
  value: AiImageRatio
  onValueChange: (ratio: AiImageRatio) => void
  className?: string
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Aspect ratio"
      className={cn('flex items-center gap-1 rounded-xl bg-foreground/5 p-1', className)}
    >
      {RATIOS.map((ratio) => (
        <button
          key={ratio}
          type="button"
          role="radio"
          aria-checked={ratio === value}
          onClick={() => onValueChange(ratio)}
          className="flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground tabular-nums outline-none transition-[background-color,color,box-shadow,transform] duration-150 ease-out hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] aria-checked:bg-card aria-checked:text-foreground aria-checked:shadow-xs motion-reduce:active:scale-100"
        >
          <RatioGlyph ratio={ratio} />
          {ratio}
        </button>
      ))}
    </div>
  )
}

export function PromptBubble({ prompt, reference }: { prompt: string; reference?: string }) {
  return (
    <div data-slot="ai-image-prompt" className="flex flex-col items-end gap-2 self-end">
      {reference && (
        <img
          src={reference}
          alt="Reference image"
          className="size-16 rounded-xl object-cover ring-1 ring-foreground/10"
        />
      )}
      <p className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-foreground/[0.07] px-4 py-2.5 text-[15px] leading-6 text-foreground">
        {prompt}
      </p>
    </div>
  )
}

function StatusPill({ children }: { children: ReactNode }) {
  return (
    <span className="absolute top-3 left-3 z-10 flex h-7 items-center gap-2 rounded-full bg-background/75 px-3 text-xs font-medium text-foreground tabular-nums shadow-xs ring-1 ring-foreground/8 backdrop-blur-md">
      {children}
    </span>
  )
}

type GenerationFrameProps = {
  turn: AiTurn
  reveal: AiImageReveal
  estimatedSeconds: number
  reduceMotion: boolean
  onRegenerate: () => void
}

/**
 * One assistant turn: a frame that unfolds into the thread, holds while the image is made,
 * then reveals it the `reveal` way. Feedback actions follow once it is done.
 */
export function GenerationFrame({
  turn,
  reveal,
  estimatedSeconds,
  reduceMotion,
  onRegenerate,
}: GenerationFrameProps) {
  const [loaded, setLoaded] = useState(false)
  const generating = turn.status === 'generating'
  const secondsLeft = useCountdown(estimatedSeconds, generating)

  let statusText: string | null = null
  if (generating) statusText = secondsLeft > 0 ? `Generating · ${secondsLeft}s` : 'Finishing…'
  else if (turn.status === 'stopped') statusText = 'Stopped'
  else if (turn.status === 'error') statusText = 'Couldn’t generate this one'

  return (
    <motion.div
      data-slot="ai-image-frame"
      data-status={turn.status}
      initial={reduceMotion ? false : { height: 0, opacity: 0 }}
      animate={{ height: 'auto', opacity: 1 }}
      transition={{ duration: UNFOLD_S, ease: EASE_OUT }}
      className="overflow-hidden"
    >
      <div className={cn('flex w-full flex-col gap-1.5', FRAME_WIDTH[turn.ratio])}>
        {reveal === 'grid' ? (
          <GridReveal
            src={turn.image?.src ?? null}
            alt={turn.prompt}
            aspect={RATIO_NUMBER[turn.ratio]}
            caption={statusText ?? undefined}
            estimatedDuration={estimatedSeconds * 1000}
            onRevealComplete={() => setLoaded(true)}
            className="w-full overflow-hidden rounded-xl"
          />
        ) : (
          <BlurReveal
            turn={turn}
            statusText={statusText}
            reduceMotion={reduceMotion}
            onRevealed={() => setLoaded(true)}
          />
        )}
        <span className="sr-only" aria-live="polite">
          {loaded ? 'Image ready' : ''}
        </span>

        {turn.status === 'done' && turn.image && (
          <FeedbackActions prompt={turn.prompt} image={turn.image} onRegenerate={onRegenerate} />
        )}
        {(turn.status === 'error' || turn.status === 'stopped') && (
          <div className="flex">
            <button
              type="button"
              onClick={onRegenerate}
              className={cn(ICON_BUTTON, 'w-auto gap-1.5 px-2.5 text-xs font-medium')}
            >
              <RotateCcw className="size-3.5" aria-hidden />
              Try again
            </button>
          </div>
        )}
      </div>
    </motion.div>
  )
}

type BlurRevealProps = {
  turn: AiTurn
  statusText: string | null
  reduceMotion: boolean
  onRevealed: () => void
}

/**
 * The `blur` reveal: a calm grey shimmer while the image is made, then the image sharpens out
 * of a heavy blur while a feathered radial mask opens from the centre. Blur bridges the
 * placeholder and the photo, so the swap reads as one surface coming into focus.
 */
function BlurReveal({ turn, statusText, reduceMotion, onRevealed }: BlurRevealProps) {
  const [loaded, setLoaded] = useState(false)
  const generating = turn.status === 'generating'

  // 0 → 1 drives the mask radius, the blur and a slight settle in scale together.
  const progress = useMotionValue(reduceMotion ? 1 : 0)
  const radius = useTransform(progress, [0, 1], [0, 150])
  const core = useTransform(radius, (value) => value - 45)
  const mask = useMotionTemplate`radial-gradient(circle at 50% 50%, #000 ${core}%, transparent ${radius}%)`
  const blur = useTransform(progress, [0, 1], [REVEAL_BLUR_PX, 0])
  const filter = useMotionTemplate`blur(${blur}px)`
  const scale = useTransform(progress, [0, 1], [1.06, 1])

  const handleLoad = () => {
    setLoaded(true)
    if (reduceMotion) {
      progress.set(1)
      onRevealed()
      return
    }
    animate(progress, 1, { duration: REVEAL_S, ease: EASE_OUT, onComplete: onRevealed })
  }

  return (
    <div
      className="relative w-full overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/6"
      style={{ aspectRatio: RATIO_ASPECT[turn.ratio] }}
      aria-busy={generating}
    >
      <motion.div
        aria-hidden
        className="absolute inset-0 overflow-hidden"
        animate={{ opacity: loaded ? 0 : 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.5, ease: EASE_OUT }}
      >
        {generating && !reduceMotion ? (
          <motion.div
            className="absolute inset-y-0 -left-1/2 w-1/2 bg-linear-to-r from-transparent via-foreground/[0.07] to-transparent blur-xl"
            animate={{ x: ['0%', '400%'] }}
            transition={{ duration: 1.8, ease: 'easeInOut', repeat: Infinity, repeatDelay: 0.3 }}
          />
        ) : null}
      </motion.div>
      {turn.image && (
        <motion.img
          src={turn.image.src}
          alt={turn.prompt}
          onLoad={handleLoad}
          draggable={false}
          className="absolute inset-0 size-full object-cover will-change-[filter,transform]"
          style={{ maskImage: mask, WebkitMaskImage: mask, filter, scale }}
        />
      )}
      {statusText && !loaded ? <StatusPill>{statusText}</StatusPill> : null}
    </div>
  )
}

type FeedbackActionsProps = ComponentProps<'div'> & {
  prompt: string
  image: AiGeneratedImage
  onRegenerate: () => void
}

/** Copy prompt, thumbs up / down, download and regenerate under a finished image. */
export function FeedbackActions({
  prompt,
  image,
  onRegenerate,
  className,
  ...props
}: FeedbackActionsProps) {
  const { copied, copy } = useCopy()
  const [rating, setRating] = useState<'up' | 'down' | null>(null)

  const handleRate = (next: 'up' | 'down') => {
    if (rating === next) {
      setRating(null)
      return
    }
    setRating(next)
    if (next === 'up') toast.success('Thanks — we’ll make more like this')
    else toast('Thanks for the feedback', { description: 'We’ll use it to improve the next one.' })
  }

  return (
    <div
      data-slot="ai-image-feedback"
      className={cn('-ml-1.5 flex items-center gap-0.5', className)}
      {...props}
    >
      <button
        type="button"
        aria-label={copied ? 'Prompt copied' : 'Copy prompt'}
        title="Copy prompt"
        onClick={() => copy(prompt)}
        className={ICON_BUTTON}
      >
        <SwapIcon
          swapped={copied}
          from={<Copy className="size-4" aria-hidden />}
          to={<Check className="size-4 text-foreground" aria-hidden />}
        />
      </button>
      <button
        type="button"
        aria-label="Good image"
        title="Good image"
        aria-pressed={rating === 'up'}
        onClick={() => handleRate('up')}
        className={ICON_BUTTON}
      >
        <ThumbsUp className={cn('size-4', rating === 'up' && 'fill-current')} aria-hidden />
      </button>
      <button
        type="button"
        aria-label="Bad image"
        title="Bad image"
        aria-pressed={rating === 'down'}
        onClick={() => handleRate('down')}
        className={ICON_BUTTON}
      >
        <ThumbsDown className={cn('size-4', rating === 'down' && 'fill-current')} aria-hidden />
      </button>
      <a
        href={image.src}
        download={fileName(prompt, image.src)}
        aria-label="Download image"
        title="Download"
        className={ICON_BUTTON}
      >
        <Download className="size-4" aria-hidden />
      </a>
      <button
        type="button"
        aria-label="Regenerate"
        title="Regenerate"
        onClick={onRegenerate}
        className={ICON_BUTTON}
      >
        <RotateCcw className="size-4" aria-hidden />
      </button>
    </div>
  )
}

const TILE_BUTTON =
  'grid size-8 place-items-center rounded-lg bg-black/45 text-white outline-none backdrop-blur-md transition-[background-color,transform] duration-150 ease-out hover:bg-black/65 focus-visible:ring-2 focus-visible:ring-white/80 active:scale-[0.97] motion-reduce:active:scale-100'

type GalleryTileProps = {
  generation: AiGeneration
  reduceMotion: boolean
  onUseAsReference: (generation: AiGeneration) => void
  onDelete: (id: string) => void
}

/** One masonry tile: the image, a hover overlay with the prompt, download and a ⋯ menu. */
export function GalleryTile({
  generation,
  reduceMotion,
  onUseAsReference,
  onDelete,
}: GalleryTileProps) {
  const [menuOpen, setMenuOpen] = useState(false)

  const handleCopy = () => {
    void navigator.clipboard?.writeText(generation.prompt)
    toast.success('Prompt copied')
  }

  return (
    <motion.figure
      data-slot="ai-image-tile"
      data-menu-open={menuOpen || undefined}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, filter: 'blur(4px)' }}
      transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
      className="group/tile relative mb-2.5 break-inside-avoid overflow-hidden rounded-xl bg-muted ring-1 ring-foreground/6"
      style={{ aspectRatio: RATIO_ASPECT[generation.ratio] }}
    >
      <img
        src={generation.src}
        alt={generation.prompt}
        loading="lazy"
        draggable={false}
        className="size-full object-cover"
      />
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-linear-to-t from-black/70 via-black/10 to-black/25 p-2 opacity-0 transition-opacity duration-200 ease-out group-focus-within/tile:opacity-100 group-hover/tile:opacity-100 group-data-menu-open/tile:opacity-100 [@media(hover:none)]:opacity-100">
        <div className="pointer-events-auto flex justify-end gap-1">
          <a
            href={generation.src}
            download={fileName(generation.prompt, generation.src)}
            aria-label="Download image"
            className={TILE_BUTTON}
          >
            <Download className="size-4" aria-hidden />
          </a>
          <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
            <DropdownMenuTrigger aria-label="More actions" className={TILE_BUTTON}>
              <Ellipsis className="size-4" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-44 rounded-xl p-1">
              <DropdownMenuItem onSelect={handleCopy} className="rounded-lg">
                <Copy aria-hidden />
                Copy prompt
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() => onUseAsReference(generation)}
                className="rounded-lg"
              >
                <ImagePlus aria-hidden />
                Use as reference
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => onDelete(generation.id)}
                className="rounded-lg"
              >
                <Trash2 aria-hidden />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <figcaption className="line-clamp-3 text-xs leading-4 font-medium text-white">
          {excerpt(generation.prompt)}
        </figcaption>
      </div>
    </motion.figure>
  )
}
