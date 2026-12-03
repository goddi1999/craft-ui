import type { PhotoSplatSource, SharpStage } from '@/components/ui/photo-splat'

export type Scene = {
  id: string
  title: string
  alt: string
  photo: string
  thumb: string
  width: number
  height: number
  /** Pre-generated splat; `null` for an upload until SHARP has run. */
  splat: PhotoSplatSource | null
}

const preset = (id: string, title: string, alt: string, height: number): Scene => ({
  id,
  title,
  alt,
  photo: `/photo-splat/${id}.jpg`,
  thumb: `/photo-splat/${id}-thumb.jpg`,
  width: 1600,
  height,
  splat: `/photo-splat/${id}.spz`,
})

/** MacBook Neo product photos from apple.com, run through SHARP ahead of time. */
export const PRESET_SCENES: Scene[] = [
  preset(
    'classroom',
    'Classroom',
    'A student types on a yellow laptop in a sunlit classroom while a teacher helps a classmate behind her.',
    1076,
  ),
  preset(
    'reading-nook',
    'Reading nook',
    'A girl in headphones lies on a pink bed under a canopy, working on a laptop, with posters on the wall behind.',
    902,
  ),
  preset(
    'team',
    'Team portrait',
    'Four teenagers in bright shirts lean against a white gym wall, one sitting on a stool with a football.',
    863,
  ),
  preset(
    'facetime',
    'FaceTime call',
    'A laptop screen showing a FaceTime call with a smiling woman in front of a brick wall covered in notes.',
    814,
  ),
  preset('colors', 'Four colours', 'Four laptops in pink, silver, yellow and blue fanned out in a circle.', 863),
]

export const UPLOAD_ID = 'upload'

export const STAGE_LABELS: Record<SharpStage, string> = {
  'loading-model': 'Loading SHARP',
  'reading-photo': 'Reading your photo',
  predicting: 'Predicting depth',
  building: 'Building the scene',
}
