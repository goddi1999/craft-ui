import { BLUEPRINT_THEMES, PALETTE, SKIN_TONES } from '@/lib/colors'

/** His own colour, then the skin tones and the whole studio palette. */
export const CLAUDE_COLORS = { claude: '#c96f4a', ...SKIN_TONES, ...PALETTE } as const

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

/** Paper and ink per theme, shared with the controller blueprints. */
export const BLUEPRINT_COLORS = BLUEPRINT_THEMES

/** What the blueprint says about each shape, and the height of its label in the picture, in %. */
export const PART_LABELS = [
  { part: 'eye', name: 'Eye', shape: 'Superellipse', side: 'left', y: 24 },
  { part: 'arm', name: 'Arm', shape: 'Rounded box', side: 'left', y: 74 },
  { part: 'body', name: 'Body', shape: 'Rounded box', side: 'right', y: 24 },
  { part: 'leg', name: 'Leg', shape: 'Rounded box', side: 'right', y: 80 },
] as const

export type PartName = (typeof PART_LABELS)[number]['part']
