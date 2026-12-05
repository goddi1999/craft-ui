import type { ComponentProps, Ref } from 'react'

import type { ChartColor } from '@/components/ui/chart-card'

export type AiImageReveal = 'grid' | 'blur'

export type AiImageRatio = '1:1' | '4:5' | '16:9'

/** What a generator resolves with. */
export type AiGeneratedImage = {
  src: string
  width: number
  height: number
}

/** One finished image in the gallery. */
export type AiGeneration = AiGeneratedImage & {
  id: string
  prompt: string
  ratio: AiImageRatio
}

export type AiTurnStatus = 'generating' | 'done' | 'error' | 'stopped'

/** One prompt and its answer in the thread. */
export type AiTurn = {
  id: string
  prompt: string
  ratio: AiImageRatio
  status: AiTurnStatus
  image?: AiGeneratedImage
  /** Reference image the prompt was sent with. */
  reference?: string
}

export type AiGenerateOptions = {
  ratio: AiImageRatio
  /** `src` of a gallery image picked with "Use as reference". */
  reference?: string
}

export type AiImageGenerationHandle = {
  /** Sends a prompt as if it was typed into the composer. */
  generate: (prompt: string) => void
}

export type AiImageGenerationProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** Past generations shown in the gallery, newest first. New ones are prepended. */
  generations?: readonly AiGeneration[]
  /** Makes the image. Defaults to a demo generator that waits 3–5 s and picks a local image. */
  onGenerate?: (prompt: string, options: AiGenerateOptions) => Promise<AiGeneratedImage>
  /** Seconds the countdown starts from while an image is generating. @default 4 */
  estimatedSeconds?: number
  /** Controlled aspect ratio for new images. */
  ratio?: AiImageRatio
  /** @default '1:1' */
  defaultRatio?: AiImageRatio
  onRatioChange?: (ratio: AiImageRatio) => void
  /**
   * How a finished image arrives. `grid` splits the frame into cells that take the image's
   * colours before the photo fades in; `blur` sharpens it out of a heavy blur from the centre.
   * @default 'grid'
   */
  reveal?: AiImageReveal
  /** Palette colour for the composer glow while generating. @default 'blue' */
  accent?: ChartColor
  /** Forces reduced motion on or off. Defaults to the OS preference. */
  reduceMotion?: boolean
  /** Imperative handle, e.g. to start a sample generation from outside. */
  actionRef?: Ref<AiImageGenerationHandle>
}
