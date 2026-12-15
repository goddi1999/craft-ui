/** The agent bot's eleven main colours, same hexes. */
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
} as const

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
] as const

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
  { part: 'hat', name: 'Hat', shape: 'Lathe, sheared forward', side: 'left', y: 16 },
  { part: 'eye', name: 'Eye', shape: 'Superellipse', side: 'left', y: 42 },
  { part: 'arm', name: 'Arm', shape: 'Capsule', side: 'left', y: 66 },
  { part: 'head', name: 'Head', shape: 'Ellipsoid', side: 'right', y: 34 },
  { part: 'bill', name: 'Bill', shape: 'Dimpled dome', side: 'right', y: 50 },
  { part: 'torso', name: 'Body', shape: 'Lathe', side: 'right', y: 66 },
  { part: 'leg', name: 'Leg', shape: 'Rounded cylinder', side: 'right', y: 82 },
] as const

export type PartName = (typeof PART_LABELS)[number]['part']
