import { NEUTRALS } from '@/lib/colors'

// every size is in cqw of the card width, measured off a 514 px wide pin in the reference frame
export const SAVE_RED = '#e60023'
export const SAVED_INK = NEUTRALS.jet
export const INK = NEUTRALS.jet
export const MUTED_INK = '#5f5f5f'

// a tall pin, as in the reference (514 × 661)
export const DEFAULT_RATIO = 7 / 9

// frosted square buttons that sit on the photo
export const PHOTO_GLASS =
  'bg-white/75 text-jet shadow-[0_.4cqw_2cqw_rgb(0_0_0/.18)] backdrop-blur-md hover:bg-white/90'

export const EASE_OUT = [0.23, 1, 0.32, 1] as const
export const POP = { type: 'spring', duration: 0.35, bounce: 0.45 } as const
