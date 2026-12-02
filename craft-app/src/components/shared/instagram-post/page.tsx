import { useState } from 'react'

import {
  DemoAction,
  DemoSettings,
  DemoSlider,
  DemoSwitch,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { BlurStackTitle } from '@/components/ui/blur-stack-title'
import { InstagramPost } from '@/components/ui/instagram-post'

const DEFAULTS = {
  username: 'kickiyangz',
  caption: 'freeze frame rotoscope technique',
  verified: true,
  story: true,
  sound: true,
  liked: true,
  likes: 34500,
  comments: 115,
  shares: 159,
  square: false,
  titles: true,
}

const PROPS: DemoPropDoc[] = [
  { name: 'username / avatarSrc', type: 'string', description: 'Header name and avatar image.' },
  { name: 'verified', type: 'boolean', default: 'false', description: 'Blue badge after the name.' },
  { name: 'story', type: 'boolean', default: 'true', description: 'Coloured story ring around the avatar.' },
  { name: 'mediaSrc / mediaAlt', type: 'string', description: 'The photo and its description.' },
  { name: 'ratio', type: 'number', default: '4 / 5', description: 'Width / height of the photo. 1 for square.' },
  { name: 'overlay', type: 'ReactNode', description: 'Drawn on top of the photo; the double-tap still works through it.' },
  { name: 'sound', type: 'boolean', default: 'true', description: 'Show the mute button, as on a video post.' },
  { name: 'likes / comments / shares', type: 'number', description: 'Counts, written the Instagram way (34.5K).' },
  { name: 'defaultLiked', type: 'boolean', default: 'false', description: 'Start liked.' },
  { name: 'caption', type: 'string', description: 'Grey line under the counts.' },
  { name: 'onLikeChange', type: '(liked: boolean) => void', description: 'Called on a tap of the heart or a double-tap.' },
  { name: 'onEdit / onDelete', type: '() => void', description: 'Called from the ⋮ menu after it closes. Leave them out and the items only close the menu.' },
]

export function InstagramPostPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { username, caption, verified, story, sound, liked, likes, comments, shares, square, titles } =
    settings.values
  const [run, setRun] = useState(0)

  const usage = toUsageSnippet({
    component: 'InstagramPost',
    from: '@/components/ui/instagram-post',
    props: {
      username,
      avatarSrc: '/instagram-post/post.jpg',
      verified,
      story,
      sound,
      mediaSrc: '/instagram-post/post.jpg',
      mediaAlt: 'Two friends in Brazil shirts in front of a graffiti wall',
      likes,
      comments,
      shares,
      defaultLiked: liked,
      caption,
    },
    defaults: { story: true, sound: true, defaultLiked: false },
  })

  return (
    <DemoPage
      eyebrow="ui / instagram-post"
      title="Instagram Post"
      description="An Instagram feed post: avatar in the story ring, name and verified badge, the photo with a mute button, like · comment · share counts and save, then the caption. Double-tap the photo to like it, tap ⋮ for Edit / Delete, and tap the avatar or the comment icon to open a drawer. Shown here as in the editing video, with a Blur Stack Title above it and a caption title on the photo."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoTextField label="Username" value={username} onValueChange={(next) => settings.set('username', next)} maxLength={24} />
          <DemoTextField label="Caption" value={caption} onValueChange={(next) => settings.set('caption', next)} maxLength={80} />
          <DemoSlider label="Likes" value={likes} onValueChange={(next) => settings.set('likes', next)} min={0} max={250000} step={100} />
          <DemoSlider label="Comments" value={comments} onValueChange={(next) => settings.set('comments', next)} min={0} max={5000} />
          <DemoSlider label="Shares" value={shares} onValueChange={(next) => settings.set('shares', next)} min={0} max={5000} />
          <DemoSwitch label="Verified" checked={verified} onCheckedChange={(next) => settings.set('verified', next)} />
          <DemoSwitch label="Story ring" checked={story} onCheckedChange={(next) => settings.set('story', next)} />
          <DemoSwitch label="Sound button" checked={sound} onCheckedChange={(next) => settings.set('sound', next)} />
          <DemoSwitch label="Liked" checked={liked} onCheckedChange={(next) => settings.set('liked', next)} />
          <DemoSwitch label="Square photo" checked={square} onCheckedChange={(next) => settings.set('square', next)} />
          <DemoSwitch label="Video titles" checked={titles} onCheckedChange={(next) => settings.set('titles', next)} />
          {titles && <DemoAction onClick={() => setRun((current) => current + 1)}>Replay titles</DemoAction>}
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/instagram-post/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="relative w-[22rem] bg-white pt-16 pb-6">
        {titles ? (
          <div className="absolute top-0 right-[8%] z-10 text-[3.1rem]">
            <BlurStackTitle key={`top-${run}`} lines={['Frame']} delay={0.1} />
          </div>
        ) : null}
        <InstagramPost
          username={username}
          avatarSrc="/instagram-post/post.jpg"
          verified={verified}
          story={story}
          sound={sound}
          mediaSrc="/instagram-post/post.jpg"
          mediaAlt="Two friends in Brazil shirts in front of a graffiti wall"
          ratio={square ? 1 : 4 / 5}
          likes={likes}
          comments={comments}
          shares={shares}
          key={`post-${liked}`}
          defaultLiked={liked}
          caption={caption}
          overlay={
            titles ? (
              <div className="absolute bottom-[14%] left-[14%] text-[2.2rem]">
                <BlurStackTitle key={`in-${run}`} lines={['Rotoscope', 'Technique']} indent={1.6} delay={0.5} className="font-bold normal-case" />
              </div>
            ) : null
          }
        />
      </div>
    </DemoPage>
  )
}
