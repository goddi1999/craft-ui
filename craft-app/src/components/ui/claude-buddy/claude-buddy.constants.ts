/** The colours of the agent bot: eleven main ones, then the rest. */
const PALETTE = {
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

/** Six cool, six neutral and six warm skin colours, each light to deep. */
const SKINS = {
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

/** His own colour, the skin colours, then the rest. */
export const CLAUDE_COLORS = { claude: '#c96f4a', ...SKINS, ...PALETTE } as const

/** `auto` is black on a light body and white on a dark one. */
export const CLAUDE_EYE_COLORS = ['auto', 'white', 'black'] as const

export const CLAUDE_EXPRESSIONS = [
  'neutral',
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
] as const

/** Walks on the spot; the last three are runs. */
export const CLAUDE_WALKS = ['none', 'strut', 'stroll', 'run', 'cheer', 'chase'] as const

export const CLAUDE_VIEWS = ['angle', 'front', 'side', 'back', 'sheet'] as const

/** Paper and ink per theme, as on the controller blueprint. */
export const BLUEPRINT_COLORS = {
  blue: { paper: '#0c2f66', ink: '#eaf2ff' },
  dark: { paper: '#0a0b0d', ink: '#f2f4f7' },
  light: { paper: '#f6f4ee', ink: '#1b1d22' },
  qatar: { paper: '#6d1030', ink: '#ffe9ef' },
} as const

/** What the blueprint says about each shape, and the height of its label in the picture, in %. */
export const PART_LABELS = [
  { part: 'eye', name: 'Eye', shape: 'Superellipse', side: 'left', y: 24 },
  { part: 'arm', name: 'Arm', shape: 'Rounded box', side: 'left', y: 74 },
  { part: 'body', name: 'Body', shape: 'Rounded box', side: 'right', y: 24 },
  { part: 'leg', name: 'Leg', shape: 'Rounded box', side: 'right', y: 80 },
] as const

export type PartName = (typeof PART_LABELS)[number]['part']
