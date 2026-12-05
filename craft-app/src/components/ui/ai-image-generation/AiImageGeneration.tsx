import { Images, MessageSquare, Sparkles } from 'lucide-react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { useEffect, useImperativeHandle, useRef, useState } from 'react'

import { chartColor } from '@/components/ui/chart-card'
import { ComposerLoader } from '@/components/ui/composer-loader'
import {
  ComposerPanel,
  type ComposerAttachment,
  type ComposerSubmitPayload,
} from '@/components/ui/composer-panel'
import { toast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'

import {
  GalleryTile,
  GenerationFrame,
  PromptBubble,
  RatioPicker,
} from './ai-image-generation-parts'
import { IMAGE_PROVIDERS, SUGGESTIONS, UNFOLD_S } from './ai-image-generation.constants'
import type {
  AiGeneration,
  AiImageGenerationProps,
  AiImageRatio,
  AiTurn,
} from './ai-image-generation.types'
import { demoGenerate, makeId, glowShades } from './ai-image-generation.utils'

const NO_GENERATIONS: readonly AiGeneration[] = []
const REFERENCE_PROMPT = 'A variation of the reference image'

type View = 'chat' | 'gallery'

/**
 * An image-generation screen: a chat thread where each prompt unfolds into a
 * frame that reveals the finished image (grid cells or a blur), and a masonry gallery of
 * past generations beside it (or behind a toggle on narrow widths).
 */
export function AiImageGeneration({
  generations: initialGenerations = NO_GENERATIONS,
  onGenerate = demoGenerate,
  estimatedSeconds = 4,
  ratio: ratioProp,
  defaultRatio = '1:1',
  onRatioChange,
  reveal = 'grid',
  accent = 'blue',
  reduceMotion: reduceMotionProp,
  actionRef,
  className,
  ...props
}: AiImageGenerationProps) {
  const systemReducedMotion = useReducedMotion()
  const reduceMotion = reduceMotionProp ?? Boolean(systemReducedMotion)

  const [ratioState, setRatioState] = useState(defaultRatio)
  const ratio = ratioProp ?? ratioState
  const [turns, setTurns] = useState<AiTurn[]>([])
  const [gallery, setGallery] = useState<AiGeneration[]>(() => [...initialGenerations])
  const [draft, setDraft] = useState('')
  const [attachments, setAttachments] = useState<ComposerAttachment[]>([])
  const [view, setView] = useState<View>('chat')
  const scroller = useRef<HTMLDivElement>(null)
  const stopped = useRef(new Set<string>())

  const loaderColors = glowShades(chartColor(accent))
  const busy = turns.some((turn) => turn.status === 'generating')

  useEffect(() => {
    const element = scroller.current
    if (!element || turns.length === 0) return
    // after the new frame has unfolded, so the scroll lands on its full height
    const id = setTimeout(
      () =>
        element.scrollTo({
          top: element.scrollHeight,
          behavior: reduceMotion ? 'auto' : 'smooth',
        }),
      reduceMotion ? 0 : UNFOLD_S * 1000,
    )
    return () => clearTimeout(id)
  }, [turns.length, reduceMotion])

  const updateTurn = (id: string, patch: Partial<AiTurn>) => {
    setTurns((previous) => previous.map((turn) => (turn.id === id ? { ...turn, ...patch } : turn)))
  }

  const generate = async (prompt: string, reference?: string, turnRatio = ratio) => {
    const id = makeId()
    setView('chat')
    setTurns((previous) => [
      ...previous,
      { id, prompt, ratio: turnRatio, reference, status: 'generating' },
    ])
    try {
      const image = await onGenerate(prompt, { ratio: turnRatio, reference })
      if (stopped.current.has(id)) return
      updateTurn(id, { status: 'done', image })
      setGallery((previous) => [{ id, prompt, ratio: turnRatio, ...image }, ...previous])
    } catch {
      if (!stopped.current.has(id)) updateTurn(id, { status: 'error' })
    }
  }

  useImperativeHandle(actionRef, () => ({ generate: (prompt: string) => void generate(prompt) }))

  const handleRatioChange = (next: AiImageRatio) => {
    setRatioState(next)
    onRatioChange?.(next)
  }

  const handleSubmit = ({ text, attachments: sent }: ComposerSubmitPayload) => {
    const reference = sent.find((attachment) => attachment.kind === 'image')?.src
    void generate(text || REFERENCE_PROMPT, reference)
  }

  const handleStop = () => {
    for (const turn of turns) {
      if (turn.status === 'generating') stopped.current.add(turn.id)
    }
    setTurns((previous) =>
      previous.map((turn) =>
        turn.status === 'generating' ? { ...turn, status: 'stopped' } : turn,
      ),
    )
  }

  const handleUseAsReference = (generation: AiGeneration) => {
    setAttachments([
      {
        id: makeId(),
        name: 'Reference',
        kind: 'image',
        src: generation.src,
        progress: 100,
      },
    ])
    setDraft(generation.prompt)
    setView('chat')
    toast('Added as reference', { description: 'Edit the prompt and send to make a variation.' })
  }

  const handleDelete = (id: string) => {
    setGallery((previous) => previous.filter((generation) => generation.id !== id))
  }

  return (
    <div
      data-slot="ai-image-generation"
      className={cn(
        '@container flex h-full min-h-0 w-full flex-col bg-background text-foreground',
        className,
      )}
      {...props}
    >
      <div className="flex shrink-0 justify-center px-4 pt-3 @3xl:hidden">
        <div role="tablist" aria-label="View" className="flex gap-1 rounded-xl bg-foreground/5 p-1">
          {(
            [
              ['chat', 'Chat', MessageSquare],
              ['gallery', `Gallery · ${gallery.length}`, Images],
            ] as const
          ).map(([value, label, Icon]) => (
            <button
              key={value}
              type="button"
              role="tab"
              aria-selected={view === value}
              onClick={() => setView(value)}
              className="flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-muted-foreground tabular-nums outline-none transition-[background-color,color,transform] duration-150 ease-out hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] aria-selected:bg-card aria-selected:text-foreground aria-selected:shadow-xs motion-reduce:active:scale-100"
            >
              <Icon className="size-4" aria-hidden />
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        <section
          aria-label="Conversation"
          className={cn(
            'min-h-0 min-w-0 flex-1 flex-col',
            view === 'chat' ? 'flex' : 'hidden',
            '@3xl:flex',
          )}
        >
          <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto flex min-h-full w-full max-w-[640px] flex-col gap-5 px-4 py-6">
              {turns.length === 0 ? (
                <div className="m-auto flex flex-col items-center gap-4 text-center">
                  <span className="grid size-11 place-items-center rounded-xl bg-foreground/5">
                    <Sparkles className="size-5 text-muted-foreground" aria-hidden />
                  </span>
                  <div className="flex flex-col gap-1">
                    <h2 className="text-base font-semibold">What should we make?</h2>
                    <p className="text-sm text-muted-foreground">
                      Describe an image, pick a ratio, and send.
                    </p>
                  </div>
                  <div className="flex max-w-md flex-wrap justify-center gap-2">
                    {SUGGESTIONS.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => void generate(suggestion)}
                        className="rounded-xl bg-foreground/5 px-3 py-1.5 text-left text-xs text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 ease-out hover:bg-foreground/8 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] motion-reduce:active:scale-100"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                turns.map((turn) => (
                  <div key={turn.id} className="flex flex-col gap-3">
                    <PromptBubble prompt={turn.prompt} reference={turn.reference} />
                    <GenerationFrame
                      turn={turn}
                      reveal={reveal}
                      estimatedSeconds={estimatedSeconds}
                      reduceMotion={reduceMotion}
                      onRegenerate={() => void generate(turn.prompt, turn.reference, turn.ratio)}
                    />
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-[640px] shrink-0 flex-col gap-2 px-4 pb-4">
            <RatioPicker value={ratio} onValueChange={handleRatioChange} className="self-start" />
            <ComposerLoader active={busy} radius={16} colors={loaderColors}>
              <ComposerPanel
                value={draft}
                onValueChange={setDraft}
                attachments={attachments}
                onAttachmentsChange={setAttachments}
                providers={IMAGE_PROVIDERS}
                status={busy ? 'streaming' : 'idle'}
                onSubmit={handleSubmit}
                onStop={handleStop}
                placeholder="Describe an image…"
                className="[&>div]:bg-transparent!"
              />
            </ComposerLoader>
          </div>
        </section>

        <aside
          aria-label="Gallery"
          className={cn(
            'min-h-0 flex-col',
            view === 'gallery' ? 'flex flex-1' : 'hidden',
            '@3xl:m-3 @3xl:ml-0 @3xl:flex @3xl:w-[340px] @3xl:flex-none @3xl:rounded-2xl @3xl:bg-muted @5xl:w-[420px]',
          )}
        >
          <div className="hidden shrink-0 items-baseline justify-between px-4 pt-4 pb-3 @3xl:flex">
            <h2 className="text-sm font-semibold">Gallery</h2>
            <span className="text-xs text-muted-foreground tabular-nums">
              {gallery.length} {gallery.length === 1 ? 'image' : 'images'}
            </span>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-4 @3xl:px-3 @3xl:pt-0">
            {gallery.length === 0 ? (
              <p className="py-16 text-center text-sm text-muted-foreground">
                Your images will collect here.
              </p>
            ) : (
              <div className="columns-2 gap-2.5 @xl:columns-3 @3xl:columns-2">
                <AnimatePresence initial={false}>
                  {gallery.map((generation) => (
                    <GalleryTile
                      key={generation.id}
                      generation={generation}
                      reduceMotion={reduceMotion}
                      onUseAsReference={handleUseAsReference}
                      onDelete={handleDelete}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
