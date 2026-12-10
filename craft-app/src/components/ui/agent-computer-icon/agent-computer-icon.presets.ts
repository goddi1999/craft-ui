import type { BotColor, BotFace, BotShape } from './agent-computer-icon.types'

/** Everything that makes one bot look different from another. */
export type BotLook = { shape: BotShape; face: BotFace; color: BotColor }

/** A ready-made bot: a fruit with the face and colour that belong to it. */
export type BotPreset = BotLook & { name: string }

export const BOT_PRESETS = {
  orange: { name: 'Orange', shape: 'orange', face: 'content', color: 'orange' },
  apple: { name: 'Apple', shape: 'apple', face: 'happy', color: 'red' },
  lemon: { name: 'Lemon', shape: 'lemon', face: 'unimpressed', color: 'lemon' },
  strawberry: {
    name: 'Strawberry',
    shape: 'strawberry',
    face: 'attentive',
    color: 'red',
  },
  cherry: { name: 'Cherry', shape: 'cherry', face: 'excited', color: 'cherry' },
  grapes: { name: 'Grapes', shape: 'grapes', face: 'laughing', color: 'purple' },
  plum: { name: 'Plum', shape: 'plum', face: 'sleepy', color: 'plum' },
  banana: { name: 'Banana', shape: 'banana', face: 'curious', color: 'amber' },
  watermelon: {
    name: 'Watermelon',
    shape: 'watermelon',
    face: 'laughing',
    color: 'coral',
  },
  pineapple: {
    name: 'Pineapple',
    shape: 'pineapple',
    face: 'proud',
    color: 'lemon',
  },
  avocado: {
    name: 'Avocado',
    shape: 'avocado',
    face: 'attentive',
    color: 'avocado',
  },
  mango: { name: 'Mango', shape: 'mango', face: 'happy', color: 'amber' },
} as const satisfies Record<string, BotPreset>

export type BotPresetName = keyof typeof BOT_PRESETS

export const BOT_PRESET_NAMES = Object.keys(BOT_PRESETS) as BotPresetName[]

/** The preset a look matches exactly, if any. */
export const presetOf = (look: BotLook) =>
  BOT_PRESET_NAMES.find((name) => {
    const preset = BOT_PRESETS[name]
    return preset.shape === look.shape && preset.face === look.face && preset.color === look.color
  }) ?? null
