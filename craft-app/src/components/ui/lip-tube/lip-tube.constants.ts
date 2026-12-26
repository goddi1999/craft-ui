import { MODEL_LOOKS, MODEL_VIEWS, modelAngles } from '@/components/ui/model-stage'
import { BLUSH_RAMP, FINISH_COLORS, PALETTE } from '@/lib/colors'

type Finish = { tube: string; cap: string; gloss: string; crimp?: string; tip?: string }

/** The crimp is pressed out of the tube, so it has its colour unless told otherwise. */
const finish = ({ crimp, tip = '#ffffff', ...colors }: Finish) => ({
  ...colors,
  crimp: crimp ?? colors.tube,
  tip,
})

/** One finish: the tube with its neck, the crimp, the cap, the see-through tip, and the gloss. */
export const TUBE_COLORS = {
  // the six colours of the specification sheet; its white is the shine on the gloss
  lemon: finish({
    tube: '#fce982',
    cap: '#f8e36a',
    crimp: '#fdf1a2',
    tip: '#fff7c2',
    gloss: '#f6dfbb',
  }),
  blush: finish({ tube: BLUSH_RAMP[2], cap: BLUSH_RAMP[2], gloss: PALETTE.rose }),
  rose: finish({ tube: BLUSH_RAMP[0], cap: BLUSH_RAMP[1], gloss: PALETTE.cherry }),
  coral: finish({ tube: FINISH_COLORS.coral, cap: FINISH_COLORS.coral, gloss: PALETTE.coral }),
  butter: finish({ tube: FINISH_COLORS.butter, cap: FINISH_COLORS.bone, gloss: PALETTE.tangerine }),
  mint: finish({ tube: FINISH_COLORS.mint, cap: FINISH_COLORS.mint, gloss: PALETTE.pink }),
  bone: finish({ tube: FINISH_COLORS.bone, cap: FINISH_COLORS.bone, gloss: PALETTE.red }),
  graphite: finish({
    tube: FINISH_COLORS.graphite,
    cap: FINISH_COLORS.graphite,
    gloss: PALETTE.rose,
  }),
}

export const TUBE_VIEWS = MODEL_VIEWS
export const TUBE_LOOKS = MODEL_LOOKS

/**
 * What the tube does: standing on its cap, lifted out of it, leaning nozzle down next to it,
 * squeezed for one bead of gloss, pressed flat from the crimp up, or taken apart.
 */
export const TUBE_STATES = ['whole', 'open', 'tilt', 'squeeze', 'push', 'apart'] as const

/** What the tip does: standing still, letting gloss well up in its opening, or dripping. */
export const TIP_STATES = ['whole', 'dispense', 'drip'] as const

/** What the smear does: lying there, being drawn by the tip, or catching a passing light. */
export const SMEAR_STATES = ['whole', 'swipe', 'shine'] as const

/** Where the camera stands for each single view, in degrees. */
export const TUBE_ANGLES = modelAngles({ turn: 32, lift: 10 })
export const TIP_ANGLES = modelAngles({ turn: 28, lift: 20 })
/** The smear lies flat, so every view looks down on it. */
export const SMEAR_ANGLES = {
  angle: { turn: 0, lift: 56 },
  front: { turn: 0, lift: 30 },
  side: { turn: 90, lift: 30 },
  back: { turn: 180, lift: 30 },
} as const
