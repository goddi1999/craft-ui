import { NEUTRALS, RENAISSANCE_COLORS, RENAISSANCE_RAMPS } from '@/lib/colors'

/** What each colour does. The shape reads as text on the ground, lines and light as marks. */
export type LogoRoles = {
  ground: string
  /** The finished logo, its outlines and points. */
  shape: string
  line: string
  light: string
  /** Sand in the theme's own colour, at the top of a shape and at its foot. */
  sand: { top: string; foot: string }
  /** The current step of the player, which stands on the page and not on the stage. */
  step: string
  onStep: string
}

const { oxblood: red, gilt, marble } = RENAISSANCE_RAMPS

export const LOGO_THEMES = {
  ink: {
    light: {
      ground: NEUTRALS[50],
      shape: NEUTRALS.jet,
      line: NEUTRALS[500],
      light: NEUTRALS[400],
      sand: { top: NEUTRALS[800], foot: NEUTRALS.jet },
      step: NEUTRALS.jet,
      onStep: NEUTRALS[50],
    },
    dark: {
      ground: NEUTRALS[950],
      shape: NEUTRALS[50],
      line: NEUTRALS[400],
      light: NEUTRALS[200],
      sand: { top: NEUTRALS[50], foot: NEUTRALS[50] },
      step: NEUTRALS[50],
      onStep: NEUTRALS.jet,
    },
  },
  renaissance: {
    light: {
      ground: marble[50],
      shape: RENAISSANCE_COLORS.oxblood,
      line: gilt[600],
      light: gilt[400],
      sand: { top: gilt[600], foot: RENAISSANCE_COLORS.cardinal },
      step: RENAISSANCE_COLORS.oxblood,
      onStep: marble[50],
    },
    dark: {
      ground: RENAISSANCE_COLORS.oxblood,
      shape: RENAISSANCE_COLORS.marble,
      line: gilt[400],
      light: gilt[200],
      sand: { top: gilt[100], foot: gilt[300] },
      step: red[400],
      onStep: red[950],
    },
  },
} as const satisfies Record<string, Record<'light' | 'dark', LogoRoles>>
