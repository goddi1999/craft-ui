import {
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  LogoBlueprint,
  type BlueprintFill,
  type BlueprintSandColor,
  type LogoBlueprintProps,
  type LogoMode,
  type LogoTheme,
} from '@/components/ui/logo-blueprint'

import { SAND_GRAINS, SANDS, type VoiceSandGrain } from '@/components/ui/voice-sand'

import { RenaissancePalette } from './RenaissancePalette'

import { EVENLEARN } from '@/components/ui/evenlearn-logo'

type Show = NonNullable<LogoBlueprintProps['show']>
const SHOWS: readonly Show[] = ['film', 'mark', 'word']
const SHOW_NAMES: Record<Show, string> = { film: 'E, then name', mark: 'E', word: 'Name' }

const FILLS: readonly BlueprintFill[] = ['light', 'sand']
const SAND_COLORS: readonly BlueprintSandColor[] = ['theme', 'white', 'aqua', 'lilac', 'dune']

const THEMES: readonly LogoTheme[] = ['ink', 'renaissance']
const THEME_NAMES: Record<LogoTheme, string> = { ink: 'Ink', renaissance: 'Renaissance' }
const MODES: readonly LogoMode[] = ['auto', 'light', 'dark']

const DEFAULTS = {
  theme: 'renaissance' as LogoTheme,
  mode: 'auto' as LogoMode,
  fill: 'light' as BlueprintFill,
  grain: 'glyph' as VoiceSandGrain,
  sandColor: 'theme' as BlueprintSandColor,
  show: 'film' as Show,
  guides: true,
  points: true,
  light: true,
  speed: 1,
  loop: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'logo',
    type: 'BlueprintLogo',
    description:
      '{ mark, letters?, height, markWidth, width, markLines?, wordLines? }: SVG paths in one box that starts at 0 0, with the mark on the left. The lines are your own helper lines.',
  },
  {
    name: 'theme',
    type: "'ink' | 'renaissance'",
    default: "'ink'",
    description:
      'Black and white, or oxblood, marble and gilt. Each has a light and a dark version.',
  },
  {
    name: 'mode',
    type: "'auto' | 'light' | 'dark'",
    default: "'auto'",
    description: 'Follows light and dark mode of the page, or stays in one.',
  },
  {
    name: 'navigation',
    type: "'stepper' | 'buttons'",
    default: "'stepper'",
    description: 'How the steps under the stage look. Both come from Chapter Player.',
  },
  {
    name: 'show',
    type: "'film' | 'mark' | 'word'",
    default: "'film'",
    description: 'The mark first and then its word, the mark alone, or the whole logo at once.',
  },
  {
    name: 'fill',
    type: "'light' | 'sand'",
    default: "'light'",
    description:
      'Light alone turns the outlines solid, or a pile of sand fills them first, grain by grain, from the foot up.',
  },
  {
    name: 'grain',
    type: "'glyph' | 'dot' | 'tile'",
    default: "'glyph'",
    description: 'With sand: what a grain looks like, as in Voice Sand.',
  },
  {
    name: 'sandColor',
    type: SAND_COLORS.map((name) => `'${name}'`).join(' | '),
    default: "'theme'",
    description:
      'With sand: its colour until the light has passed. `theme` takes the colours of the theme; the others are darkened on a light stage until they read.',
  },
  {
    name: 'guides',
    type: 'boolean',
    default: 'true',
    description: 'Helper lines behind the drawing.',
  },
  {
    name: 'points',
    type: 'boolean',
    default: 'true',
    description: 'The square points of the pen tool.',
  },
  {
    name: 'light',
    type: 'boolean',
    default: 'true',
    description: 'The bar of light. Without it the shapes still fill along the same edge.',
  },
  {
    name: 'speed',
    type: 'number',
    default: '1',
    description: 'Below 1 is slower, good for looking closely.',
  },
  { name: 'loop', type: 'boolean', default: 'false', description: 'Starts over at the end.' },
  {
    name: 'autoPlay',
    type: 'boolean',
    default: 'true',
    description:
      'Plays while it is on screen. With reduced motion the finished logo is simply there.',
  },
]

export function LogoBlueprintPage() {
  const settings = useDemoSettings(DEFAULTS)
  const options = settings.values

  return (
    <DemoPage
      eyebrow="ui / logo-blueprint"
      title="Logo Blueprint"
      description="The construction drawing of Logo Gate as a part of its own, here with the EvenLearn logo. Helper lines run out, a pen draws each outline and sets its points, and a bar of light turns the drawing into the finished logo. Set Fill to sand, and a pile of grains builds the letters first. The steps under it jump to each part, and the ruler stops at any moment. The Renaissance theme comes in light and dark."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Theme"
            options={THEMES}
            value={options.theme}
            onChange={(next) => settings.set('theme', next)}
            format={(name) => THEME_NAMES[name]}
          />
          <DemoControlGroup
            title="Mode"
            options={MODES}
            value={options.mode}
            onChange={(next) => settings.set('mode', next)}
          />
          <DemoControlGroup
            title="Show"
            options={SHOWS}
            value={options.show}
            onChange={(next) => settings.set('show', next)}
            format={(name) => SHOW_NAMES[name]}
          />
          <DemoControlGroup
            title="Fill"
            options={FILLS}
            value={options.fill}
            onChange={(next) => settings.set('fill', next)}
          />
          {options.fill === 'sand' && (
            <>
              <DemoControlGroup
                title="Grain"
                options={SAND_GRAINS}
                value={options.grain}
                onChange={(next) => settings.set('grain', next)}
              />
              <DemoControlGroup
                title="Sand"
                options={SAND_COLORS}
                value={options.sandColor}
                onChange={(next) => settings.set('sandColor', next)}
                format={(name) => (name === 'theme' ? 'Theme' : SANDS[name].title)}
              />
            </>
          )}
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
            label="Helper lines"
            checked={options.guides}
            onCheckedChange={(next) => settings.set('guides', next)}
          />
          <DemoSwitch
            label="Points"
            checked={options.points}
            onCheckedChange={(next) => settings.set('points', next)}
          />
          <DemoSwitch
            label="Light"
            checked={options.light}
            onCheckedChange={(next) => settings.set('light', next)}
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
          'src/components/ui/logo-blueprint/',
          'src/components/ui/hello-film/',
          'src/components/ui/chapter-player/',
          'src/components/ui/text-dna/',
          'src/components/ui/voice-sand/',
          'src/components/shared/steppers/',
          'src/hooks/use-dark-mode.ts',
          'src/hooks/use-playhead.ts',
          'src/lib/film.ts',
          'src/lib/colors.ts',
        ],
        usage: toUsageSnippet({
          component: 'LogoBlueprint',
          from: '@/components/ui/logo-blueprint',
          props: { logo: { expression: 'logo' }, ...options },
          defaults: { ...DEFAULTS, theme: 'ink', loop: false },
        }),
        props: PROPS,
      }}
    >
      <div className="flex w-full flex-col gap-10">
        <LogoBlueprint
          logo={EVENLEARN}
          label="The EvenLearn logo is constructed: first the E, then the name"
          {...options}
        />
        {options.theme === 'renaissance' && <RenaissancePalette />}
      </div>
    </DemoPage>
  )
}
