import { useState } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSwatches,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { Button } from '@/components/ui/button'
import {
  ASSET_VIEWS,
  HILL_LAYOUT,
  HILL_SCENE_ASSETS,
  HILL_THEMES,
  HillAssets,
  HillScene,
  THEME_ROLES,
  without,
  type AssetView,
  type HillThemeName,
} from '@/components/ui/hill-scene'
import { readableOn } from '@/lib/colors'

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
const THEME_NAMES = Object.keys(HILL_THEMES) as HillThemeName[]
/** One swatch per theme: the colour of its hills. */
const SWATCHES = Object.fromEntries(
  THEME_NAMES.map((name) => [name, HILL_THEMES[name].hill]),
) as Record<HillThemeName, string>

const titled = (name: string) => name[0].toUpperCase() + name.slice(1)
const union = (names: readonly string[]) => names.map((name) => `'${name}'`).join(' | ')

const DEFAULTS = {
  theme: 'meadow' as HillThemeName,
  sky: true,
  trees: true,
  clouds: true,
  entrance: true,
  idle: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'theme',
    type: `${union(THEME_NAMES)} | HillTheme`,
    default: "'meadow'",
    description: `A named theme, or your own colours by role: ${THEME_ROLES.join(', ')}. A change blends over in the running scene.`,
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
    type: 'boolean',
    default: 'true',
    description:
      'On load the hills bounce up from back to front, the trees pop out behind them and the clouds drift in. Off, and under reduced motion, the finished scene is there at once.',
  },
  {
    name: 'replay',
    type: 'number',
    description: 'Plays the entrance again when it changes.',
  },
  {
    name: 'onEntranceEnd',
    type: '() => void',
    description: 'Called when the entrance has played to its end.',
  },
  {
    name: 'idle',
    type: 'boolean',
    default: 'true',
    description:
      'Slowly drifting clouds and a slight sway of the trees. It pauses off screen and in a hidden tab, and never runs under reduced motion.',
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
  const { theme, sky, trees, clouds, entrance, idle } = settings.values
  const [shown, setShown] = useState<(typeof SHOWN)[number]>('scene')
  const [replay, setReplay] = useState(0)
  const [view, setView] = useState<AssetView>('front')
  const scene = { theme, sky, trees, clouds, entrance, idle, replay }

  return (
    <DemoPage
      eyebrow="ui / hill-scene"
      title="Hill Scene"
      description="Felt hills, knitted trees and cotton clouds, modelled in three.js as a background. Every hill, tree and cloud is an asset of its own, six themes recolour the running scene, and on load it all bounces up from back to front."
      align="stretch"
      bleed
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoAction
            onClick={() => setReplay((count) => count + 1)}
            disabled={!entrance || shown === 'assets'}
          >
            Replay
          </DemoAction>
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
            title="Theme"
            options={THEME_NAMES}
            value={theme}
            onChange={(next) => settings.set('theme', next)}
            format={titled}
          />
          <DemoSwatches
            label="Theme by its hills"
            colors={SWATCHES}
            value={theme}
            onChange={(next) => settings.set('theme', next)}
          />
          <DemoSwitch
            label="Sky"
            checked={sky}
            onCheckedChange={(next) => settings.set('sky', next)}
          />
          <DemoSwitch
            label="Entrance"
            checked={entrance}
            onCheckedChange={(next) => settings.set('entrance', next)}
          />
          <DemoSwitch
            label="Idle"
            checked={idle}
            onCheckedChange={(next) => settings.set('idle', next)}
          />
          <DemoSwitch
            label="Trees"
            checked={trees}
            onCheckedChange={(next) => settings.set('trees', next)}
          />
          <DemoSwitch
            label="Clouds"
            checked={clouds}
            onCheckedChange={(next) => settings.set('clouds', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/hill-scene/', 'src/lib/colors.ts'],
        usage: toUsageSnippet({
          component: 'HillScene',
          from: '@/components/ui/hill-scene',
          props: {
            theme,
            sky,
            trees,
            clouds,
            entrance,
            idle,
            className: 'absolute inset-0',
          },
          defaults: DEFAULTS,
        }),
        props: PROPS,
      }}
    >
      {shown === 'assets' && <HillAssets theme={theme} sky={sky} view={view} />}
      {shown === 'scene' && (
        <HillScene
          {...scene}
          aria-label="Soft hills with round trees under a sky with a few clouds"
          className="aspect-[736/416] max-sm:aspect-[3/4]"
        />
      )}
      {shown === 'text' && (
        <HillScene {...scene} layout={QUIET_LAYOUT} className="h-[36rem]">
          <div
            className="flex flex-col items-center px-6 pt-20 sm:pt-10 text-center"
            style={{ color: sky ? readableOn(HILL_THEMES[theme].sky) : undefined }}
          >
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
