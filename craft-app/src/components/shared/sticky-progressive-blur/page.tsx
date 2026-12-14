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
  StickyProgressiveBlur,
  type StickyProgressiveBlurAlign,
  type StickyProgressiveBlurPosition,
} from '@/components/ui/sticky-progressive-blur'

const POSITIONS: readonly StickyProgressiveBlurPosition[] = ['bottom', 'top', 'both']
const ALIGNS: readonly StickyProgressiveBlurAlign[] = ['start', 'end']

const DEFAULTS = {
  position: 'bottom' as StickyProgressiveBlurPosition,
  align: 'start' as StickyProgressiveBlurAlign,
  fade: false,
  gap: 96,
  radius: 6,
  layers: 5,
  mask: 45,
  blur: 40,
  saturate: 0.1,
  padding: 50,
  debug: false,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'position',
    type: "'bottom' | 'top' | 'both'",
    default: "'bottom'",
    description: 'Which edge of the viewport blurs. Sets `data-position` on the root.',
  },
  {
    name: 'align',
    type: "'start' | 'end'",
    default: "'start'",
    description: 'Sticky copy on the left or the right of the images. Sets `data-align`.',
  },
  {
    name: 'fade',
    type: 'boolean',
    default: 'false',
    description: 'Also fade the band into the page background. Sets `data-fade`.',
  },
  {
    name: 'imageSize / gap / radius',
    type: 'number',
    default: 'fluid / 96 / 6',
    description: 'Image size, space between images and corner radius, in px.',
  },
  {
    name: 'layers',
    type: 'number',
    default: '5',
    description: 'Number of stacked backdrop-filter layers per edge.',
  },
  {
    name: 'blur',
    type: 'number',
    default: '40',
    description: 'Strongest blur in px, at the very edge.',
  },
  {
    name: 'mask',
    type: 'number',
    default: '45',
    description: 'Height of the blurred band, as % of the viewport.',
  },
  {
    name: 'saturate',
    type: 'number',
    default: '0.1',
    description: 'Image saturation, 0–1.',
  },
  {
    name: 'padding',
    type: 'number',
    default: '50',
    description: 'Where the first image starts, as % of the viewport.',
  },
  {
    name: 'debug',
    type: 'boolean',
    default: 'false',
    description: 'Outline each blur layer and label the overlay.',
  },
  {
    name: 'images',
    type: 'readonly string[]',
    default: 'STICKY_PROGRESSIVE_BLUR_IMAGES',
    description: 'Images that scroll through the blur.',
  },
  {
    name: 'tag / heading / description',
    type: 'string',
    description: 'Copy for the sticky intro beside the images.',
  },
  {
    name: 'ctaLabel / ctaHref',
    type: 'string',
    description: 'Call-to-action label and link. An empty label hides the button.',
  },
  {
    name: '...props',
    type: "ComponentProps<'div'>",
    description:
      'Any div attribute (id, aria-*, data-*). Each part has a data-slot: header, intro, tag, heading, description, cta, images, image, overlay (with data-edge).',
  },
]

export function StickyProgressiveBlurPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { position, align, fade, gap, radius, layers, mask, blur, saturate, padding, debug } =
    settings.values

  const usage = toUsageSnippet({
    component: 'StickyProgressiveBlur',
    from: '@/components/ui/sticky-progressive-blur',
    props: { position, align, fade, gap, radius, layers, blur, mask, saturate, padding, debug },
    defaults: DEFAULTS,
  })

  return (
    <DemoPage
      eyebrow="ui / sticky-progressive-blur"
      title="Sticky Progressive Blur"
      description="Scroll the page: stacked backdrop-filter layers, each with a sine-eased blur and mask, pin to the bottom, the top or both edges of the viewport so images melt into a progressive blur as they scroll."
      // The blur layers are `position: sticky` against the page scroll, so the
      // demo can't live inside the clipped preview card.
      layout="fullscreen"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Position"
            options={POSITIONS}
            value={position}
            onChange={(next) => settings.set('position', next)}
          />
          <DemoControlGroup
            title="Copy side"
            options={ALIGNS}
            value={align}
            onChange={(next) => settings.set('align', next)}
          />
          <DemoSlider
            label="Layers"
            value={layers}
            onValueChange={(next) => settings.set('layers', next)}
            min={2}
            max={10}
          />
          <DemoSlider
            label="Blur"
            value={blur}
            onValueChange={(next) => settings.set('blur', next)}
            min={2}
            max={100}
            unit="px"
          />
          <DemoSlider
            label="Mask"
            value={mask}
            onValueChange={(next) => settings.set('mask', next)}
            min={5}
            max={100}
            unit="%"
          />
          <DemoSlider
            label="Padding"
            value={padding}
            onValueChange={(next) => settings.set('padding', next)}
            min={0}
            max={100}
            unit="%"
          />
          <DemoSlider
            label="Saturate"
            value={saturate}
            onValueChange={(next) => settings.set('saturate', next)}
            min={0}
            max={1}
            step={0.01}
          />
          <DemoSlider
            label="Gap"
            value={gap}
            onValueChange={(next) => settings.set('gap', next)}
            min={16}
            max={200}
            step={8}
            unit="px"
          />
          <DemoSlider
            label="Radius"
            value={radius}
            onValueChange={(next) => settings.set('radius', next)}
            min={0}
            max={40}
            unit="px"
          />
          <DemoSwitch
            label="Fade"
            checked={fade}
            onCheckedChange={(next) => settings.set('fade', next)}
          />
          <DemoSwitch
            label="Debug"
            checked={debug}
            onCheckedChange={(next) => settings.set('debug', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: ['src/components/ui/sticky-progressive-blur/'],
        usage,
        props: PROPS,
      }}
    >
      <StickyProgressiveBlur
        position={position}
        align={align}
        fade={fade}
        gap={gap}
        radius={radius}
        layers={layers}
        mask={mask}
        blur={blur}
        saturate={saturate}
        padding={padding}
        debug={debug}
      />
    </DemoPage>
  )
}
