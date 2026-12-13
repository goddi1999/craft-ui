import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { BookmarkCollect } from '@/components/ui/bookmark-collect'

const PROPS: DemoPropDoc[] = [
  {
    name: 'buttonLabel',
    type: 'ReactNode',
    default: "'Play splash'",
    description: 'Text on the grey button.',
  },
  {
    name: 'showButton',
    type: 'boolean',
    default: 'true',
    description: 'Hide it to play the splash from your own control, e.g. on app start.',
  },
  {
    name: 'ref',
    type: '{ play(): Promise<void> }',
    description: 'Play it from outside; resolves when the bookmark has reached the centre.',
  },
  {
    name: 'onStateChange',
    type: "(state: 'idle' | 'playing' | 'done') => void",
    description: 'Follows the run.',
  },
]

export function BookmarkCollectPage() {
  return (
    <DemoPage
      eyebrow="ui / bookmark-collect"
      title="Bookmark Collect"
      description="A splash screen for a save-it-for-later app: the bookmark swells to black, cards stack up in a receding zigzag, a small bookmark pops in and pulls every card into itself on its way to the centre."
      docs={{
        paths: ['src/components/ui/bookmark-collect/'],
        usage: toUsageSnippet({
          component: 'BookmarkCollect',
          from: '@/components/ui/bookmark-collect',
          props: {},
          defaults: {},
        }),
        props: PROPS,
      }}
    >
      <BookmarkCollect className="py-4" />
    </DemoPage>
  )
}
