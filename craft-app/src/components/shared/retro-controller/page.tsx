import { useMemo, useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  RETRO_CONTROLLER_BODIES,
  RETRO_CONTROLLER_BUTTON_SETS,
  RETRO_CONTROLLER_BUTTONS,
  RETRO_CONTROLLER_VIEWS,
  RetroController,
  RetroLanding,
  type RetroControllerBody,
  type RetroControllerButtonSet,
  type RetroControllerView,
} from '@/components/ui/retro-controller'

const SHOWN = ['landing', 'pad'] as const
const HOLDS = ['none', 'up', 'select', 'x', 'a', 'b', 'y'] as const
type Hold = (typeof HOLDS)[number]

const titled = (name: string) => name[0].toUpperCase() + name.slice(1)
const union = (names: readonly string[]) => names.map((name) => `'${name}'`).join(' | ')
const VIEW_NAMES: Record<RetroControllerView, string> = {
  front: 'Front',
  tilted: 'Tilted',
  apart: 'Taken apart',
}

const DEFAULTS = {
  body: 'bone' as RetroControllerBody,
  buttons: 'classic' as RetroControllerButtonSet,
  view: 'front' as RetroControllerView,
  hold: 'none' as Hold,
  animated: true,
  cursors: true,
  brand: 'Pad Studio',
  wordmark: 'Craft Pad',
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'body',
    type: union(RETRO_CONTROLLER_BODIES),
    default: "'bone'",
    description: 'The shell colour. A change blends over. Both components take it.',
  },
  {
    name: 'buttons',
    type: union(RETRO_CONTROLLER_BUTTON_SETS),
    default: "'classic'",
    description:
      'The colours of the four face buttons, and of the squares in the landing page’s link row.',
  },
  {
    name: 'view',
    type: union(RETRO_CONTROLLER_VIEWS),
    default: "'front'",
    description:
      'Where the pad is seen from: straight on, lying tilted, or tilted with every part lifted off the shell.',
  },
  {
    name: 'animated',
    type: 'boolean',
    default: 'true',
    description:
      'Off, changes happen at once, the pad does not lean towards the pointer and the landing page has no entrance. Reduced motion does the same.',
  },
  {
    name: 'wordmark',
    type: 'string',
    default: "'Craft Pad'",
    description: 'The words printed at the top of the shell.',
  },
  {
    name: 'pressed',
    type: 'RetroControllerButton[]',
    description: `RetroController: buttons held down from outside, on top of the one under the pointer. One of ${union(RETRO_CONTROLLER_BUTTONS)}.`,
  },
  {
    name: 'onPress / onRelease',
    type: '(button: RetroControllerButton) => void',
    description:
      'RetroController: a button went down or came up, by pointer, by keyboard or by a screen reader.',
  },
  {
    name: 'labels',
    type: 'Partial<Record<RetroControllerButton, string>>',
    description:
      'RetroController: names for screen readers. `select` and `start` are printed under the two pills as well.',
  },
  {
    name: 'brand',
    type: 'string',
    default: "'Pad Studio'",
    description: 'RetroLanding: the name at the top left.',
  },
  {
    name: 'nav / action',
    type: '{ label: string; href: string }[] / { label: string; href: string }',
    description: 'RetroLanding: the links in the pill at the top, and the button at the top right.',
  },
  {
    name: 'tagline / headline',
    type: 'string / string[]',
    description: 'RetroLanding: the small line over the headline, and the headline line by line.',
  },
  {
    name: 'pills',
    type: '[RetroLandingTarget, RetroLandingTarget]',
    description:
      'RetroLanding: where the pad’s two pills lead. Their labels are printed under them.',
  },
  {
    name: 'links',
    type: "{ button: 'x' | 'a' | 'b' | 'y'; label: string; href: string }[]",
    description:
      'RetroLanding: the row under the pad. Each link belongs to one face button and wears its colour; pressing either one presses the other.',
  },
  {
    name: 'cursors',
    type: '{ name: string; color: UserCursorColor; labelTextColor?: UserCursorLabelColor }[]',
    description:
      'RetroLanding: two named cursors, made with UserCursor. They rest beside the pad and the headline, and follow the pointer when it comes close. An empty list hides them; so do touch screens and narrow cards.',
  },
  {
    name: 'onNavigate',
    type: '(target: RetroLandingTarget) => boolean | void',
    description:
      'RetroLanding: a link, a pill or a face button was chosen. Return false to keep the browser from going to the href.',
  },
  {
    name: '--retro-*',
    type: 'CSS colours',
    description:
      'Every colour is a token in retro-controller.css, scoped to the two components: five OKLCH ramps (neutral, blue, red, yellow, green) and roles on top, with light and dark values. Override a role on the component to recolour it; the 3D scene reads the same tokens.',
  },
]

