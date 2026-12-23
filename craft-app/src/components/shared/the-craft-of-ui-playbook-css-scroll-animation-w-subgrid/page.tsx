import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'

import { PlaybookScrollAnimationSubgrid } from './PlaybookScrollAnimationSubgrid'
import { PLAYBOOK_NURSING_DRAWINGS } from './playbook-scroll-animation-subgrid.nursing'
import type {
  PlaybookScrollAnimationSubgridImage,
  PlaybookScrollAnimationSubgridProps,
  PlaybookScrollAnimationSubgridStagger,
  PlaybookScrollAnimationSubgridTheme,
} from './playbook-scroll-animation-subgrid.types'

const THEMES: PlaybookScrollAnimationSubgridTheme[] = ['system', 'light', 'dark']
const STAGGERS: PlaybookScrollAnimationSubgridStagger[] = ['range', 'timing']

const DEFAULTS = {
  theme: 'system' as PlaybookScrollAnimationSubgridTheme,
  stagger: 'range' as PlaybookScrollAnimationSubgridStagger,
  enhanced: true,
  stick: true,
  center: true,
  layers: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'images',
    type: 'PlaybookScrollAnimationSubgridImage[]',
    default: 'PLAYBOOK_DEFAULT_IMAGES',
    description:
      '15 photos: 6 outer, 6 middle, 2 inner, then the centre one. Short lists repeat. fit: contain keeps a diagram whole.',
  },
  {
    name: 'title',
    type: 'ReactNode',
    default: "let's scroll.",
    description: 'The large words before the photos.',
  },
  {
    name: 'ending',
    type: 'ReactNode',
    default: "'fin.'",
    description: 'The word after the photos.',
  },
  {
    name: 'theme',
    type: "'system' | 'light' | 'dark'",
    default: "'system'",
    description: 'Colour scheme; system follows the page’s .dark class.',
  },
  {
    name: 'enhanced',
    type: 'boolean',
    default: 'true',
    description: 'Run the scroll-linked animation; off shows the static end state.',
  },
  {
    name: 'stick',
    type: 'boolean',
    default: 'true',
    description: 'Pin the photo grid while its section scrolls past.',
  },
  {
    name: 'center',
    type: 'boolean',
    default: 'true',
    description: 'Scale the centre photo down from full-viewport size.',
  },
  {
    name: 'layers',
    type: 'boolean',
    default: 'true',
    description: 'Fade and scale the surrounding photo layers in.',
  },
  {
    name: 'stagger',
    type: "'range' | 'timing'",
    default: "'range'",
    description: 'Stagger the layers by animation range or by easing curve.',
  },
  {
    name: 'className',
    type: 'string',
    description: 'Extra classes for the root.',
  },
]

type PlaybookDemoProps = {
  eyebrow: string
  heading: string
  /** What the demo puts into the component; left out, it shows the original. */
  content?: Pick<PlaybookScrollAnimationSubgridProps, 'title' | 'ending'>
  /** The photos, with their name in code; left out, it shows the original ones. */
  imageSet?: { images: PlaybookScrollAnimationSubgridImage[]; name: string }
  /** The same content as code. */
  contentUsage?: Record<string, string | { expression: string }>
}

function PlaybookDemo({ eyebrow, heading, content, contentUsage, imageSet }: PlaybookDemoProps) {
  const settings = useDemoSettings(DEFAULTS)
  const { theme, stagger, enhanced, stick, center, layers } = settings.values

  const usage = toUsageSnippet({
    component: 'PlaybookScrollAnimationSubgrid',
    from: '@/components/shared/the-craft-of-ui-playbook-css-scroll-animation-w-subgrid',
    props: {
      ...(imageSet && { images: { expression: imageSet.name } }),
      ...contentUsage,
      theme,
      stagger,
      enhanced,
      stick,
      center,
      layers,
    },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow={eyebrow}
      title={heading}
      description={
        <>
          Scroll the page: a full-viewport photo scales down into a subgrid cell while three layers
          of photos fade and scale in around it, all on a CSS view timeline with a GSAP fallback.
          Ported from{' '}
          <a href="https://codepen.io/jh3y/pen/VYZwOwd" target="_blank" rel="noreferrer">
            Jhey&apos;s CodePen
          </a>
          .
        </>
      }
      layout="fullscreen"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Theme"
            options={THEMES}
            value={theme}
            onChange={(value) => settings.set('theme', value)}
          />
          <DemoControlGroup
            title="Stagger"
            options={STAGGERS}
            value={stagger}
            onChange={(value) => settings.set('stagger', value)}
          />
          <DemoSwitch
            label="Scroll animation"
            checked={enhanced}
            onCheckedChange={(value) => settings.set('enhanced', value)}
          />
          <DemoSwitch
            label="Sticky grid"
            checked={stick}
            onCheckedChange={(value) => settings.set('stick', value)}
          />
          <DemoSwitch
            label="Scale centre photo"
            checked={center}
            onCheckedChange={(value) => settings.set('center', value)}
          />
          <DemoSwitch
            label="Animate layers"
            checked={layers}
            onCheckedChange={(value) => settings.set('layers', value)}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/shared/the-craft-of-ui-playbook-css-scroll-animation-w-subgrid/'],
        usage,
        props: PROPS,
      }}
    >
      <PlaybookScrollAnimationSubgrid
        theme={theme}
        stagger={stagger}
        enhanced={enhanced}
        stick={stick}
        center={center}
        layers={layers}
        images={imageSet?.images}
        {...content}
      />
    </DemoPage>
  )
}

/** The original, with its own photos. */
export function TheCraftOfUiPlaybookCssScrollAnimationWSubgridPage() {
  return (
    <PlaybookDemo
      eyebrow="shared / the-craft-of-ui-playbook-css-scroll-animation-w-subgrid"
      heading="Playbook Scroll Animation"
    />
  )
}

const NURSING_IMAGE_SET = {
  images: PLAYBOOK_NURSING_DRAWINGS,
  name: 'PLAYBOOK_NURSING_DRAWINGS',
}

const NURSING_CONTENT = {
  title: (
    <>
      skin
      <br />
      deep.
    </>
  ),
  ending: 'take care.',
}

/** The same scroll as the opening of a nursing lesson. */
export function PlaybookScrollAnimationNursingPage() {
  return (
    <PlaybookDemo
      eyebrow="shared / the-craft-of-ui-playbook-css-scroll-animation-w-subgrid"
      heading="Playbook Scroll, Nursing"
      content={NURSING_CONTENT}
      imageSet={NURSING_IMAGE_SET}
      contentUsage={{
        title: { expression: '<>skin<br />deep.</>' },
        ending: NURSING_CONTENT.ending,
      }}
    />
  )
}
