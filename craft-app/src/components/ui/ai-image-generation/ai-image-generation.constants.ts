import type { ComposerProvider } from '@/components/ui/composer-panel'

import type { AiGeneratedImage, AiGeneration, AiImageRatio } from './ai-image-generation.types'

export const EASE_OUT = [0.23, 1, 0.32, 1] as const

export const RATIOS: readonly AiImageRatio[] = ['1:1', '4:5', '16:9']

/** CSS `aspect-ratio` values for each option. */
export const RATIO_ASPECT: Record<AiImageRatio, string> = {
  '1:1': '1 / 1',
  '4:5': '4 / 5',
  '16:9': '16 / 9',
}

/** How long the copy button shows its check. */
export const COPIED_MS = 1500
/** The feathered radial reveal of a finished image. */
export const REVEAL_S = 0.9
/** How blurred the image starts in the `blur` reveal, in px. */
export const REVEAL_BLUR_PX = 28
/** Height + opacity unfold of a new frame in the thread. */
export const UNFOLD_S = 0.3

export const IMAGE_PROVIDERS: readonly ComposerProvider[] = [
  {
    id: 'craft',
    name: 'Craft',
    models: [
      { id: 'imagine-2', name: 'Imagine 2', description: 'Best quality' },
      { id: 'imagine-2-fast', name: 'Imagine 2 Fast', description: 'Drafts in seconds' },
    ],
  },
]

export const SUGGESTIONS = [
  'A sunlit reading nook with a velvet armchair, film grain',
  'Soft studio portrait, pastel gradient backdrop, 85mm',
  'Calm lake at dawn, low mist, muted greens',
]

/** Local images the demo generator picks from. */
export const DEMO_IMAGES: readonly AiGeneratedImage[] = [
  { src: '/lightbox/1-2048w.webp', width: 2048, height: 1152 },
  { src: '/lightbox/2-2048w.webp', width: 2048, height: 1152 },
  { src: '/lightbox/3-2048w.webp', width: 2048, height: 1152 },
  { src: '/lightbox/4-2048w.webp', width: 2048, height: 1152 },
  { src: '/lightbox/5-2048w.webp', width: 2048, height: 1152 },
  { src: '/lightbox/6-2048w.webp', width: 2048, height: 1152 },
  { src: '/lightbox/7-2048w.webp', width: 2048, height: 1152 },
  { src: '/photo-splat/reading-nook.jpg', width: 1600, height: 902 },
  { src: '/photo-splat/colors.jpg', width: 1600, height: 863 },
  { src: '/photo-splat/classroom.jpg', width: 1600, height: 1076 },
  { src: '/instagram-post/post.jpg', width: 1080, height: 1341 },
]

export const DEMO_GENERATIONS: readonly AiGeneration[] = [
  {
    id: 'g1',
    prompt: 'Cosy reading nook by a tall window, warm afternoon light, film grain',
    ratio: '4:5',
    src: '/photo-splat/reading-nook.jpg',
    width: 1600,
    height: 902,
  },
  {
    id: 'g2',
    prompt: 'Wide landscape, layered hills in morning haze, cinematic',
    ratio: '16:9',
    src: '/lightbox/2-640w.webp',
    width: 640,
    height: 360,
  },
  {
    id: 'g3',
    prompt: 'Portrait on a pastel backdrop, soft window light, editorial',
    ratio: '4:5',
    src: '/instagram-post/post.jpg',
    width: 1080,
    height: 1341,
  },
  {
    id: 'g4',
    prompt: 'Paint swatches fanned out on a desk, top-down, bright colours',
    ratio: '1:1',
    src: '/photo-splat/colors.jpg',
    width: 1600,
    height: 863,
  },
  {
    id: 'g5',
    prompt: 'Quiet street at blue hour, long exposure, neon reflections',
    ratio: '16:9',
    src: '/lightbox/5-640w.webp',
    width: 640,
    height: 360,
  },
  {
    id: 'g6',
    prompt: 'Sunny classroom with wooden desks, children’s drawings on the wall',
    ratio: '1:1',
    src: '/photo-splat/classroom.jpg',
    width: 1600,
    height: 1076,
  },
  {
    id: 'g7',
    prompt: 'Coastline from above, turquoise water, aerial photograph',
    ratio: '4:5',
    src: '/lightbox/7-640w.webp',
    width: 640,
    height: 360,
  },
]

/** The same ratios as numbers, for GridReveal's `aspect`. */
export const RATIO_NUMBER: Record<AiImageRatio, number> = { '1:1': 1, '4:5': 4 / 5, '16:9': 16 / 9 }
