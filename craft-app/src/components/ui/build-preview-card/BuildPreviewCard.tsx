import { useReducedMotion } from 'motion/react'
import { useMemo, type CSSProperties } from 'react'

import { cn } from '@/lib/utils'

import { CardChrome, EditorBody, PreviewBody } from './build-preview-card-parts'
import {
  BOX_DELAY_S,
  BOX_EVERY_S,
  DEFAULT_BOXES,
  DEFAULT_CODE,
  EASE_IN_OUT,
  GAP,
  HOLD_PREVIEW_MS,
  PEEK,
  SLIDE_S,
  TOKEN_MS,
} from './build-preview-card.constants'
import type { BuildPreviewCardProps } from './build-preview-card.types'
import { useBuildLoop } from './use-build-loop'

/** An editor card that types skeleton code, slides to a wireframe that draws itself, and loops. */
export function BuildPreviewCard({
  caption = 'Creating landing page',
  fileName = 'app/page.tsx',
  previewTitle = 'Landing page',
  code = DEFAULT_CODE,
  boxes = DEFAULT_BOXES,
  tokenMs = TOKEN_MS,
  playing = true,
  className,
}: BuildPreviewCardProps) {
  const reduced = useReducedMotion() ?? false

  // one step per token; a blank line is one step too, so the pause reads as a line break
  const steps = useMemo(
    () => code.flatMap((line) => Array.from({ length: Math.max(1, line.tokens.length) }, (_, i) => ({ newLine: i === 0 }))),
    [code],
  )
  const previewMs = (BOX_DELAY_S + boxes.length * BOX_EVERY_S + 0.6) * 1000 + HOLD_PREVIEW_MS
  const { phase, count, cycle } = useBuildLoop(steps, tokenMs, previewMs, playing, reduced)

  // how many tokens of each line are on screen
  const visible = useMemo(() => {
    const starts = code.map((_, index) =>
      code.slice(0, index).reduce((sum, line) => sum + Math.max(1, line.tokens.length), 0),
    )
    return code.map((line, index) => Math.min(Math.max(count - starts[index], 0), line.tokens.length))
  }, [code, count])

  const onPreview = phase === 'preview'

  return (
    <div
      data-slot="build-preview-card"
      role="status"
      aria-label={caption}
      className={cn('flex w-full max-w-[476px] flex-col items-center [container-type:inline-size]', className)}
    >
      <div
        aria-hidden="true"
        className="relative w-full py-4"
        style={
          {
            '--card-w': `calc(100cqw - ${PEEK * 2}px)`,
            maskImage: `linear-gradient(to right, transparent 0, #000 ${PEEK - 30}px, #000 calc(100% - ${PEEK - 30}px), transparent)`,
          } as CSSProperties
        }
      >
        <div
          className="flex"
          style={{
            gap: GAP,
            paddingLeft: PEEK,
            transform: onPreview ? `translateX(calc(-1 * (var(--card-w) + ${GAP}px)))` : 'translateX(0)',
            transition: reduced ? 'none' : `transform ${SLIDE_S}s ${EASE_IN_OUT}`,
          }}
        >
          <CardChrome title={fileName} active={!onPreview}>
            <EditorBody key={cycle} code={code} visible={visible} typing={phase === 'typing' && playing} />
          </CardChrome>
          <CardChrome active={onPreview}>
            <PreviewBody key={cycle} title={previewTitle} boxes={boxes} drawing={phase !== 'typing'} />
          </CardChrome>
        </div>
      </div>
      <p className="m-0 mt-3 text-[15px] text-foreground">{caption}</p>
    </div>
  )
}
