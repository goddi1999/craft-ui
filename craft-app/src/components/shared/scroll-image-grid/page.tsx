import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'

import { ScrollImageGrid } from './ScrollImageGrid'
import {
  SCROLL_IMAGE_GRID_NURSING_DRAWINGS,
  SCROLL_IMAGE_GRID_NURSING_IMAGES,
} from './scroll-image-grid.nursing'
import type {
  ScrollImageGridImage,
  ScrollImageGridProps,
  ScrollImageGridStagger,
  ScrollImageGridTheme,
} from './scroll-image-grid.types'

const THEMES: ScrollImageGridTheme[] = ['system', 'light', 'dark']
const STAGGERS: ScrollImageGridStagger[] = ['range', 'timing']

const PICTURES = ['chosen', 'drawings'] as const
type Pictures = (typeof PICTURES)[number]

const DEFAULTS = {
  pictures: 'chosen' as Pictures,
  theme: 'system' as ScrollImageGridTheme,
  stagger: 'range' as ScrollImageGridStagger,
  enhanced: true,
  stick: true,
  center: true,
  layers: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'images',
    type: 'ScrollImageGridImage[]',
    default: 'SCROLL_IMAGE_GRID_DEFAULT_IMAGES',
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

type ScrollImageGridDemoProps = {
  eyebrow: string
  heading: string
  /** What the demo puts into the component; left out, it shows the original. */
  content?: Pick<ScrollImageGridProps, 'title' | 'ending'>
  /** Two sets of photos to choose from, each with its name in code. */
  imageSets?: Record<Pictures, { images: ScrollImageGridImage[]; name: string }>
  /** The same content as code. */
  contentUsage?: Record<string, string | { expression: string }>
}

function ScrollImageGridDemo({ eyebrow, heading, content, contentUsage, imageSets }: ScrollImageGridDemoProps) {
  const settings = useDemoSettings(DEFAULTS)
  const { theme, stagger, enhanced, stick, center, layers, pictures } = settings.values
  const imageSet = imageSets?.[pictures]

  const usage = toUsageSnippet({
    component: 'ScrollImageGrid',
    from: '@/components/shared/scroll-image-grid',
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
          {imageSets ? (
            <DemoControlGroup
              title="Pictures"
              options={PICTURES}
              value={pictures}
              onChange={(value) => settings.set('pictures', value)}
            />
          ) : null}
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
        paths: ['src/components/shared/scroll-image-grid/'],
        usage,
        props: PROPS,
      }}
    >
      <ScrollImageGrid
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
export function ScrollImageGridPage() {
  return (
    <ScrollImageGridDemo
      eyebrow="shared / scroll-image-grid"
      heading="Scroll Image Grid"
    />
  )
}

const NURSING_IMAGE_SETS = {
  chosen: { images: SCROLL_IMAGE_GRID_NURSING_IMAGES, name: 'SCROLL_IMAGE_GRID_NURSING_IMAGES' },
  drawings: { images: SCROLL_IMAGE_GRID_NURSING_DRAWINGS, name: 'SCROLL_IMAGE_GRID_NURSING_DRAWINGS' },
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
export function ScrollImageGridNursingPage() {
  return (
    <ScrollImageGridDemo
      eyebrow="shared / scroll-image-grid"
      heading="Scroll Image Grid, Nursing"
      content={NURSING_CONTENT}
      imageSets={NURSING_IMAGE_SETS}
      contentUsage={{
        title: { expression: '<>skin<br />deep.</>' },
        ending: NURSING_CONTENT.ending,
      }}
    />
  )
}
