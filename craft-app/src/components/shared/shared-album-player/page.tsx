import { useState, type ReactNode } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { GrowEffectTitle } from '@/components/shared/pin-card/grow-effect-title'
import { BlurStackTitle } from '@/components/ui/blur-stack-title'
import { InstagramPost } from '@/components/ui/instagram-post'
import { PinCard } from '@/components/ui/pin-card'
import { SharedAlbumPlayer, type SharedAlbumThumbnail } from '@/components/ui/shared-album-player'
import { SplitMatchCut, type SplitMatchCutClip } from '@/components/ui/split-match-cut'
import { TypingBubble } from '@/components/ui/typing-bubble'

const THUMBNAILS: SharedAlbumThumbnail[] = [
  ...[1, 2, 3, 4, 5, 6].map((n) => ({ src: `/photos-viewer/${n}.jpg`, alt: `Album clip ${n}` })),
  { src: '/instagram-post/post.jpg', alt: 'Album clip 7' },
  ...[1, 2, 3, 4, 5, 6, 7].map((n) => ({ src: `/lightbox/${n}-640w.webp`, alt: `Album clip ${n + 7}` })),
]

const POST_CLIPS: SplitMatchCutClip[] = [
  { src: '/lightbox/3-640w.webp', alt: 'Limestone peaks over a still lake' },
  { src: '/lightbox/1-640w.webp', alt: 'A boat in a turquoise bay between cliffs' },
  { src: '/lightbox/2-640w.webp', alt: 'A tunnel of trees over green water' },
]
const MESSAGE_CLIPS: SplitMatchCutClip[] = [
  { src: '/lightbox/6-640w.webp', alt: 'A city skyline over a river at dusk' },
  { src: '/lightbox/7-640w.webp', alt: 'A lit bridge over a river under a purple sky' },
  { src: '/lightbox/4-640w.webp', alt: 'A red-roofed temple on a lawn' },
]

const HOSTS = ['Pin', 'Post', 'Message'] as const
type Host = (typeof HOSTS)[number]
// where the scrubber sits in each frame of the reference
const PROGRESS: Record<Host, number> = { Pin: 0.38, Post: 0.69, Message: 0.93 }

const DEFAULTS = { host: 'Pin' as Host, title: '25. June', time: '08:34', playing: false }

const PROPS: DemoPropDoc[] = [
  { name: 'media', type: 'ReactNode', description: 'Anything to show in the middle, e.g. a PinCard. Takes precedence over src.' },
  { name: 'src / alt', type: 'string', description: 'An image or video for the middle. A src ending in .mp4 plays as a real video, driven by the controls.' },
  { name: 'title / time', type: 'string', default: "'25. June' / '08:34'", description: 'The date and the grey time under it.' },
  { name: 'thumbnails', type: 'SharedAlbumThumbnail[]', description: '{ src, alt } per clip in the filmstrip.' },
  { name: 'defaultIndex / onSelect', type: 'number / (index) => void', default: '0', description: 'Current thumbnail, and the callback when one is picked.' },
  { name: 'duration', type: 'number', default: '15', description: 'Seconds an image or card takes to “play” through. Ignored for a video.' },
  { name: 'defaultProgress', type: 'number', default: '0', description: 'Where the scrubber starts, 0 to 1.' },
  { name: 'defaultPlaying / loop / defaultMuted / defaultLiked', type: 'boolean', default: 'false / true / true / false', description: 'Starting states.' },
  { name: 'onPlayingChange / onLikeChange', type: '(value: boolean) => void', description: 'Called on each toggle.' },
  { name: 'onBack / onDelete / onMore / onShare / onComment', type: '() => void', description: 'Called from the bar buttons.' },
]

