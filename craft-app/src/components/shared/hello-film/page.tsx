import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwatches,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { DEFAULT_ACCENT, FILM_PARTS, FilmPlayer, HelloFilm } from '@/components/ui/hello-film'
import { pickColors } from '@/lib/colors'

const ACCENTS = pickColors(['royal', 'purple', 'pink', 'coral', 'tangerine', 'green', 'turquoise', 'sky'])
type Accent = keyof typeof ACCENTS

type View = 'film' | 'parts'
const VIEWS: readonly View[] = ['film', 'parts']
const VIEW_NAMES: Record<View, string> = { film: 'Whole film', parts: 'Single parts' }

const DEFAULTS = {
  view: 'film' as View,
  accent: DEFAULT_ACCENT as Accent,
  speed: 1,
  loop: true,
}

const COLOR_TYPE = 'PaletteColor'
const PROPS: DemoPropDoc[] = [
  {
    name: 'words',
    type: 'readonly string[]',
    description:
      'The sentence that types itself, word by word. The last word is selected and deleted, the two before it bend into boxes.',
  },
  {
    name: 'highlight',
    type: 'number',
    default: '3',
    description: 'Which word is written in the accent. It bends into the code in front of the boxes.',
  },
  {
    name: 'accent',
    type: COLOR_TYPE,
    default: "'royal'",
    description: 'The one colour of the film. Dark colours are lifted until they read on black.',
  },
  { name: 'speed', type: 'number', default: '1', description: '1 is the speed of the original.' },
  { name: 'loop', type: 'boolean', default: 'false', description: 'Starts over at the end.' },
  {
    name: 'autoPlay',
    type: 'boolean',
    default: 'true',
    description: 'Plays while it is on screen. With reduced motion the finished greeting is simply there.',
  },
  {
    name: '...props',
    type: "ComponentProps<'figure'>",
    description: 'Any other figure attribute.',
  },
]

export function HelloFilmPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { view, ...options } = settings.values

  return (
    <DemoPage
      eyebrow="ui / hello-film"
      title="Hello Film"
      description="Ten seconds of motion design in SVG. A wall of code loses its letters, and the empty boxes come back as other languages. Take it apart to see each part move by itself."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Show"
            options={VIEWS}
            value={view}
            onChange={(next) => settings.set('view', next)}
            format={(name) => VIEW_NAMES[name]}
          />
          <DemoSwatches
            label="Accent"
            colors={ACCENTS}
            value={options.accent}
            onChange={(next) => settings.set('accent', next)}
          />
          <DemoSlider
            label="Speed"
            value={options.speed}
            onValueChange={(next) => settings.set('speed', next)}
            min={0.25}
            max={1.5}
            step={0.25}
            unit="×"
          />
          <DemoSwitch
            label="Loop"
            checked={options.loop}
            onCheckedChange={(next) => settings.set('loop', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: [
          'src/components/ui/hello-film/',
          'src/hooks/use-playhead.ts',
          'src/lib/film.ts',
          'src/lib/colors.ts',
        ],
        usage: toUsageSnippet({
          component: 'HelloFilm',
          from: '@/components/ui/hello-film',
          props: options,
          defaults: { ...DEFAULTS, loop: false },
        }),
        props: PROPS,
      }}
    >
      {view === 'film' ? (
        <HelloFilm {...options} />
      ) : (
        <ul className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2">
          {FILM_PARTS.map(({ id, name, motion, children, ...part }) => (
            <li key={id}>
              <FilmPlayer
                {...part}
                {...options}
                label={name}
                controls="button"
                caption={
                  <>
                    <p className="truncate text-sm font-medium">{name}</p>
                    <p className="truncate text-xs text-neutral-400">{motion}</p>
                  </>
                }
              >
                {children}
              </FilmPlayer>
            </li>
          ))}
        </ul>
      )}
    </DemoPage>
  )
}
