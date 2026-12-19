import { FILM_PROPS, FilmDemo } from '@/components/shared/film-demo'
import type { DemoPropDoc } from '@/components/shared/demo-docs'
import { LetterDrop } from '@/components/ui/letter-drop'

const PROPS: DemoPropDoc[] = [
  {
    name: 'word',
    type: 'string',
    default: "'screen'",
    description: 'Stands on the wall and is hit.',
  },
  {
    name: 'letters',
    type: 'string',
    default: "'ource'",
    description: 'Up to five, thrown one after the other.',
  },
  {
    name: 'burst',
    type: 'string',
    description: 'Thrown all at once after that.',
  },
  {
    name: 'sentence',
    type: 'readonly string[]',
    description: 'One entry for each line.',
  },
  {
    name: 'accent',
    type: 'string',
    default: "'2x'",
    description: 'The part of the sentence that falls into its place.',
  },
  {
    name: 'tagline',
    type: 'string',
    default: "'There’s more to craft'",
    description: 'The last card.',
  },
  ...FILM_PROPS,
]

export function LetterDropPage() {
  return (
    <FilmDemo
      slug="letter-drop"
      component="LetterDrop"
      title="Letter Drop"
      description="Black letters are thrown at a word, bounce off and fall: first one by one, then an armful at once. The picture moves down to a sentence, and the last two tumble into their gap."
      props={PROPS}
    >
      {(film) => <LetterDrop {...film} className="max-w-5xl" />}
    </FilmDemo>
  )
}
