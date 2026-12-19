import { FILM_PROPS, FilmDemo } from '@/components/shared/film-demo'
import type { DemoPropDoc } from '@/components/shared/demo-docs'
import { NoiseScanner } from '@/components/ui/noise-scanner'

const PROPS: DemoPropDoc[] = [
  {
    name: 'word',
    type: 'string',
    default: "'Craft Store'",
    description: 'The large word of the first pass.',
  },
  {
    name: 'tile',
    type: 'string',
    default: "'app'",
    description: 'Repeated over the whole picture in the next pass.',
  },
  {
    name: 'sentence',
    type: 'readonly string[]',
    description: 'One entry for each line. It stays when the beam has passed.',
  },
  {
    name: 'accent',
    type: 'string',
    default: "'mistakes'",
    description: 'The word in the sentence that the beam breaks up.',
  },
  {
    name: 'tagline',
    type: 'string',
    default: "'There’s more to craft'",
    description: 'The last card.',
  },
  ...FILM_PROPS,
]

export function NoiseScannerPage() {
  return (
    <FilmDemo
      slug="noise-scanner"
      component="NoiseScanner"
      title="Noise Scanner"
      description="A beam of white noise sweeps across the black and shows words only where it passes: a title, a wall of one word, then a sentence that stays. On the last pass it finds one word and crosses it out."
      props={PROPS}
    >
      {(film) => <NoiseScanner {...film} className="max-w-5xl" />}
    </FilmDemo>
  )
}
