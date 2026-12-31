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
  HighlightsCaption,
  HighlightsCard,
  HighlightsCarousel,
  HighlightsControls,
  HighlightsGallery,
  HighlightsHeader,
  HighlightsImage,
  HighlightsLink,
  HighlightsTitle,
  HighlightsTrack,
  HighlightsVideo,
} from '@/components/ui/highlights-carousel'

import {
  CRAFT_SET,
  REFERENCE_SET,
  type HighlightsSlide,
  type MediaFile,
} from './highlights-carousel.data'

const SOURCES = ['craft', 'reference'] as const
type Source = (typeof SOURCES)[number]

const SOURCE_LABELS: Record<Source, string> = {
  craft: 'Craft UI',
  reference: 'Reference (only on this computer)',
}

const MEDIA = ['videos', 'pictures'] as const

// the preview script must not photograph the reference: its picture would be published
const showsReference = REFERENCE_SET !== null && !navigator.webdriver

const DEFAULTS = {
  source: (showsReference ? 'reference' : 'craft') as Source,
  media: 'videos' as (typeof MEDIA)[number],
  duration: 6.15,
  autoPlay: true,
}
const COMPONENT_DEFAULTS = { duration: 6150, autoPlay: true }

const PROPS: DemoPropDoc[] = [
  {
    name: 'labels',
    type: 'string[]',
    description: 'HighlightsCarousel: one name per slide, in order. They label the dots.',
  },
  {
    name: 'duration',
    type: 'number',
    default: '6150',
    description:
      'HighlightsCarousel: how long a slide stays, in ms. A clip that is longer plays to its end first.',
  },
  {
    name: 'autoPlay',
    type: 'boolean',
    default: 'true',
    description:
      'HighlightsCarousel: starts when the gallery is on screen. Never under reduced motion.',
  },
  {
    name: 'onIndexChange',
    type: '(index: number) => void',
    description: 'HighlightsCarousel: called when a slide change begins.',
  },
  {
    name: 'placement',
    type: "'top' | 'top-right' | 'left'",
    default: "'top'",
    description:
      'HighlightsCaption: where the text stands on wide screens. On narrow ones it is always at the top.',
  },
  {
    name: 'fallback',
    type: 'ReactNode',
    description:
      'HighlightsVideo: shown when the clip cannot be loaded. For a static carousel, use HighlightsImage in every card.',
  },
  {
    name: 'playLabel / pauseLabel / replayLabel',
    type: 'string',
    default: "'Play highlights' …",
    description: 'HighlightsControls: what the button says to screen readers.',
  },
  {
    name: '--highlights-*',
    type: 'CSS colour',
    description:
      'Every colour is a variable on the root: background, card, card-border, link, control, dot and more.',
  },
]

const USAGE_CHILDREN = `<HighlightsHeader>
  <HighlightsTitle>The highlights.</HighlightsTitle>
  <HighlightsLink href="/film">Watch the film</HighlightsLink>
</HighlightsHeader>
<HighlightsGallery>
  <HighlightsTrack>
    <HighlightsCard>
      <HighlightsCaption placement="left">One line about it.</HighlightsCaption>
      <HighlightsVideo
        src="/clip.mp4"
        fallback={<HighlightsImage src="/clip.jpg" alt="" />}
      />
    </HighlightsCard>
    <HighlightsCard>
      <HighlightsCaption>Another line.</HighlightsCaption>
      <HighlightsImage src="/still.jpg" alt="" />
    </HighlightsCard>
  </HighlightsTrack>
  <HighlightsControls />
</HighlightsGallery>`

const NARROW = '(max-width: 734px)'

function SlidePicture({ file, className }: { file: MediaFile; className?: string }) {
  return (
    <picture>
      {file.narrowSrc ? <source srcSet={file.narrowSrc} media={NARROW} /> : null}
      <HighlightsImage src={file.src} alt="" className={className} />
    </picture>
  )
}

function SlideMedia({ slide, isStatic }: { slide: HighlightsSlide; isStatic: boolean }) {
  const { picture, clip, firstFrame, mediaClassName } = slide
  const still = <SlidePicture file={picture} className={mediaClassName} />
  if (isStatic || !clip) return still

  return (
    <>
      {firstFrame ? <SlidePicture file={firstFrame} className={mediaClassName} /> : null}
      <HighlightsVideo className={mediaClassName} fallback={still}>
        {clip.narrowSrc ? <source src={clip.narrowSrc} media={NARROW} type="video/mp4" /> : null}
        <source src={clip.src} type="video/mp4" />
      </HighlightsVideo>
    </>
  )
}

export function HighlightsCarouselPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { source, media, duration, autoPlay } = settings.values
  const set = source === 'reference' && REFERENCE_SET ? REFERENCE_SET : CRAFT_SET

  const usage = toUsageSnippet({
    component: 'HighlightsCarousel',
    from: '@/components/ui/highlights-carousel',
    props: {
      labels: { expression: 'labels' },
      duration: Math.round(duration * 1000),
      autoPlay,
    },
    defaults: COMPONENT_DEFAULTS,
    children: USAGE_CHILDREN,
  })

  return (
    <DemoPage
      eyebrow="ui / highlights-carousel"
      title="Highlights Carousel"
      description="The highlights section of a product page: large dark cards, each with one line and one short clip. The dots stretch with the scroll position, the long one is the clock, and the controls arrive as a drop that splits in two. Pick a dot, swipe, or let it play."
      layout="fullscreen"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          {REFERENCE_SET ? (
            <DemoControlGroup
              title="Content"
              options={SOURCES}
              value={source}
              onChange={(next) => settings.set('source', next)}
              format={(option) => SOURCE_LABELS[option]}
            />
          ) : null}
          <DemoControlGroup
            title="Media"
            options={MEDIA}
            value={media}
            onChange={(next) => settings.set('media', next)}
            format={(option) => (option === 'videos' ? 'Videos' : 'Pictures only')}
          />
          <DemoSlider
            label="Time per slide"
            value={duration}
            onValueChange={(next) => settings.set('duration', next)}
            min={2}
            max={10}
            step={0.05}
            unit="s"
          />
          <DemoSwitch
            label="Autoplay"
            checked={autoPlay}
            onCheckedChange={(next) => settings.set('autoPlay', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/highlights-carousel/'], usage, props: PROPS }}
    >
      {/* other content or autoplay starts over from the first slide */}
      <HighlightsCarousel
        key={`${source}-${media}-${autoPlay}`}
        aria-label={set.title}
        className="[--highlights-card:#000]"
        labels={set.slides.map((slide) => slide.label)}
        duration={Math.round(duration * 1000)}
        autoPlay={autoPlay}
      >
        <HighlightsHeader>
          <HighlightsTitle>{set.title}</HighlightsTitle>
          <HighlightsLink href="#film" onClick={(event) => event.preventDefault()}>
            {set.link}
          </HighlightsLink>
        </HighlightsHeader>
        <HighlightsGallery>
          <HighlightsTrack>
            {set.slides.map((slide) => (
              <HighlightsCard key={slide.label}>
                <HighlightsCaption
                  placement={slide.placement}
                  className="whitespace-pre-line @max-[734px]:whitespace-normal"
                >
                  {slide.caption}
                </HighlightsCaption>
                <SlideMedia slide={slide} isStatic={media === 'pictures'} />
              </HighlightsCard>
            ))}
          </HighlightsTrack>
          <HighlightsControls />
        </HighlightsGallery>
      </HighlightsCarousel>
    </DemoPage>
  )
}
