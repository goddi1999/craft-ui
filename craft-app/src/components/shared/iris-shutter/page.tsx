import { FILM_PROPS, FilmDemo } from '@/components/shared/film-demo'
import type { DemoPropDoc } from '@/components/shared/demo-docs'
import { IrisShutter } from '@/components/ui/iris-shutter'

const PROPS: DemoPropDoc[] = [
  {
    name: 'words',
    type: 'readonly string[]',
    description: 'One for each shutter. An empty string shows the mark.',
  },
  {
    name: 'sentence',
    type: 'readonly string[]',
    description: 'Behind the last shutter, one entry for each line.',
  },
  {
    name: 'tagline',
    type: 'string',
    default: "'There’s more to craft'",
    description: 'The last card.',
  },
  ...FILM_PROPS,
]

export function IrisShutterPage() {
  return (
    <FilmDemo
      slug="iris-shutter"
      component="IrisShutter"
      title="Iris Shutter"
      description="Words printed on the blades of a camera shutter. It snaps open, the cut pieces fly past the viewer, and the next word waits on the shutter behind. Then everything runs back and closes."
      props={PROPS}
    >
      {(film) => <IrisShutter {...film} className="max-w-5xl" />}
    </FilmDemo>
  )
}
