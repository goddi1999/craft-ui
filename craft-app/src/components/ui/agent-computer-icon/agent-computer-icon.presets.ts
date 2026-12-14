import type { BotColor, BotFace, BotShape } from './agent-computer-icon.types'

/** Everything that makes one bot look different from another. */
export type BotLook = { shape: BotShape; face: BotFace; color: BotColor }

/** A ready-made bot: a fruit or an agent with the face and colour that belong to it. */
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
  // the agent set, in the colours of the Open Bot Avatar studio
  egg: { name: 'Egg', shape: 'egg', face: 'neutral', color: 'cream' },
  ghost: { name: 'Ghost', shape: 'ghost', face: 'neutral', color: 'cream' },
  mug: { name: 'Mug', shape: 'mug', face: 'neutral', color: 'cream' },
  book: { name: 'Book', shape: 'book', face: 'neutral', color: 'brown' },
  palette: { name: 'Palette', shape: 'palette', face: 'neutral', color: 'brown' },
  dumbbell: { name: 'Dumbbell', shape: 'dumbbell', face: 'neutral', color: 'red' },
  bull: { name: 'Bull', shape: 'bull', face: 'neutral', color: 'red' },
  gamepad: { name: 'Gamepad', shape: 'gamepad', face: 'neutral', color: 'tangerine' },
  star: { name: 'Star', shape: 'star', face: 'neutral', color: 'tangerine' },
  cat: { name: 'Cat', shape: 'cat', face: 'neutral', color: 'pink' },
  bulb: { name: 'Bulb', shape: 'bulb', face: 'neutral', color: 'amber' },
  brush: { name: 'Brush', shape: 'brush', face: 'happy', color: 'green' },
  sprout: { name: 'Sprout', shape: 'sprout', face: 'neutral', color: 'green' },
  cloud: { name: 'Cloud', shape: 'cloud', face: 'neutral', color: 'turquoise' },
  can: { name: 'Watering can', shape: 'can', face: 'neutral', color: 'turquoise' },
  magnifier: { name: 'Magnifier', shape: 'magnifier', face: 'neutral', color: 'blue' },
  shield: { name: 'Shield', shape: 'shield', face: 'neutral', color: 'blue' },
  chat: { name: 'Chat', shape: 'chat', face: 'neutral', color: 'purple' },
  wizard: { name: 'Wizard', shape: 'wizard', face: 'neutral', color: 'purple' },
  brain: { name: 'Brain', shape: 'brain', face: 'neutral', color: 'pink' },
  bunny: { name: 'Bunny', shape: 'bunny', face: 'neutral', color: 'pink' },
  camera: { name: 'Camera', shape: 'camera', face: 'neutral', color: 'slate' },
  rocket: { name: 'Rocket', shape: 'rocket', face: 'neutral', color: 'slate' },
  fox: { name: 'Fox', shape: 'fox', face: 'neutral', color: 'amber' },
  bird: { name: 'Bird', shape: 'bird', face: 'neutral', color: 'purple' },
  bow: { name: 'Bow', shape: 'bow', face: 'neutral', color: 'blue' },
  bag: { name: 'Bag', shape: 'bag', face: 'neutral', color: 'amber' },
  puppy: { name: 'Puppy', shape: 'puppy', face: 'neutral', color: 'blue' },
} as const satisfies Record<string, BotPreset>

export type BotPresetName = keyof typeof BOT_PRESETS

export const BOT_PRESET_NAMES = Object.keys(BOT_PRESETS) as BotPresetName[]

/** The preset a look matches exactly, if any. */
export const presetOf = (look: BotLook) =>
  BOT_PRESET_NAMES.find((name) => {
    const preset = BOT_PRESETS[name]
    return preset.shape === look.shape && preset.face === look.face && preset.color === look.color
  }) ?? null
