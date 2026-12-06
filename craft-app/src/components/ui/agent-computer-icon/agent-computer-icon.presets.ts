import type { BotColor, BotFace, BotShape } from './agent-computer-icon.types'

/** A ready-made bot: a shape with the face and colour that belong to it. */
export type BotPreset = {
  name: string
  group: 'characters' | 'fruits'
  shape: BotShape
  face: BotFace
  color: BotColor
}

export const BOT_PRESETS = {
  wanderer: {
    name: 'The Wanderer',
    group: 'characters',
    shape: 'wanderer',
    face: 'wanderer',
    color: 'purple',
  },
  stargazer: {
    name: 'The Stargazer',
    group: 'characters',
    shape: 'stargazer',
    face: 'stargazer',
    color: 'sky',
  },
  wildcard: {
    name: 'The Wildcard',
    group: 'characters',
    shape: 'wildcard',
    face: 'wildcard',
    color: 'pink',
  },
  sunbeam: {
    name: 'The Sunbeam',
    group: 'characters',
    shape: 'sunbeam',
    face: 'sunbeam',
    color: 'mustard',
  },
  anchor: {
    name: 'The Anchor',
    group: 'characters',
    shape: 'anchor',
    face: 'anchor',
    color: 'charcoal',
  },
  storyweaver: {
    name: 'The Storyweaver',
    group: 'characters',
    shape: 'storyweaver',
    face: 'storyweaver',
    color: 'tangerine',
  },
  quietFlame: {
    name: 'The Quiet Flame',
    group: 'characters',
    shape: 'flame',
    face: 'flame',
    color: 'royal',
  },
  challenger: {
    name: 'The Challenger',
    group: 'characters',
    shape: 'challenger',
    face: 'challenger',
    color: 'teal',
  },
  orange: { name: 'Orange', group: 'fruits', shape: 'orange', face: 'content', color: 'orange' },
  apple: { name: 'Apple', group: 'fruits', shape: 'apple', face: 'happy', color: 'red' },
  lemon: { name: 'Lemon', group: 'fruits', shape: 'lemon', face: 'unimpressed', color: 'lemon' },
  strawberry: {
    name: 'Strawberry',
    group: 'fruits',
    shape: 'strawberry',
    face: 'shy',
    color: 'red',
  },
  cherry: { name: 'Cherry', group: 'fruits', shape: 'cherry', face: 'excited', color: 'cherry' },
  grapes: { name: 'Grapes', group: 'fruits', shape: 'grapes', face: 'laughing', color: 'purple' },
  plum: { name: 'Plum', group: 'fruits', shape: 'plum', face: 'sleepy', color: 'plum' },
  banana: { name: 'Banana', group: 'fruits', shape: 'banana', face: 'curious', color: 'amber' },
  watermelon: {
    name: 'Watermelon',
    group: 'fruits',
    shape: 'watermelon',
    face: 'laughing',
    color: 'coral',
  },
  pineapple: {
    name: 'Pineapple',
    group: 'fruits',
    shape: 'pineapple',
    face: 'proud',
    color: 'lemon',
  },
  avocado: {
    name: 'Avocado',
    group: 'fruits',
    shape: 'avocado',
    face: 'attentive',
    color: 'avocado',
  },
  mango: { name: 'Mango', group: 'fruits', shape: 'mango', face: 'happy', color: 'amber' },
} as const satisfies Record<string, BotPreset>

export type BotPresetName = keyof typeof BOT_PRESETS

export const BOT_PRESET_NAMES = Object.keys(BOT_PRESETS) as BotPresetName[]

/** The preset a look matches exactly, if any. */
export const presetOf = (look: Pick<BotPreset, 'shape' | 'face' | 'color'>) =>
  BOT_PRESET_NAMES.find((name) => {
    const preset = BOT_PRESETS[name]
    return preset.shape === look.shape && preset.face === look.face && preset.color === look.color
  }) ?? null
