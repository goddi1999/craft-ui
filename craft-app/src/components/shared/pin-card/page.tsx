import { useState } from 'react'

import {
  DemoAction,
  DemoSettings,
  DemoSwitch,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { PinCard } from '@/components/ui/pin-card'
import { SplitMatchCut, type SplitMatchCutClip } from '@/components/ui/split-match-cut'

import { GrowEffectTitle } from './grow-effect-title'

const CLIPS: SplitMatchCutClip[] = [
  { src: '/lightbox/2-640w.webp', alt: 'A tunnel of trees over green water' },
  { src: '/lightbox/3-640w.webp', alt: 'Limestone peaks over a still lake' },
  { src: '/lightbox/1-640w.webp', alt: 'A boat in a turquoise bay between cliffs' },
]

const DEFAULTS = {
  username: 'mara.frames',
  title: 'Grow Effect',
  saved: false,
  titles: true,
  matchCut: false,
}

const PROPS: DemoPropDoc[] = [
  { name: 'media', type: 'ReactNode', description: 'The pin: an image, a video or a SplitMatchCut. It is sized to fill.' },
  { name: 'ratio', type: 'number', default: '7 / 9', description: 'Width / height of the image.' },
  { name: 'username / avatarSrc', type: 'string', description: 'The pinner. No avatar gives a lettered disc.' },
  { name: 'title', type: 'string', description: 'Grey line under the pinner.' },
  { name: 'visitLabel', type: 'string', default: "'Visit site'", description: 'Label of the wide button. Empty hides it.' },
  { name: 'overlay', type: 'ReactNode', description: 'Drawn over the image without clipping, so a title can hang over the top edge.' },
  { name: 'defaultSaved / defaultLiked', type: 'boolean', default: 'false', description: 'Starting states.' },
  { name: 'onSaveChange / onLikeChange', type: '(value: boolean) => void', description: 'Called on each toggle.' },
  { name: 'onBack / onVisualSearch / onComment / onShare / onMore / onVisit', type: '() => void', description: 'Called from the buttons.' },
]

export function PinCardPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { username, title, saved, titles, matchCut } = settings.values
  const [run, setRun] = useState(0)

  const usage = toUsageSnippet({
    component: 'PinCard',
    from: '@/components/ui/pin-card',
    props: {
      media: { expression: matchCut ? '<SplitMatchCut clips={clips} />' : '<img src="…" alt="…" className="object-cover" />' },
      username,
      title,
      defaultSaved: saved,
      overlay: titles ? { expression: '<BlurStackTitle lines={["Grow"]} />' } : undefined,
    },
    defaults: { defaultSaved: false },
  })

  return (
    <DemoPage
      eyebrow="ui / pin-card"
      title="Pin Card"
      description="A pin card from the editing video: a tall rounded photo with frosted back and visual-search buttons, heart · comment · share · more with a red Save that turns into Saved, the pinner and title, and a wide Visit site button. The overlay slot lets a Blur Stack Title hang over the top edge."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoTextField label="Username" value={username} onValueChange={(next) => settings.set('username', next)} maxLength={24} />
          <DemoTextField label="Title" value={title} onValueChange={(next) => settings.set('title', next)} maxLength={40} />
          <DemoSwitch label="Saved" checked={saved} onCheckedChange={(next) => settings.set('saved', next)} />
          <DemoSwitch label="Video titles" checked={titles} onCheckedChange={(next) => settings.set('titles', next)} />
          <DemoSwitch label="Match-cut media" checked={matchCut} onCheckedChange={(next) => settings.set('matchCut', next)} />
          {titles && <DemoAction onClick={() => setRun((current) => current + 1)}>Replay titles</DemoAction>}
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/pin-card/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex w-full justify-center bg-[#f3f3f3] px-4 pt-32 pb-10">
        <PinCard
          key={`${saved}`}
          media={
            matchCut ? (
              <SplitMatchCut clips={CLIPS} />
            ) : (
              <img src="/lightbox/2-640w.webp" alt="A tunnel of trees over green water" className="object-cover" />
            )
          }
          username={username}
          avatarSrc="/instagram-post/post.jpg"
          title={title}
          defaultSaved={saved}
          overlay={titles ? <GrowEffectTitle run={run} /> : undefined}
          className="w-[17rem]"
        />
      </div>
    </DemoPage>
  )
}
