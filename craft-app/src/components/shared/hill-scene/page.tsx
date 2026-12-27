import { useRef, useState, type CSSProperties } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSlider,
  DemoSwatches,
  DemoSwitch,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { Button } from '@/components/ui/button'
import {
  ASSET_VIEWS,
  HILL_EASINGS,
  HILL_EFFECTS,
  HILL_ENTRANCES,
  HILL_LAYOUT,
  HILL_SCENE_ASSETS,
  HILL_THEME_TITLES,
  HILL_THEMES,
  HillAssets,
  HillScene,
  resolveTheme,
  THEME_ROLES,
  without,
  type AssetView,
  type HillEasing,
  type HillEffect,
  type HillEntrance,
  type HillMode,
  type HillSceneHandle,
  type HillThemeName,
} from '@/components/ui/hill-scene'
import { PALETTE, PALETTE_NAMES, readableOn } from '@/lib/colors'
import { cn } from '@/lib/utils'

const SHOWN = ['scene', 'text', 'assets'] as const
const SHOWN_NAMES: Record<(typeof SHOWN)[number], string> = {
  scene: 'Scene',
  text: 'Behind text',
  assets: 'Single assets',
}
const VIEW_NAMES: Record<AssetView, string> = {
  front: 'Front',
  'three-quarter': '3/4',
  side: 'Side',
  top: 'Top',
  base: 'Base',
}
/** Behind text: no cloud in the middle, and the others further out, clear of the headline. */
const QUIET_LAYOUT = without(HILL_LAYOUT, 'cloud-long', 'cloud-puff').map((entry) =>
  'rise' in entry ? { ...entry, x: entry.x + (entry.x < 368 ? -60 : 70) } : entry,
)
const DRAWN_THEMES = Object.keys(HILL_THEMES) as (keyof typeof HILL_THEMES)[]
const MODES = ['auto', 'light', 'dark'] as const
const ORDERS = ['chain', 'together'] as const
const SIDES = ['left', 'right'] as const
const EFFECT_NAMES: Record<HillEffect, string> = {
  'cloud-fall': 'Clouds fall',
  shake: 'Hills shake',
  shed: 'Leaves fall',
}
/** Looks that need more than one setting. */
const SEASONS = {
  summer: { foliage: 1, snow: 0 },
  autumn: { foliage: 0.45, snow: 0 },
  christmas: { foliage: 0, snow: 0.8 },
} as const
type Season = keyof typeof SEASONS
const SEASON_NAMES = Object.keys(SEASONS) as Season[]

const titled = (name: string) => name[0].toUpperCase() + name.slice(1)
const union = (names: readonly string[]) => names.map((name) => `'${name}'`).join(' | ')

