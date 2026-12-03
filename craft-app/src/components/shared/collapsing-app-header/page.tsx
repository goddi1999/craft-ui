import { useState } from 'react'

import { DemoSettings, DemoTextField, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { CollapsingAppHeader } from '@/components/ui/collapsing-app-header'
import { PhoneFrame } from '@/components/ui/phone-frame'

const DEFAULTS = { title: 'Playhouse', subtitle: 'Videos, music and live streams' }

const PROPS: DemoPropDoc[] = [
  { name: 'icon', type: 'ReactNode', description: 'The app icon, drawn in a white rounded tile. Its colour tints the frosted bar.' },
  { name: 'title', type: 'string', description: 'App name, in the header and the compact bar.' },
  { name: 'subtitle', type: 'string', description: 'A line or two under the name.' },
  { name: 'following / defaultFollowing', type: 'boolean', default: 'false', description: 'Followed state, controlled or uncontrolled.' },
  { name: 'onFollowingChange', type: '(following) => void', description: 'Called from either Follow button.' },
  { name: 'onBack', type: '() => void', description: 'Called from the back button.' },
  { name: 'safeAreaTop', type: 'number', default: '0', description: 'Status bar height; the frosted bar reaches up under it.' },
  { name: 'children', type: 'ReactNode', description: 'The feed below the header.' },
]

/** A red tile with a play triangle: a generic video app, no brand. */
function PlayIcon() {
  return (
    <span aria-hidden className="flex size-9 items-center justify-center rounded-[10px] bg-[#f0231b]">
      <svg viewBox="0 0 12 12" className="ml-0.5 size-3.5 fill-white">
        <path d="M2.5 1.6c0-.6.66-.97 1.17-.65l6.8 4.4c.47.3.47.98 0 1.29l-6.8 4.4c-.5.32-1.17-.04-1.17-.65z" />
      </svg>
    </span>
  )
}

function FeedPlaceholder() {
  return (
    <div className="flex flex-col gap-6 px-4 pb-16">
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} aria-hidden className="flex flex-col gap-2">
          <div className="aspect-[16/9] rounded-xl bg-neutral-200/80 dark:bg-neutral-800" />
          <div className="h-3 w-3/5 rounded-full bg-neutral-200/80 dark:bg-neutral-800" />
          <div className="h-2.5 w-2/5 rounded-full bg-neutral-200/60 dark:bg-neutral-800/70" />
        </div>
      ))}
    </div>
  )
}

export function CollapsingAppHeaderPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { title, subtitle } = settings.values
  const [status, setStatus] = useState<string | null>(null)

  const usage = toUsageSnippet({
    component: 'CollapsingAppHeader',
    from: '@/components/ui/collapsing-app-header',
    props: {
      icon: { expression: '<PlayIcon />' },
      title,
      subtitle,
      safeAreaTop: 56,
      onBack: { expression: '() => history.back()' },
    },
    children: '<Feed />',
  })

  return (
    <DemoPage
      eyebrow="ui / collapsing-app-header"
      title="Collapsing App Header"
      description="An iPhone app profile: icon, name, tagline and Follow over a feed. Scroll the feed and the header fades and blurs under a frosted top bar, the red icon bleeds through it as a soft glow, and a compact bar with the name and Follow pops in. Scroll back up and it all reverses."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoTextField label="Name" value={title} onValueChange={(next) => settings.set('title', next)} maxLength={18} />
          <DemoTextField label="Tagline" value={subtitle} onValueChange={(next) => settings.set('subtitle', next)} maxLength={48} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/collapsing-app-header/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex flex-col items-center gap-1">
        <PhoneFrame time="10:49">
          <CollapsingAppHeader
            className="absolute inset-0"
            safeAreaTop={56}
            icon={<PlayIcon />}
            title={title || 'Playhouse'}
            subtitle={subtitle}
            onBack={() => setStatus('Back')}
            onFollowingChange={(next) => setStatus(next ? `Following ${title}` : `Unfollowed ${title}`)}
          >
            <FeedPlaceholder />
          </CollapsingAppHeader>
        </PhoneFrame>
        <p className="m-0 h-5 text-sm text-muted-foreground" aria-live="polite">
          {status ?? 'Scroll the feed'}
        </p>
      </div>
    </DemoPage>
  )
}
