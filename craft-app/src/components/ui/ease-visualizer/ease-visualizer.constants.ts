/** GSAP's core eases, in the order of its visualizer. `adjust` ones come as in, out and inOut. */
export const CORE_EASES = [
  { family: 'none', adjust: false },
  { family: 'power1', adjust: true },
  { family: 'power2', adjust: true },
  { family: 'power3', adjust: true },
  { family: 'power4', adjust: true },
  { family: 'back', adjust: true },
  { family: 'bounce', adjust: true },
  { family: 'circ', adjust: true },
  { family: 'elastic', adjust: true },
  { family: 'expo', adjust: true },
  { family: 'sine', adjust: true },
  { family: 'steps', adjust: false },
] as const

/** EasePack, shown with the settings GSAP's docs use. */
export const PACK_EASES = ['rough', 'slow', 'expoScale'] as const

/** CustomEase and its two helpers, each with one ready-made shape. */
export const EXTRA_EASES = ['CustomEase', 'CustomBounce', 'CustomWiggle'] as const

export const EASE_TYPES = ['in', 'out', 'inOut'] as const

export const DURATIONS = [0.5, 1, 2.5, 5, 10] as const

export const VIEWS = ['graph', 'clock', 'box'] as const

/** What the code line writes for the families that take settings, as GSAP's docs write them. */
export const EASE_CODE = {
  steps: 'steps(12)',
  rough:
    'rough({ template: none.out, strength: 1, points: 20, taper: none, randomize: true, clamp: false })',
  slow: 'slow(0.7, 0.7, false)',
  expoScale: 'expoScale(0.5, 7, none)',
  CustomEase: 'custom',
  CustomBounce: 'bounce-custom',
  CustomWiggle: 'wiggle-custom',
} as const

// the graph is drawn in a 500 × 500 box, like GSAP's
export const SIZE = 500
export const GRID = 10
export const SAMPLES = 240
// the tween moves the target this far, so the value reads like the docs' `y: -500`
export const DISTANCE = -500