const DEFAULTS = {
  theme: 'meadow' as HillThemeName,
  accent: '',
  mode: 'auto' as HillMode,
  sky: true,
  trees: true,
  clouds: true,
  entrance: 'rise' as HillEntrance | false,
  easing: 'spring' as HillEasing,
  stagger: 1,
  speed: 1,
  idle: true,
  wind: 1,
  cloudSpeed: 1,
  foliage: 1,
  fallenClouds: false,
  snow: 0,
  stars: true,
  effectOrder: 'chain' as (typeof ORDERS)[number],
  strength: 1,
  effectHold: 1.4,
  brightness: 1,
  shadows: 1,
  sunSide: 'left' as (typeof SIDES)[number],
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'theme',
    type: `${union(DRAWN_THEMES)} | PaletteColor | HillTheme`,
    default: "'meadow'",
    description: `One of six drawn themes, any of the ${Object.keys(PALETTE).length} palette colours by name ('tangerine', 'navy' …), or your own colours by role: ${THEME_ROLES.join(', ')}. A change blends over in the running scene.`,
  },
  {
    name: 'accent',
    type: 'PaletteColor | string',
    description:
      'Makes a whole theme from one colour: a palette name or any CSS colour. The hills take it, and sky, crowns, patches and light are chosen to go with its hue. It wins over theme.',
  },
  {
    name: 'mode',
    type: "'auto' | 'light' | 'dark'",
    default: "'auto'",
    description:
      'Night for every theme: darker colours, moonlight and stars. auto follows the page.',
  },
  {
    name: 'sky',
    type: 'boolean',
    default: 'true',
    description:
      'Off, the background is transparent: whatever is behind the scene shows instead of the sky. HillAssets takes it too.',
  },
  {
    name: 'trees',
    type: 'boolean',
    default: 'true',
    description: 'Shows the trees. Off, only hills and clouds are left.',
  },
  {
    name: 'clouds',
    type: 'boolean',
    default: 'true',
    description: 'Shows the clouds.',
  },
  {
    name: 'entrance',
    type: `boolean | ${union(HILL_ENTRANCES)}`,
    default: 'true',
    description:
      'Where things come from on load. rise: up from the lower edge. slide: up from both sides. grow: out of the ground. drop: trees and clouds fall from the sky. Off, and under reduced motion, the finished scene is there at once.',
  },
  {
    name: 'easing',
    type: union(HILL_EASINGS),
    default: "'spring'",
    description: 'How they arrive. It works with every entrance.',
  },
  {
    name: 'stagger / speed',
    type: 'number',
    default: '1 / 1',
    description:
      'The gaps between one thing and the next, 0 for none, and the pace of entrance and effects.',
  },
  {
    name: 'replay / onEntranceEnd',
    type: 'number / () => void',
    description: 'Plays the entrance again when it changes, and tells when it is over.',
  },
  {
    name: 'effects',
    type: `HillEffect | HillEffect[]`,
    default: `[${union(HILL_EFFECTS).replaceAll(' | ', ', ')}]`,
    description:
      'What playEffects sets off. Each works alone; together the falling clouds shake the hills and that shakes off the leaves.',
  },
  {
    name: 'playEffects / onEffectsEnd',
    type: 'number / () => void',
    description: 'Plays the effects once each time it changes, and tells when they are over.',
  },
  {
    name: 'effectOrder',
    type: union(ORDERS),
    default: "'chain'",
    description: 'chain: one causes the next. together: all start at once.',
  },
  {
    name: 'strength / effectHold',
    type: 'number',
    default: '1 / 1.4',
    description:
      'How hard the hills shake, and the seconds until leaves and clouds return. Infinity leaves them on the ground.',
  },
  {
    name: 'foliage',
    type: 'number',
    default: '1',
    description:
      'Leaves on the trees: 1 is all of them, 0 only branches. A change sheds them or grows them again. HillAssets takes it too.',
  },
  {
    name: 'fallenClouds',
    type: 'boolean',
    default: 'false',
    description: 'The clouds fall and stay on the hills. Off, they float back up.',
  },
  {
    name: 'snow / stars',
    type: 'number / boolean',
    default: '0 / true',
    description: 'Falling snow from 0 to 1, and stars in the dark mode.',
  },
  {
    name: 'idle',
    type: 'boolean',
    default: 'true',
    description:
      'Slowly drifting clouds and a slight sway of the trees. It pauses off screen and in a hidden tab, and never runs under reduced motion.',
  },
  {
    name: 'wind / cloudSpeed',
    type: 'number',
    default: '1 / 1',
    description:
      'Wind in trees, leaves and snow, below 0 to the left, and the pace of the drifting clouds.',
  },
  {
    name: 'brightness / shadows / sunSide',
    type: "number / number / 'left' | 'right'",
    default: "1 / 1 / 'left'",
    description: 'The light: how bright, how dark its shadows are and where it comes from.',
  },
  {
    name: 'handleRef',
    type: 'Ref<HillSceneHandle>',
    description: "play('shake') sets off an effect from code, enter() plays the entrance again.",
  },
  {
    name: 'layout',
    type: 'HillPlacement[]',
    default: 'HILL_LAYOUT',
    description:
      'What stands where, in units of the 736 × 416 picture. Leave entries out, move them or add more; `without(HILL_LAYOUT, "cloud")` drops one kind. Keep the array outside the component or memoize it.',
  },
  {
    name: 'aria-label',
    type: 'string',
    description:
      'Names the picture for screen readers. Without it, the scene is hidden from them as decoration.',
  },
  {
    name: 'children',
    type: 'ReactNode',
    description: 'What stands in front. Only the children catch the pointer; the scene does not.',
  },
  {
    name: 'assets',
    type: 'HillAssetName[]',
    description: `HillAssets: which parts to show, each on its own. One of ${union(HILL_SCENE_ASSETS)}.`,
  },
  {
    name: 'view',
    type: union(ASSET_VIEWS),
    default: "'front'",
    description:
      'HillAssets: the side the mountain, the trees and the clouds are seen from. The layers of hills only have a front.',
  },
  {
    name: 'columns',
    type: 'number',
    default: '4',
    description: 'HillAssets: cells in a row. Narrow screens show two.',
  },
]

