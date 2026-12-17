/** All the colours of the agent bot, same hexes: eleven main ones, then the rest. */
export const BUDDY_COLORS = {
  ink: '#0a0a0c',
  brown: '#8b5e3c',
  red: '#e8483f',
  orange: '#f08a24',
  amber: '#f0b429',
  green: '#3ecf8e',
  turquoise: '#2fbfa0',
  blue: '#3b93f0',
  purple: '#8b5cf6',
  pink: '#e152b0',
  grey: '#a3a3a3',
  lime: '#8ee000',
  mint: '#00d1b2',
  lavender: '#c27aff',
  cream: '#f1efe9',
  coral: '#f47560',
  rose: '#ec4f7a',
  orchid: '#c25ed8',
  indigo: '#5a5cf0',
  navy: '#27408b',
  cyan: '#1fb5d4',
  moss: '#6b8e3a',
  pine: '#2f7d5b',
  plum: '#7c3a73',
  slate: '#5d6b7e',
  sand: '#d6b88a',
  sky: '#1ea2f7',
  royal: '#2f4cf0',
  teal: '#1c5a57',
  charcoal: '#2c2c31',
  mustard: '#c9a227',
  tangerine: '#ef6228',
  cherry: '#d8283f',
  lemon: '#f4d93c',
  avocado: '#c6d870',
  leaf: '#5cb84a',
  peach: '#f6a06a',
} as const

/** Skin colours for the head and the body: six cool, six neutral, six warm, each light to deep. */
export const BUDDY_SKIN_COLORS = {
  blush: '#fdd4c6',
  shell: '#f8c5af',
  rosy: '#dda089',
  apricot: '#e49768',
  terracotta: '#c47547',
  russet: '#b15e2c',
  porcelain: '#f7dcca',
  ivory: '#f0c1a3',
  beige: '#e5b68b',
  almond: '#d19769',
  hazel: '#b77a4f',
  chestnut: '#a15c34',
  vanilla: '#f7cda9',
  honey: '#e7ae79',
  golden: '#de9f65',
  caramel: '#c77c43',
  cinnamon: '#a35428',
  cocoa: '#8b4622',
} as const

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
export const BUDDY_ACCENT = '#3b93f0'

export const BUDDY_VIEWS = ['angle', 'front', 'side', 'back', 'sheet'] as const

/** Paper and ink per theme, as on the controller blueprint. */
export const BLUEPRINT_COLORS = {
  blue: { paper: '#0c2f66', ink: '#eaf2ff' },
  dark: { paper: '#0a0b0d', ink: '#f2f4f7' },
  light: { paper: '#f6f4ee', ink: '#1b1d22' },
  qatar: { paper: '#6d1030', ink: '#ffe9ef' },
} as const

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
