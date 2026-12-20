import { gsap } from 'gsap'
import { CustomBounce } from 'gsap/CustomBounce'
import { CustomEase } from 'gsap/CustomEase'
import { CustomWiggle } from 'gsap/CustomWiggle'
import { ExpoScaleEase, RoughEase, SlowMo } from 'gsap/EasePack'

import { CORE_EASES, EASE_CODE } from './ease-visualizer.constants'
import type { EaseChoice } from './ease-visualizer.types'

gsap.registerPlugin(CustomEase, CustomBounce, CustomWiggle, RoughEase, SlowMo, ExpoScaleEase)

// one ready-made shape for each of the three extras, under the names the code line shows
CustomEase.create(EASE_CODE.CustomEase, 'M0,0 C0.126,0.382 0.282,0.674 0.44,0.822 0.632,1.002 0.818,1.001 1,1')
CustomBounce.create(EASE_CODE.CustomBounce, { strength: 0.6, squash: 0 })
CustomWiggle.create(EASE_CODE.CustomWiggle, { wiggles: 6, type: 'easeOut' })

// rough is random; drawn once, so the graph and the preview follow the same jagged line
const ROUGH = RoughEase.ease.config({
  template: gsap.parseEase('none'),
  strength: 1,
  points: 20,
  taper: 'none',
  randomize: true,
  clamp: false,
})

const ADJUSTABLE = new Set<string>(
  CORE_EASES.filter((ease) => ease.adjust).map((ease) => ease.family),
)

/** The ease as GSAP writes it, e.g. `power1.out`, `steps(12)` or `none`. */
export function toEaseString({ family, type }: EaseChoice): string {
  if (ADJUSTABLE.has(family)) return `${family}.${type}`
  if (family in EASE_CODE) return EASE_CODE[family as keyof typeof EASE_CODE]
  return family
}

/** The ease as a function from progress (0 to 1) to value. */
export function toEaseFunction(choice: EaseChoice): (progress: number) => number {
  if (choice.family === 'rough') return ROUGH
  return gsap.parseEase(toEaseString(choice))
}

/** Every value along the curve, for the graph and its range. */
export function sampleEase(ease: (progress: number) => number, samples: number) {
  return Array.from({ length: samples + 1 }, (_, i) => ease(i / samples))
}
