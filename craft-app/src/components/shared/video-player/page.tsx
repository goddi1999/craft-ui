import { DemoSettings, DemoSwitch, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
/* `/index` because an older, unrelated `ui/video-player.tsx` sits next to the folder; copied
   into another app the import is just `@/components/ui/video-player` */
import {
  VideoPlayer,
  type VideoCaption,
  type VideoChapter,
} from '@/components/ui/video-player/index'

/* Sintel trailer, © Blender Foundation, durian.blender.org, CC BY 3.0 */
const SRC = 'https://download.blender.org/durian/trailer/sintel_trailer-480p.mp4'
const POSTER = '/video-player/sintel-poster.jpg'

const CAPTIONS: VideoCaption[] = [
  { src: '/video-player/sintel.en.vtt', srcLang: 'en', label: 'English', default: true },
]

const CHAPTERS: VideoChapter[] = [
  { start: 0, title: 'Snowfall' },
  { start: 10, title: 'The gatekeeper' },
  { start: 16, title: 'The search' },
  { start: 31, title: 'The desert' },
  { start: 39, title: 'Sintel' },
]

const DEFAULTS = { titled: true, chaptered: true, captioned: true, youtube: false }

const PROPS: DemoPropDoc[] = [
  { name: 'src', type: 'string', description: 'The video, as on a native <video>.' },
  {
    name: 'title',
    type: 'string',
    description: 'Shown top left, and the player’s accessible name.',
  },
  {
    name: 'captions',
    type: 'VideoCaption[]',
    default: '[]',
    description:
      'WebVTT tracks as { src, srcLang, label, default }. The first is drawn over the picture; with none there is no captions button.',
  },
  {
    name: 'chapters',
    type: 'VideoChapter[]',
    default: '[]',
    description:
      'Chapters as { start, title }. The seek bar splits into one segment each, and Shift+arrows jump between them.',
  },
  {
    name: 'youtubeUrl',
    type: 'string',
    description: 'Adds a “Watch on YouTube” chip top right.',
  },
  {
    name: '...props',
    type: "ComponentProps<'video'>",
    description:
      'Any other video attribute (poster, muted, loop, autoPlay…). `controls` is left out: the player draws its own.',
  },
]

export function VideoPlayerPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { titled, chaptered, captioned, youtube } = settings.values

  const usage = toUsageSnippet({
    component: 'VideoPlayer',
    from: '@/components/ui/video-player',
    props: {
      src: SRC,
      poster: POSTER,
      ...(titled ? { title: 'Sintel' } : {}),
      ...(captioned ? { captions: { expression: 'captions' } } : {}),
      ...(chaptered ? { chapters: { expression: 'chapters' } } : {}),
      ...(youtube ? { youtubeUrl: 'https://www.youtube.com/watch?v=eRsGyueVLvQ' } : {}),
    },
  })

  return (
    <DemoPage
      eyebrow="ui / video-player"
      title="Video Player"
      description={
        <>
          Custom controls over a native video: a chaptered seek bar with a tooltip that follows the
          pointer, speed, captions, miniplayer and fullscreen. The side buttons tuck away until the
          pointer nears the bottom row, and the bar hides after a moment of stillness. Try Space,
          the arrows, Shift+arrows, C, + and −, M and F. Sintel trailer © Blender Foundation, CC BY
          3.0.
        </>
      }
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwitch
            label="Title"
            checked={titled}
            onCheckedChange={(next) => settings.set('titled', next)}
          />
          <DemoSwitch
            label="Chapters"
            checked={chaptered}
            onCheckedChange={(next) => settings.set('chaptered', next)}
          />
          <DemoSwitch
            label="Captions"
            checked={captioned}
            onCheckedChange={(next) => settings.set('captioned', next)}
          />
          <DemoSwitch
            label="YouTube link"
            checked={youtube}
            onCheckedChange={(next) => settings.set('youtube', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/video-player/'], usage, props: PROPS }}
    >
      <div className="w-full max-w-3xl">
        <VideoPlayer
          /* captions are read once, when the track mounts */
          key={captioned ? 'cc' : 'plain'}
          src={SRC}
          poster={POSTER}
          title={titled ? 'Sintel' : undefined}
          captions={captioned ? CAPTIONS : []}
          chapters={chaptered ? CHAPTERS : []}
          youtubeUrl={youtube ? 'https://www.youtube.com/watch?v=eRsGyueVLvQ' : undefined}
        />
      </div>
    </DemoPage>
  )
}
