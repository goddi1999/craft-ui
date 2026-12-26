/** The sliders of the rig, in the order of the panel. `signed` ones run from -1 to 1. */
export const MOUTH_SHAPES = [
  { name: 'jaw', label: 'Jaw', group: 'Jaw' },
  { name: 'smileLeft', label: 'Smile left', group: 'Mouth' },
  { name: 'smileRight', label: 'Smile right', group: 'Mouth' },
  { name: 'frownLeft', label: 'Frown left', group: 'Mouth' },
  { name: 'frownRight', label: 'Frown right', group: 'Mouth' },
  { name: 'pucker', label: 'Pucker', group: 'Mouth' },
  { name: 'round', label: 'Round (O)', group: 'Mouth' },
  { name: 'wide', label: 'Wide', group: 'Mouth' },
  { name: 'upperLipUp', label: 'Upper lip up', group: 'Mouth' },
  { name: 'lowerLipDown', label: 'Lower lip down', group: 'Mouth' },
  { name: 'press', label: 'Press lips', group: 'Mouth' },
  { name: 'leftRight', label: 'Left / right', group: 'Mouth', signed: true },
] as const satisfies readonly { name: string; label: string; group: string; signed?: boolean }[]

export const SHAPE_GROUPS = ['Jaw', 'Mouth'] as const

/** Where the head is seen from, and how far the camera goes around it, in degrees. */
export const LIP_SYNC_ANGLES = ['front', 'three-quarter', 'side'] as const
export const ANGLE_TURNS = { front: 0, 'three-quarter': 36, side: 90 } as const

/** The objects the head is made of. Each can be shown alone. */
export const LIP_SYNC_PARTS = ['hat', 'head', 'eyes', 'bill', 'mouth'] as const

/** `words` marks the word being said; `morph` springs to the size of each new line. */
export const LIP_SYNC_BUBBLES = ['none', 'words', 'morph'] as const

/** `line` shows the line being said, `word` only the word at the playhead. */
export const LIP_SYNC_BUBBLE_CONTENTS = ['line', 'word'] as const

/** Text size of the bubble and the longest line in px before the words wrap. */
export const LIP_SYNC_BUBBLE_SIZES = {
  sm: { maxWidth: 180, text: 'text-[11px] md:text-[11px] lg:text-[11px]' },
  md: { maxWidth: 230, text: 'text-[13px] md:text-[13px] lg:text-[13px]' },
  lg: { maxWidth: 260, text: 'text-lg md:text-lg lg:text-lg' },
} as const

/** Sounds a second, about: 4 is calm speech, 7 fast rap, 10 a tongue twister at full speed. */
export const DEFAULT_SPEED = 6.5

/** Seconds of rest after the last word. */
export const TAIL = 0.5

/** A fast line of our own, with many lip closures, round and wide sounds next to each other. */
export const SAMPLE_TEXT = `Pop a beat, bump a boot, moody mushroom on the move,
weave a wobble, woolly bobble, who would wear a hat so smooth?
Fifty fuzzy fibres fly, see me zip and zoom on by,
big bold buddy, ooh, eee, aah: mama, that's my lullaby.`

/** Seconds a hand-set key takes to blend in and out. */
export const KEY_REACH = 0.09

/** Seconds. */
export const TURN_TIME = 0.6
export const APART_TIME = 0.7