export function HillScenePage() {
  const settings = useDemoSettings(DEFAULTS)
  const { values, set } = settings
  const { theme, sky, foliage, snow } = values
  const [shown, setShown] = useState<(typeof SHOWN)[number]>('scene')
  const [view, setView] = useState<AssetView>('front')
  const handle = useRef<HillSceneHandle>(null)
  const accent = values.accent || undefined
  const dayText = readableOn(resolveTheme({ theme, accent, night: false }).sky)
  const scene = { ...values, accent, handleRef: handle }
  const season = SEASON_NAMES.find(
    (name) => SEASONS[name].foliage === foliage && SEASONS[name].snow === snow,
  )
  const chooseTheme = (next: HillThemeName) => {
    set('theme', next)
    set('accent', '')
  }

  return (
    <DemoPage
      eyebrow="ui / hill-scene"
      title="Hill Scene"
      description="Felt hills, knitted trees and cotton clouds, modelled in three.js as a background. Every hill, tree and cloud is an asset of its own, every palette colour is a theme by day and by night, and clouds, hills and leaves can fall, shake and come back."
      align="stretch"
      bleed
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <div className="flex flex-wrap gap-1.5 sm:col-span-full">
            <DemoAction onClick={() => handle.current?.play()} disabled={shown === 'assets'}>
              All effects
            </DemoAction>
            {HILL_EFFECTS.map((effect) => (
              <DemoAction
                key={effect}
                onClick={() => handle.current?.play(effect)}
                disabled={shown === 'assets'}
              >
                {EFFECT_NAMES[effect]}
              </DemoAction>
            ))}
            <DemoAction
              onClick={() => handle.current?.enter()}
              disabled={!values.entrance || shown === 'assets'}
            >
              Replay entrance
            </DemoAction>
          </div>
          <DemoControlGroup
            title="Show"
            options={SHOWN}
            value={shown}
            onChange={setShown}
            format={(option) => SHOWN_NAMES[option]}
          />
          {shown === 'assets' && (
            <DemoControlGroup
              title="Seen from"
              options={ASSET_VIEWS}
              value={view}
              onChange={setView}
              format={(option) => VIEW_NAMES[option]}
            />
          )}
          <DemoControlGroup
            title="Drawn themes"
            options={DRAWN_THEMES}
            value={accent ? undefined : DRAWN_THEMES.find((name) => name === theme)}
            onChange={chooseTheme}
            format={titled}
          />
          <DemoSwatches
            label={`Colour themes: ${accent ? 'your accent' : HILL_THEME_TITLES[theme]}`}
            colors={PALETTE}
            value={PALETTE_NAMES.find((name) => !accent && name === theme)}
            onChange={(next) => chooseTheme(next)}
          />
          <DemoTextField
            label="Your own accent"
            value={values.accent}
            onValueChange={(next) => set('accent', next)}
            placeholder="#7a5cff"
          />
          <DemoControlGroup
            title="Mode"
            options={MODES}
            value={values.mode}
            onChange={(next) => set('mode', next)}
            format={titled}
          />
          <DemoControlGroup
            title="Season"
            options={SEASON_NAMES}
            value={season}
            onChange={(next) => {
              set('foliage', SEASONS[next].foliage)
              set('snow', SEASONS[next].snow)
            }}
            format={titled}
          />
          <DemoSlider
            label="Leaves"
            value={values.foliage}
            onValueChange={(next) => set('foliage', next)}
            min={0}
            max={1}
            step={0.05}
          />
          <DemoSlider
            label="Snow"
            value={values.snow}
            onValueChange={(next) => set('snow', next)}
            min={0}
            max={1}
            step={0.05}
          />
          <DemoControlGroup
            title="Entrance"
            options={HILL_ENTRANCES}
            value={values.entrance || undefined}
            onChange={(next) => set('entrance', next)}
            format={titled}
          />
          <DemoControlGroup
            title="Easing"
            options={HILL_EASINGS}
            value={values.easing}
            onChange={(next) => set('easing', next)}
            format={titled}
          />
          <DemoSlider
            label="Stagger"
            value={values.stagger}
            onValueChange={(next) => set('stagger', next)}
            min={0}
            max={2}
            step={0.1}
          />
          <DemoSlider
            label="Speed"
            value={values.speed}
            onValueChange={(next) => set('speed', next)}
            min={0.25}
            max={2}
            step={0.05}
          />
          <DemoControlGroup
            title="Effects start"
            options={ORDERS}
            value={values.effectOrder}
            onChange={(next) => set('effectOrder', next)}
            format={titled}
          />
          <DemoSlider
            label="Shake strength"
            value={values.strength}
            onValueChange={(next) => set('strength', next)}
            min={0}
            max={2.5}
            step={0.1}
          />
          <DemoSlider
            label="Seconds until all returns"
            value={values.effectHold}
            onValueChange={(next) => set('effectHold', next)}
            min={0}
            max={6}
            step={0.2}
          />
          <DemoSlider
            label="Wind"
            value={values.wind}
            onValueChange={(next) => set('wind', next)}
            min={-3}
            max={3}
            step={0.1}
          />
          <DemoSlider
            label="Cloud speed"
            value={values.cloudSpeed}
            onValueChange={(next) => set('cloudSpeed', next)}
            min={0}
            max={8}
            step={0.5}
          />
          <DemoSlider
            label="Brightness"
            value={values.brightness}
            onValueChange={(next) => set('brightness', next)}
            min={0.5}
            max={1.4}
            step={0.05}
          />
          <DemoSlider
            label="Shadows"
            value={values.shadows}
            onValueChange={(next) => set('shadows', next)}
            min={0}
            max={1.8}
            step={0.1}
          />
          <DemoControlGroup
            title="Light from"
            options={SIDES}
            value={values.sunSide}
            onChange={(next) => set('sunSide', next)}
            format={titled}
          />
          <DemoSwitch
            label="Entrance on load"
            checked={values.entrance !== false}
            onCheckedChange={(next) => set('entrance', next ? 'rise' : false)}
          />
          <DemoSwitch
            label="Clouds on the ground"
            checked={values.fallenClouds}
            onCheckedChange={(next) => set('fallenClouds', next)}
          />
          <DemoSwitch
            label="Idle"
            checked={values.idle}
            onCheckedChange={(next) => set('idle', next)}
          />
          <DemoSwitch
            label="Sky"
            checked={values.sky}
            onCheckedChange={(next) => set('sky', next)}
          />
          <DemoSwitch
            label="Stars at night"
            checked={values.stars}
            onCheckedChange={(next) => set('stars', next)}
          />
          <DemoSwitch
            label="Trees"
            checked={values.trees}
            onCheckedChange={(next) => set('trees', next)}
          />
          <DemoSwitch
            label="Clouds"
            checked={values.clouds}
            onCheckedChange={(next) => set('clouds', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/hill-scene/', 'src/lib/colors.ts'],
        usage: toUsageSnippet({
          component: 'HillScene',
          from: '@/components/ui/hill-scene',
          props: { ...values, className: 'absolute inset-0' },
          defaults: DEFAULTS,
        }),
        props: PROPS,
      }}
    >
      {shown === 'assets' && (
        <HillAssets
          theme={theme}
          accent={accent}
          mode={values.mode}
          foliage={foliage}
          sky={sky}
          view={view}
        />
      )}
      {shown === 'scene' && (
        <HillScene
          {...scene}
          aria-label="Soft hills with round trees under a sky with a few clouds"
          className="aspect-[736/416] max-sm:aspect-[3/4]"
        />
      )}
      {shown === 'text' && (
        <HillScene
          {...scene}
          layout={QUIET_LAYOUT}
          className={cn(
            'h-[36rem]',
            sky && 'data-[mode=dark]:text-neutral-50 data-[mode=light]:text-(--day-text)',
          )}
          style={{ '--day-text': dayText } as CSSProperties}
        >
          <div className="flex flex-col items-center px-6 pt-20 sm:pt-10 text-center">
            <h2 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              A softer place to start
            </h2>
            <p className="mt-4 max-w-sm text-base font-medium text-pretty">
              The hills stay behind the words and leave every click to them.
            </p>
            <Button className="mt-6">Take a walk</Button>
          </div>
        </HillScene>
      )}
    </DemoPage>
  )
}
