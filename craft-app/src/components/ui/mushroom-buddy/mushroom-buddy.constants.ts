import { BLUEPRINT_THEMES, PALETTE, SKIN_TONES } from '@/lib/colors'

/** The whole studio palette: eleven main colours, then the rest. */
export const BUDDY_COLORS = PALETTE

/** Skin colours for the head and the body: six cool, six neutral, six warm, each light to deep. */
export const BUDDY_SKIN_COLORS = SKIN_TONES

/** Everything the head and the body can be: the skin colours, then the rest. */
export const BUDDY_SKINS = { ...BUDDY_SKIN_COLORS, ...BUDDY_COLORS } as const

/** `auto` is black on a light body and white on a dark one. */
export const BUDDY_EYE_COLORS = ['auto', 'white', 'black'] as const

export const BUDDY_EXPRESSIONS = [
  'happy',
  'excited',
  'wink',
  'smug',
  'pleading',
  'surprised',
  'shocked',
  'confused',
  'skeptical',
  'unamused',
  'sleepy',
  'sad',
  'angry',
  'yawn',
  'laugh',
  'teary',
  'sleep',
] as const

/** Ready-made characters: a hat, a skin and a face that suit each other. Spread one as props. */
export const BUDDY_PRESETS = {
  classic: { color: 'amber', skin: 'ink', expression: 'surprised' },
  bubblegum: { color: 'pink', skin: 'almond', expression: 'happy' },
  mochi: { color: 'green', skin: 'cream', expression: 'excited' },
  terra: { color: 'coral', skin: 'russet', expression: 'skeptical' },
  bluebell: { color: 'blue', skin: 'blush', expression: 'wink' },
  ember: { color: 'red', skin: 'ink', expression: 'smug' },
  lilac: { color: 'lavender', skin: 'golden', expression: 'surprised' },
  olive: { color: 'avocado', skin: 'cinnamon', expression: 'sleepy' },
  lagoon: { color: 'turquoise', skin: 'apricot', expression: 'confused' },
  biscuit: { color: 'mustard', skin: 'cocoa', expression: 'excited' },
  iris: { color: 'indigo', skin: 'vanilla', expression: 'happy' },
  orchid: { color: 'orchid', skin: 'ink', expression: 'pleading' },
  peachy: { color: 'peach', skin: 'hazel', expression: 'wink' },
  splash: { color: 'cyan', skin: 'rosy', expression: 'surprised' },
  limelight: { color: 'lime', skin: 'charcoal', expression: 'happy' },
  snowcap: { color: 'sky', skin: 'cream', expression: 'surprised' },
  rosso: { color: 'cherry', skin: 'chestnut', expression: 'smug' },
  bumblebee: { color: 'lemon', skin: 'ink', expression: 'excited' },
  violet: { color: 'purple', skin: 'honey', expression: 'confused' },
  clover: { color: 'leaf', skin: 'shell', expression: 'happy' },
  maple: { color: 'orange', skin: 'cocoa', expression: 'skeptical' },
  captain: { color: 'royal', skin: 'porcelain', expression: 'sleep' },
  raspberry: { color: 'rose', skin: 'ink', expression: 'wink' },
  minty: { color: 'mint', skin: 'caramel', expression: 'unamused' },
  clementine: { color: 'tangerine', skin: 'ivory', expression: 'pleading' },
} as const satisfies Record<
  string,
  {
    color: keyof typeof BUDDY_COLORS
    skin: keyof typeof BUDDY_SKINS
    expression: (typeof BUDDY_EXPRESSIONS)[number]
  }
>

/** Walks on the spot, three of them runs, and two ways of resting. */
export const BUDDY_WALKS = [
  'none',
  'strut',
  'stroll',
  'run',
  'cheer',
  'chase',
  'sit',
  'lie',
] as const

/** Tears and the Zs of sleep. */
export const BUDDY_ACCENT = PALETTE.blue

/**
 * How a buddy is shown. `blueprint` is technical: flat shapes with their names, on paper.
 * `soft-blueprint` is the drawing that it is made from: shaded, with outlines, on a dark board.
 */
export const BUDDY_LOOKS = ['solid', 'blueprint', 'soft-blueprint'] as const

export const BUDDY_VIEWS = ['angle', 'front', 'side', 'back', 'sheet'] as const

/** Paper and ink per theme, shared with the controller blueprints. */
export const BLUEPRINT_COLORS = BLUEPRINT_THEMES

/** What the blueprint says about each shape, and the height of its label in the picture, in %. */
export const PART_LABELS = [
  { part: 'hat', name: 'Hat', shape: 'Ribbed lathe', side: 'left', y: 16 },
  { part: 'eye', name: 'Eye', shape: 'Superellipse', side: 'left', y: 42 },
  { part: 'arm', name: 'Arm', shape: 'Capsule', side: 'left', y: 66 },
  { part: 'head', name: 'Head', shape: 'Ellipsoid', side: 'right', y: 34 },
  { part: 'bill', name: 'Bill', shape: 'Soft ring', side: 'right', y: 50 },
  { part: 'torso', name: 'Body', shape: 'Lathe', side: 'right', y: 66 },
  { part: 'leg', name: 'Leg', shape: 'Rounded cylinder', side: 'right', y: 82 },
] as const

export type PartName = (typeof PART_LABELS)[number]['part']
