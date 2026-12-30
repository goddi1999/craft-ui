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
  EDIT_ENDINGS,
  EDIT_PALETTES,
  EditTimeline,
  type EditClip,
  type EditEnding,
  type EditPalette,
  type EditSound,
} from '@/components/ui/edit-timeline'

const PALETTES = Object.keys(EDIT_PALETTES) as EditPalette[]
const ENDING_NAMES: Record<EditEnding, string> = {
  flat: 'Flat',
  tilt: 'Lean back',
  space: 'Fly out',
}

const CLIPS: readonly EditClip[] = [
  { id: 'bay', label: 'Bay', src: '/lightbox/1-640w.webp', start: 0 },
  {
    id: 'shoe-side',
    label: 'Shoe side',
    src: '/product-spotlight/volar-nimbus-4s-side.png',
    start: 0.42,
  },
  { id: 'city', label: 'City', src: '/lightbox/6-640w.webp', start: 0.66 },
  { id: 'team', label: 'Team', src: '/masonry-gallery/05-wide.jpg', start: 0.7 },
  { id: 'canal', label: 'Canal', src: '/lightbox/2-640w.webp', start: 0.92 },
  { id: 'sunset', label: 'Sunset', src: '/grid-reveal/sunset-clouds.webp', start: 1.1 },
  { id: 'old-gate', label: 'Old gate', src: '/lightbox/4-640w.webp', start: 1.34 },
  { id: 'bridge', label: 'Bridge', src: '/lightbox/7-640w.webp', start: 1.4 },
  { id: 'friends', label: 'Friends', src: '/instagram-post/post.jpg', start: 1.6 },
  { id: 'river', label: 'River', src: '/lightbox/3-640w.webp', start: 1.76 },
  {
    id: 'shoe-toe',
    label: 'Shoe toe',
    src: '/product-spotlight/volar-nimbus-4s-top.png',
    start: 1.88,
  },
  { id: 'room', label: 'Room', src: '/masonry-gallery/12-wide.jpg', start: 2.0 },
  { id: 'valley', label: 'Valley', src: '/lightbox/5-640w.webp', start: 2.12 },
  {
    id: 'shoe-sole',
    label: 'Shoe sole',
    src: '/product-spotlight/volar-nimbus-4s-under.png',
    start: 2.24,
  },
  { id: 'video-call', label: 'Video call', src: '/masonry-gallery/11-wide.jpg', start: 2.36 },
  { id: 'shoe', label: 'Shoe', src: '/product-spotlight/volar-nimbus-4s.png', start: 2.48 },
  { id: 'classroom', label: 'Classroom', src: '/masonry-gallery/10-wide.jpg', start: 2.6 },
]
const SOUNDS: readonly EditSound[] = [
  { id: 'music', label: 'Music.wav' },
  { id: 'ambience', label: 'Ambience.wav' },
  { id: 'movement', label: 'Movement.wav' },
  { id: 'impacts', label: 'Impacts.wav' },
  { id: 'voice', label: 'Voice.wav' },
]

const DEFAULTS = {
  palette: 'studio' as EditPalette,
  ending: 'space' as EditEnding,
  speed: 1,
  loop: true,
}

const PROPS: DemoPropDoc[] = [
  {
    name: 'clips',
    type: 'readonly EditClip[]',
    description:
      'The clips, lowest first: `{ id, label, src?, start, color? }`. `start` is when the playhead reaches it, in seconds. The last one is where the camera lands.',
  },
  {
    name: 'sounds',
    type: 'readonly EditSound[]',
    default: '[]',
    description: 'The sound tracks below: `{ id, label, color? }`.',
  },
  {
    name: 'palette',
    type: PALETTES.map((name) => `'${name}'`).join(' | '),
    default: "'studio'",
    description: 'The run of colours that clips and sounds take in turn. A change blends over.',
  },
  {
    name: 'ending',
    type: EDIT_ENDINGS.map((name) => `'${name}'`).join(' | '),
    default: "'space'",
    description:
      'Flat stays a timeline. Tilt leans the board back. Space also shrinks every clip to its picture and flies the camera through them.',
  },
  {
    name: 'speed',
    type: 'number',
    default: '1',
    description: '1 is the speed of the original.',
  },
  {
    name: 'loop',
    type: 'boolean',
    default: 'false',
    description: 'Starts over after a short hold.',
  },
  {
    name: 'autoPlay',
    type: 'boolean',
    default: 'true',
    description: 'Plays while it is on screen. With reduced motion it waits for the play button.',
  },
]

export function EditTimelinePage() {
  const settings = useDemoSettings(DEFAULTS)
  const { palette, ending, speed, loop } = settings.values

  return (
    <DemoPage
      eyebrow="ui / edit-timeline"
      title="Edit Timeline"
      description="A video editor's timeline that plays itself. The playhead lights one coloured clip after another, the board leans back, and the camera flies through the pictures to the last one."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Colours"
            options={PALETTES}
            value={palette}
            onChange={(next) => settings.set('palette', next)}
            format={(name) => name[0].toUpperCase() + name.slice(1)}
          />
          <DemoControlGroup
            title="Ending"
            options={EDIT_ENDINGS}
            value={ending}
            onChange={(next) => settings.set('ending', next)}
            format={(name) => ENDING_NAMES[name]}
          />
          <DemoSlider
            label="Speed"
            value={speed}
            onValueChange={(next) => settings.set('speed', next)}
            min={0.25}
            max={1.5}
            step={0.25}
            unit="×"
          />
          <DemoSwitch
            label="Loop"
            checked={loop}
            onCheckedChange={(next) => settings.set('loop', next)}
          />
        </DemoSettings>
      }
      docs={{
        paths: [
          'src/components/ui/edit-timeline/',
          'src/hooks/use-playhead.ts',
          'src/lib/colors.ts',
        ],
        usage: toUsageSnippet({
          component: 'EditTimeline',
          from: '@/components/ui/edit-timeline',
          props: {
            clips: { expression: 'CLIPS' },
            sounds: { expression: 'SOUNDS' },
            palette,
            ending,
            speed,
            loop,
          },
          defaults: {
            palette: 'studio',
            ending: 'space',
            speed: 1,
            loop: false,
          },
        }),
        props: PROPS,
      }}
    >
      <EditTimeline
        label="Edit timeline of a trip"
        clips={CLIPS}
        sounds={SOUNDS}
        palette={palette}
        ending={ending}
        speed={speed}
        loop={loop}
        className="max-w-3xl"
      />
    </DemoPage>
  )
}
