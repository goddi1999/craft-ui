import { useState } from 'react'

import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  DemoTextField,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { PostDeck, type PostDeckPost, type PostDeckView } from '@/components/ui/post-deck'

const IMAGES = [
  '/lightbox/1-2048w.webp',
  '/lightbox/3-2048w.webp',
  '/lightbox/5-2048w.webp',
  '/lightbox/2-2048w.webp',
  '/grid-reveal/sunset-clouds.webp',
  '/lightbox/4-2048w.webp',
  '/lightbox/6-2048w.webp',
  '/lightbox/7-2048w.webp',
]

const POSTS: PostDeckPost[] = (
  [
    ['2024-12-10', 'Notes From a Slow Week', 'Small fixes, long walks and a tidy backlog'],
    ['2024-12-09', 'Shipping a Design System', 'What changed when forty teams shared one kit'],
    ['2024-12-08', 'Motion That Explains', 'Using animation to show where things come from'],
    ['2024-11-14', 'Typed Forms Without Tears', 'Schemas, inference and friendly errors'],
    ['2024-11-12', 'Layered Styles', 'From utility classes to component styles'],
    ['2024-11-11', 'A Calmer Dev Loop', 'Tools and habits that keep the day quiet'],
    ['2024-09-18', 'Where State Should Live', 'Server, URL, store or component?'],
    ['2024-09-17', 'Fast on Slow Phones', 'A performance budget you can keep'],
    ['2024-09-16', 'APIs People Enjoy', 'Naming, errors and versioning'],
    ['2024-07-22', 'Rendering on the Server', 'The shift and what it costs'],
    ['2024-07-20', 'New in the CSS Toolkit', 'Container queries, :has() and nesting'],
    ['2024-07-19', 'Closer to the User', 'Running code at the edge'],
    ['2024-05-03', 'One Repo, Many Apps', 'Workspaces, shared configs and caching'],
    ['2024-05-02', 'Pairing With a Model', 'Beyond the hype: everyday workflows'],
    ['2024-05-01', 'Tests That Earn Their Keep', 'Unit, integration and end-to-end, in balance'],
    ['2024-03-28', 'Picking a Database', 'SQL, documents and the in-between'],
    ['2024-03-26', 'Sign-in, Simply', 'Sessions, tokens and passkeys'],
    ['2024-01-25', 'Built for Everyone', 'Accessibility from the first sketch'],
  ] as const
).map(([date, title, excerpt], index) => ({
  id: `post-${index}`,
  date,
  title,
  excerpt,
  image: IMAGES[index % IMAGES.length],
}))

const VIEWS = ['stack', 'list'] as const
const DEFAULTS = { dark: false, view: 'stack' as PostDeckView, hint: 'Scroll or drag timeline' }

const PROPS: DemoPropDoc[] = [
  { name: 'posts', type: 'PostDeckPost[]', description: '{ id, title, excerpt?, date, image, imageAlt? } for each post, newest first.' },
  { name: 'defaultIndex', type: 'number', default: '0', description: 'Post in front at first.' },
  { name: 'defaultView', type: "'stack' | 'list'", default: "'stack'", description: 'View showing first; the toggle in the corner switches it.' },
  { name: 'theme', type: "'light' | 'dark'", default: "'light'", description: 'Page, card and text colours.' },
  { name: 'onOpen', type: '(post, index) => void', description: 'Called when the front card or a list row is opened.' },
  { name: 'onIndexChange', type: '(index) => void', description: 'Called whenever a different post comes to the front.' },
  { name: 'hint', type: 'string', default: "'Scroll or drag timeline'", description: 'Line in the bottom-left corner of the stack.' },
  { name: 'className', type: 'string', description: 'Merged onto the deck. Every size scales with its width.' },
]

export function PostDeckPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { dark, view, hint } = settings.values
  const [opened, setOpened] = useState<string | null>(null)

  const usage = toUsageSnippet({
    component: 'PostDeck',
    from: '@/components/ui/post-deck',
    props: {
      posts: { expression: 'posts' },
      defaultView: view,
      theme: dark ? 'dark' : 'light',
      hint,
    },
    defaults: { defaultView: 'stack', theme: 'light', hint: DEFAULTS.hint },
  })

  return (
    <DemoPage
      eyebrow="ui / post-deck"
      title="Post Deck"
      description="Blog posts as a deck of cards in perspective, newest in front and older ones peeking above. Scroll, use the arrow keys or drag the timeline to move through it; the corner toggle switches to a list where hovering a row floats its image beside the cursor."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup title="Start in" options={VIEWS} value={view} onChange={(next) => settings.set('view', next)} />
          <DemoSwitch label="Dark" checked={dark} onCheckedChange={(next) => settings.set('dark', next)} />
          <DemoTextField label="Hint" value={hint} onValueChange={(next) => settings.set('hint', next)} maxLength={40} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/post-deck/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex w-full flex-col items-center gap-3">
        <PostDeck
          key={view}
          posts={POSTS}
          defaultView={view}
          theme={dark ? 'dark' : 'light'}
          hint={hint}
          onOpen={(post) => setOpened(post.title)}
          className="max-w-[56rem] rounded-2xl shadow-[0_0_0_1px_rgb(0_0_0/.06)]"
        />
        <p className="m-0 h-5 text-sm text-muted-foreground" aria-live="polite">
          {opened ? `Opened “${opened}”` : 'Scroll over the deck or drag the timeline'}
        </p>
      </div>
    </DemoPage>
  )
}
