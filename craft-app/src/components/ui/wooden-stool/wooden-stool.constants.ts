import { BLUEPRINT_THEMES } from '@/lib/colors'

/** Light and dark of the grain, per wood. */
export const STOOL_WOODS = {
  honey: { light: '#f29f45', dark: '#c26f22' },
  teak: { light: '#cf8a4a', dark: '#7a4218' },
  oak: { light: '#dcae72', dark: '#a37238' },
  maple: { light: '#eed6aa', dark: '#cfa86e' },
  cherry: { light: '#c8754a', dark: '#853c20' },
  walnut: { light: '#8c5c3e', dark: '#46291a' },
  ebony: { light: '#4c423b', dark: '#1e1a17' },
} as const

/** Four square legs in a frame, or three turned legs on spokes. */
export const STOOL_SHAPES = ['classic', 'tripod'] as const

/** Whole, taken apart, under a heavy weight, or collapsed into its pieces. */
export const STOOL_STATES = ['whole', 'apart', 'loaded', 'broken'] as const

export const STOOL_LOOKS = ['wood', 'blueprint'] as const

/** Paper and ink of the blueprint: three of the shared blueprint themes. */
export const STOOL_BLUEPRINTS = {
  blue: BLUEPRINT_THEMES.blue,
  dark: BLUEPRINT_THEMES.dark,
  light: BLUEPRINT_THEMES.light,
} as const

/** Height as a share of the seat's width: a low footstool to a bar stool. */
export const STOOL_HEIGHT = { min: 0.6, max: 2.2, default: 1.2 } as const

/** How strongly the grain shows: 0 is plain paint, 1 is raw timber. */
export const STOOL_GRAIN = { default: 0.35 } as const