function HostedMedia({ host, run }: { host: Host; run: number }): ReactNode {
  if (host === 'Pin') {
    return (
      <PinCard
        media={<img src="/lightbox/2-640w.webp" alt="A tunnel of trees over green water" className="object-cover" />}
        username="mara.frames"
        avatarSrc="/instagram-post/post.jpg"
        title="Grow Effect"
        overlay={<GrowEffectTitle run={run} />}
        className="mt-[8cqw] w-[55.6cqw]"
      />
    )
  }
  if (host === 'Post') {
    return (
      <div className="relative mt-[24cqw] w-[77.5cqw] [container-type:inline-size]">
        <div className="absolute top-[-21cqw] left-[44cqw] z-10 text-[11.5cqw]">
          <BlurStackTitle key={`screen-${run}`} lines={['Screen']} delay={0.15} className="font-bold normal-case" />
        </div>
        <div className="absolute top-[-9.6cqw] left-[42.5cqw] z-10 text-[8.6cqw]">
          <BlurStackTitle key={`effect-${run}`} lines={['EFFECT']} delay={0.51} className="font-bold" />
        </div>
        <InstagramPost
          username="frame.study"
          avatarSrc="/instagram-post/post.jpg"
          mediaSrc="/lightbox/3-640w.webp"
          mediaAlt="A match-cut split screen of two landscapes"
          ratio={716 / 415}
          overlay={<SplitMatchCut clips={POST_CLIPS} className="h-full" />}
          likes={34500}
          comments={115}
          shares={159}
          defaultLiked
          caption="matchcut split screen effect"
          className="max-w-none bg-transparent"
        />
      </div>
    )
  }
  return (
    <TypingBubble
      key={`bubble-${run}`}
      text="this effect definitely takes a lot of planning"
      media={<SplitMatchCut clips={MESSAGE_CLIPS} ratio={470 / 196} />}
      className="mb-[4cqw] w-[78cqw] max-w-none"
    />
  )
}

export function SharedAlbumPlayerPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { host, title, time, playing } = settings.values
  const [run, setRun] = useState(0)

  const usage = toUsageSnippet({
    component: 'SharedAlbumPlayer',
    from: '@/components/ui/shared-album-player',
    props: {
      media: { expression: '<PinCard … />' },
      title,
      time,
      thumbnails: { expression: 'thumbnails' },
      defaultIndex: 3,
      defaultProgress: PROGRESS[host],
      defaultPlaying: playing,
    },
    defaults: { title: '25. June', time: '08:34', defaultPlaying: false },
  })

  return (
    <DemoPage
      eyebrow="ui / shared-album-player"
      title="Shared Album Player"
      description="The iOS shared-album video viewer the editing video is shown in: glass back, the date, a blue trash and a more button; the clip in the middle; play, mute and a draggable scrubber; a filmstrip; and the share · Add a Comment… · thumbs-up row. Here it hosts a Pin Card with a Blur Stack Title, an Instagram Post, or a Typing Bubble, each with a match cut."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup title="Hosting" options={HOSTS} value={host} onChange={(next) => settings.set('host', next)} />
          <DemoTextField label="Date" value={title} onValueChange={(next) => settings.set('title', next)} maxLength={16} />
          <DemoTextField label="Time" value={time} onValueChange={(next) => settings.set('time', next)} maxLength={8} />
          <DemoSwitch label="Start playing" checked={playing} onCheckedChange={(next) => settings.set('playing', next)} />
          <DemoAction onClick={() => setRun((current) => current + 1)}>Replay</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/shared-album-player/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex w-full justify-center">
        <SharedAlbumPlayer
          key={`${host}-${playing}-${run}`}
          media={<HostedMedia host={host} run={run} />}
          title={title}
          time={time}
          thumbnails={THUMBNAILS}
          defaultIndex={3}
          defaultProgress={PROGRESS[host]}
          defaultPlaying={playing}
          className="w-[24rem] max-w-full shadow-[0_0_0_1px_rgb(0_0_0/.06),0_24px_60px_-20px_rgb(0_0_0/.25)]"
        />
      </div>
    </DemoPage>
  )
}
