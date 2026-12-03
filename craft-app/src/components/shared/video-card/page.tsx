import {
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { SplitMatchCut, type SplitMatchCutClip } from '@/components/ui/split-match-cut'
import { VideoCard } from '@/components/ui/video-card'

const CLIPS: SplitMatchCutClip[] = [
  { src: '/lightbox/3-640w.webp', alt: 'Limestone peaks over a still lake' },
  { src: '/lightbox/1-640w.webp', alt: 'A boat in a turquoise bay between cliffs' },
  { src: '/lightbox/6-640w.webp', alt: 'A city skyline over a river at dusk' },
  { src: '/lightbox/7-640w.webp', alt: 'A lit bridge over a river under a purple sky' },
]

const DESCRIPTION =
  'One long movement, cut across five places. Every shot was framed so the horizon lands on the same line, then split down the middle and handed over.\n\nShot over three weeks on one lens.'

const DEFAULTS = {
  title: 'Keep Moving Forward | Northfield',
  subtitle: 'keep going, further than before',
  channel: 'NORTHFIELD STUDIO',
  likes: 3549,
  subscribers: 77000,
  subscribed: false,
  showSubtitle: true,
  autoPlay: true,
}

const PROPS: DemoPropDoc[] = [
  { name: 'media', type: 'ReactNode', description: 'What plays in the 16:9 frame; it is sized to fill. A SplitMatchCut here.' },
  { name: 'subtitle', type: 'string', description: 'Line drawn over the bottom of the video.' },
  { name: 'title', type: 'string', description: 'Bold line under the video.' },
  { name: 'views / age / hashtags', type: 'number / string / string[]', description: 'The grey line: 7.5M views · 4yr ago · #tags.' },
  { name: 'description', type: 'string', description: 'Opened by “…more”. Leave out to hide it.' },
  { name: 'channel / channelAvatarSrc / subscribers', type: 'string / string / number', description: 'The channel row. No avatar gives a lettered disc.' },
  { name: 'defaultSubscribed', type: 'boolean', default: 'false', description: 'Start subscribed.' },
  { name: 'likes / comments', type: 'number', description: 'Counts, shortened (3.5K). The like count rolls when it changes.' },
  { name: 'defaultLiked / defaultMuted', type: 'boolean', default: 'false', description: 'Starting states.' },
  { name: 'onSubscribeChange / onLikeChange / onMuteChange', type: '(value: boolean) => void', description: 'Called on each toggle.' },
  { name: 'onShare / onComments / onRemix', type: '() => void', description: 'Called from the action pills.' },
]

export function VideoCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { title, subtitle, channel, likes, subscribers, subscribed, showSubtitle, autoPlay } = settings.values

  const usage = toUsageSnippet({
    component: 'VideoCard',
    from: '@/components/ui/video-card',
    props: {
      media: { expression: '<SplitMatchCut clips={clips} />' },
      subtitle: showSubtitle ? subtitle : undefined,
      title,
      views: 7_480_000,
      age: '4yr ago',
      hashtags: { expression: "['KeepMovingForward']" },
      description: { expression: 'description' },
      channel,
      subscribers,
      defaultSubscribed: subscribed,
      likes,
      comments: 0,
    },
    defaults: { defaultSubscribed: false },
  })

  return (
    <DemoPage
      eyebrow="ui / video-card"
      title="Video Card"
      description="A video-platform watch card with a match-cut split screen playing in it: subtitle and a glass mute button on the video, title and views · age · hashtags with “…more”, the channel row with a Subscribe pill that morphs into Subscribed, and like / dislike, Share, comments and Remix pills. Liking fills the thumb and rolls the count."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoTextField label="Title" value={title} onValueChange={(next) => settings.set('title', next)} maxLength={60} />
          <DemoTextField label="Channel" value={channel} onValueChange={(next) => settings.set('channel', next)} maxLength={28} />
          <DemoTextField label="Subtitle" value={subtitle} onValueChange={(next) => settings.set('subtitle', next)} maxLength={48} />
          <DemoSlider label="Likes" value={likes} onValueChange={(next) => settings.set('likes', next)} min={0} max={250000} step={1} />
          <DemoSlider label="Subscribers" value={subscribers} onValueChange={(next) => settings.set('subscribers', next)} min={0} max={5000000} step={1000} />
          <DemoSwitch label="Subscribed" checked={subscribed} onCheckedChange={(next) => settings.set('subscribed', next)} />
          <DemoSwitch label="Subtitle" checked={showSubtitle} onCheckedChange={(next) => settings.set('showSubtitle', next)} />
          <DemoSwitch label="Match cut playing" checked={autoPlay} onCheckedChange={(next) => settings.set('autoPlay', next)} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/video-card/', 'src/components/ui/split-match-cut/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex w-full justify-center bg-white px-4 py-12">
        <VideoCard
          key={`${subscribed}`}
          media={<SplitMatchCut clips={CLIPS} autoPlay={autoPlay} />}
          subtitle={showSubtitle ? subtitle : undefined}
          title={title}
          views={7_480_000}
          age="4yr ago"
          hashtags={['KeepMovingForward']}
          description={DESCRIPTION}
          channel={channel}
          subscribers={subscribers}
          defaultSubscribed={subscribed}
          likes={likes}
          comments={0}
          className="w-[24rem] max-w-full"
        />
      </div>
    </DemoPage>
  )
}
