import { FILM_PROPS, FilmDemo } from '@/components/shared/film-demo'
import type { DemoPropDoc } from '@/components/shared/demo-docs'
import { HopBall } from '@/components/ui/hop-ball'

const PROPS: DemoPropDoc[] = [
  {
    name: 'words',
    type: 'readonly [string, string]',
    default: "['Find me', 'on phone']",
    description: 'Built as solid letters from the installed font.',
  },
  {
    name: 'sentence',
    type: 'readonly string[]',
    description: 'One entry for each line. The ball takes the place of its full stop.',
  },
  {
    name: 'tagline',
    type: 'string',
    default: "'There’s more to craft'",
    description: 'The last card.',
  },
  ...FILM_PROPS,
]

export function HopBallPage() {
  return (
    <FilmDemo
      slug="hop-ball"
      component="HopBall"
      title="Hop Ball"
      description="A black ball hops along two words that lie on the floor, flies past the viewer between the letters, and comes to rest as the full stop of a sentence that rises out of the wall."
      props={PROPS}
    >
      {(film) => <HopBall {...film} className="max-w-5xl" />}
    </FilmDemo>
  )
}