export function RetroControllerPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { body, buttons, view, hold, animated, cursors, brand, wordmark } = settings.values
  const [shown, setShown] = useState<(typeof SHOWN)[number]>('landing')
  const [chosen, setChosen] = useState('Press a button, a pill or a link.')
  const held = useMemo(() => (hold === 'none' ? undefined : [hold]), [hold])

  const usage = toUsageSnippet({
    component: 'RetroLanding',
    from: '@/components/ui/retro-controller',
    props: {
      brand,
      wordmark,
      body,
      buttons,
      view,
      animated,
      cursors: cursors ? undefined : { expression: '[]' },
      onNavigate: { expression: '(target) => router.push(target.href)' },
    },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / retro-controller"
      title="Retro Controller"
      description="A 16-bit-style game pad in matt clay, modelled in three.js part by part, and a landing page that uses it as its navigation. Press the cross pad, the pills and the four buttons with the pointer or the keyboard, see it tilted or taken apart, and change its colours, which are all CSS tokens."
      bleed
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Show"
            options={SHOWN}
            value={shown}
            onChange={setShown}
            format={(option) => (option === 'landing' ? 'Landing page' : 'Pad only')}
          />
          <DemoControlGroup
            title="Body"
            options={RETRO_CONTROLLER_BODIES}
            value={body}
            onChange={(next) => settings.set('body', next)}
            format={titled}
          />
          <DemoControlGroup
            title="Buttons"
            options={RETRO_CONTROLLER_BUTTON_SETS}
            value={buttons}
            onChange={(next) => settings.set('buttons', next)}
            format={titled}
          />
          <DemoControlGroup
            title="View"
            options={RETRO_CONTROLLER_VIEWS}
            value={view}
            onChange={(next) => settings.set('view', next)}
            format={(option) => VIEW_NAMES[option]}
          />
          <DemoControlGroup
            title="Hold down from outside"
            options={HOLDS}
            value={hold}
            onChange={(next) => settings.set('hold', next)}
            format={titled}
          />
          <DemoSwitch
            label="Animated"
            checked={animated}
            onCheckedChange={(next) => settings.set('animated', next)}
          />
          <DemoSwitch
            label="Named cursors"
            checked={cursors}
            onCheckedChange={(next) => settings.set('cursors', next)}
          />
          <DemoTextField
            label="Brand"
            value={brand}
            onValueChange={(next) => settings.set('brand', next)}
            maxLength={18}
          />
          <DemoTextField
            label="Wordmark"
            value={wordmark}
            onValueChange={(next) => settings.set('wordmark', next)}
            maxLength={14}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/retro-controller/'], usage, props: PROPS }}
    >
      <div className="flex w-full flex-col">
        {shown === 'landing' ? (
          <RetroLanding
            brand={brand}
            wordmark={wordmark}
            body={body}
            buttons={buttons}
            view={view}
            animated={animated}
            cursors={cursors ? undefined : []}
            pressed={held}
            onNavigate={(target) => {
              setChosen(`Chosen: ${target.label} (${target.href})`)
              return false
            }}
            className="rounded-none"
          />
        ) : (
          <RetroController
            body={body}
            buttons={buttons}
            view={view}
            animated={animated}
            wordmark={wordmark}
            pressed={held}
            onPress={(button) => setChosen(`Pressed: ${button}`)}
            className="bg-(--retro-page)"
          />
        )}
        <p
          aria-live="polite"
          className="border-t px-4 py-3 text-center text-sm text-muted-foreground"
        >
          {chosen}
        </p>
      </div>
    </DemoPage>
  )
}
