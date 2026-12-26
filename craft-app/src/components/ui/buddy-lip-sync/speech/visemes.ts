import type { MouthValues } from '../buddy-lip-sync.types'

/** What the mouth does for one sound. `weight` is how long it lasts next to the others. */
type Viseme = { values: Partial<MouthValues>; weight: number; closed?: boolean; vowel?: boolean }

const VISEMES = {
  // lips shut: m, b, p
  closed: { values: { press: 1 }, weight: 0.6, closed: true },
  // lower lip under the upper teeth: f, v
  bite: { values: { press: 0.4, upperLipUp: 0.6, jaw: 0.04 }, weight: 0.6 },
  ah: {
    values: { jaw: 0.9, wide: 0.25, upperLipUp: 0.2, lowerLipDown: 0.3 },
    weight: 1,
    vowel: true,
  },
  eh: {
    values: { jaw: 0.5, wide: 0.6, upperLipUp: 0.3, lowerLipDown: 0.25 },
    weight: 1,
    vowel: true,
  },
  ee: {
    values: {
      jaw: 0.2,
      wide: 0.9,
      smileLeft: 0.4,
      smileRight: 0.4,
      upperLipUp: 0.4,
      lowerLipDown: 0.3,
    },
    weight: 1,
    vowel: true,
  },
  oh: { values: { jaw: 0.42, round: 0.95 }, weight: 1, vowel: true },
  oo: { values: { jaw: 0.18, pucker: 0.95, round: 0.25 }, weight: 1, vowel: true },
  // teeth together and bared: s, z, c, x
  hiss: { values: { jaw: 0.05, wide: 0.55, upperLipUp: 0.55, lowerLipDown: 0.5 }, weight: 0.6 },
  // the same with the lips pushed forward: sh, ch, j
  hush: { values: { jaw: 0.12, pucker: 0.6, upperLipUp: 0.4, lowerLipDown: 0.4 }, weight: 0.6 },
  tongue: { values: { jaw: 0.2, wide: 0.2, upperLipUp: 0.3, lowerLipDown: 0.1 }, weight: 0.5 },
  throat: { values: { jaw: 0.32, wide: 0.1 }, weight: 0.5 },
  growl: { values: { jaw: 0.2, pucker: 0.5, round: 0.2 }, weight: 0.55 },
} as const satisfies Record<string, Viseme>

type VisemeName = keyof typeof VISEMES
const visemeOf = (name: VisemeName): Viseme => VISEMES[name]

/** Letters to sounds, longest first. Written for English, close enough for German. */
const SPELLINGS: readonly (readonly [string, readonly VisemeName[]])[] = [
  ['tch', ['hush']],
  ['sch', ['hush']],
  ['igh', ['ah', 'ee']],
  ['oo', ['oo']],
  ['ou', ['ah', 'oo']],
  ['ow', ['oh', 'oo']],
  ['oa', ['oh']],
  ['oy', ['oh', 'ee']],
  ['oi', ['oh', 'ee']],
  ['ee', ['ee']],
  ['ea', ['ee']],
  ['ie', ['ee']],
  ['ei', ['ah', 'ee']],
  ['ai', ['eh', 'ee']],
  ['ay', ['eh', 'ee']],
  ['au', ['oh']],
  ['aw', ['oh']],
  ['ew', ['oo']],
  ['ue', ['oo']],
  ['sh', ['hush']],
  ['ch', ['hush']],
  ['th', ['tongue']],
  ['ph', ['bite']],
  ['wh', ['oo']],
  ['qu', ['throat', 'oo']],
  ['ck', ['throat']],
  ['ng', ['throat']],
  ['mm', ['closed']],
  ['bb', ['closed']],
  ['pp', ['closed']],
  ['a', ['ah']],
  ['ä', ['eh']],
  ['e', ['eh']],
  ['i', ['ee']],
  ['y', ['ee']],
  ['o', ['oh']],
  ['ö', ['oh']],
  ['u', ['oo']],
  ['ü', ['oo']],
  ['w', ['oo']],
  ['m', ['closed']],
  ['b', ['closed']],
  ['p', ['closed']],
  ['f', ['bite']],
  ['v', ['bite']],
  ['s', ['hiss']],
  ['z', ['hiss']],
  ['c', ['hiss']],
  ['x', ['throat', 'hiss']],
  ['ß', ['hiss']],
  ['j', ['hush']],
  ['r', ['growl']],
  ['t', ['tongue']],
  ['d', ['tongue']],
  ['n', ['tongue']],
  ['l', ['tongue']],
  ['k', ['throat']],
  ['g', ['throat']],
  ['h', ['throat']],
  ['q', ['throat']],
]

const VOWELS = /[aeiouyäöü]/

/** The sounds of one word, read off its letters. A word without letters, like "3", is an `eh`. */
export function soundsOf(word: string): Viseme[] {
  let letters = word.toLowerCase().replace(/[^a-zäöüß]/g, '')
  // a last e after a consonant is silent, as in "move"
  if (letters.length > 2 && /[^aeiouy]e$/.test(letters) && VOWELS.test(letters.slice(0, -1)))
    letters = letters.slice(0, -1)
  const names: VisemeName[] = []
  for (let at = 0; at < letters.length;) {
    const found = SPELLINGS.find(([spelling]) => letters.startsWith(spelling, at))
    if (!found) {
      at += 1
      continue
    }
    for (const name of found[1]) if (names.at(-1) !== name || visemeOf(name).vowel) names.push(name)
    at += found[0].length
  }
  return (names.length > 0 ? names : (['eh'] as const)).map(visemeOf)
}
