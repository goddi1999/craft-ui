import {
  BookOpen,
  FileText,
  GitBranch,
  MessageSquare,
  MessagesSquare,
  Newspaper,
  PlayCircle,
  Scale,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useState } from 'react'

import {
  DemoAction,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { ResearchLog, type ResearchStep } from '@/components/ui/research-log'

// lucide stand-ins for the drawn brand marks, for the "Lucide icons" switch
const BRAND_ICONS: Record<string, LucideIcon> = {
  x: MessageSquare,
  reddit: MessagesSquare,
  github: GitBranch,
}
const DOMAIN_ICONS: Record<string, LucideIcon> = {
  'x.com': MessageSquare,
  'reddit.com': MessagesSquare,
  'github.com': GitBranch,
  'youtube.com': PlayCircle,
  'wikipedia.org': BookOpen,
  'news.ycombinator.com': Newspaper,
}

/** Every brand mark swapped for a lucide icon. */
const withIcons = (steps: ResearchStep[]): ResearchStep[] =>
  steps.map((step) => ({
    ...step,
    icon: step.icon ?? (step.brand ? BRAND_ICONS[step.brand] : undefined),
    sources: step.sources?.map((source) => ({
      ...source,
      icon: source.icon ?? DOMAIN_ICONS[source.domain] ?? FileText,
    })),
  }))

const STEPS: ResearchStep[] = [
  {
    id: 'x',
    label: 'Searched X',
    brand: 'x',
    query: 'react component library pricing',
    meta: '7 posts',
    sources: [
      { title: 'Paid UI kits are mostly a time purchase, not a code purchase', domain: 'x.com' },
      { title: 'Thread: what I paid for components this year', domain: 'x.com' },
      { title: 'Lifetime vs yearly licences for design systems', domain: 'x.com' },
    ],
  },
  {
    id: 'reddit',
    label: 'Searched Reddit',
    brand: 'reddit',
    query: 'is a paid component kit worth it',
    meta: '5 threads',
    sources: [
      { title: 'Solo dev here: did a paid kit actually save you time?', domain: 'reddit.com' },
      { title: 'Copy-paste components vs npm packages, long-term upkeep', domain: 'reddit.com' },
    ],
  },
  {
    id: 'web',
    label: 'Searched the web',
    query: 'component library pricing models 2026',
    meta: '8 results',
    sources: [
      { title: 'Tailwind Plus', domain: 'tailwindcss.com', href: 'https://tailwindcss.com/plus' },
      { title: 'shadcn/ui', domain: 'ui.shadcn.com', href: 'https://ui.shadcn.com' },
      { title: 'Ask HN: How do you price a UI kit?', domain: 'news.ycombinator.com' },
      { title: 'Pricing a developer product, a field guide', domain: 'medium.com' },
      { title: 'Building a component business in public', domain: 'youtube.com' },
      {
        title: 'Software licence',
        domain: 'wikipedia.org',
        href: 'https://en.wikipedia.org/wiki/Software_license',
      },
    ],
  },
  {
    id: 'read',
    label: 'Read tailwindcss.com/plus',
    icon: FileText,
    meta: 'pricing page',
  },
  {
    id: 'github',
    label: 'Searched GitHub',
    brand: 'github',
    query: 'shadcn registry',
    meta: '4 repos',
    sources: [
      { title: 'shadcn-ui/ui', domain: 'github.com', href: 'https://github.com/shadcn-ui/ui' },
      { title: 'Community registry index', domain: 'github.com' },
    ],
  },
  {
    id: 'compare',
    label: 'Compared 4 pricing models',
    icon: Scale,
  },
]

const SECONDS = 12
// each streamed step searches this long before it lands and the next one starts
const STEP_MS = 900

const DEFAULTS = { stream: true, sourcesOpen: false, icons: false }

const PROPS: DemoPropDoc[] = [
  {
    name: 'steps',
    type: 'ResearchStep[]',
    description:
      '`{ id, label, query?, icon?, brand?, meta?, status?, sources? }`. Steps added later fade in one by one, so you can stream them.',
  },
  {
    name: 'status',
    type: "'running' | 'done'",
    description: 'Running shimmers the header. Defaults to running while any step is.',
  },
  { name: 'duration', type: 'number', description: 'Seconds, shown as "Researched for 12s".' },
  {
    name: 'defaultSourcesOpen',
    type: 'boolean',
    default: 'false',
    description: 'Whether each step’s source list starts expanded.',
  },
  { name: 'open', type: 'boolean', description: 'Controlled open state of the whole log.' },
  {
    name: 'defaultOpen',
    type: 'boolean',
    default: 'true',
    description: 'Uncontrolled open state.',
  },
  {
    name: 'onOpenChange',
    type: '(open: boolean) => void',
    description: 'Called on header toggle.',
  },
  {
    name: 'ResearchStep.icon',
    type: 'LucideIcon',
    description: 'Any lucide icon for the rail dot, e.g. `FileText`. Wins over `brand`.',
  },
  {
    name: 'ResearchStep.brand',
    type: "'x' | 'reddit' | 'github' | 'youtube' | 'wikipedia' | 'news' | string",
    description: 'Draws that site’s mark in the rail. Other strings become a letter monogram.',
  },
  {
    name: 'ResearchSource',
    type: '{ title, domain, href?, brand?, icon? }',
    description:
      'The mark is a lucide `icon` when given, else the brand from `brand` or the domain. `href` makes the row a link.',
  },
  { name: 'className', type: 'string', description: 'Merged onto the root.' },
]

type Run = { id: number; shown: number; live: boolean }

export function ResearchLogPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { stream, sourcesOpen, icons } = settings.values
  const [run, setRun] = useState<Run>({ id: 0, shown: STEPS.length, live: false })

  useEffect(() => {
    if (!run.live) return
    const timer = setTimeout(() => {
      setRun((current) =>
        current.shown < STEPS.length
          ? { ...current, shown: current.shown + 1 }
          : { ...current, live: false },
      )
    }, STEP_MS)
    return () => clearTimeout(timer)
  }, [run])

  const steps = (icons ? withIcons(STEPS) : STEPS)
    .slice(0, run.shown)
    .map((step, i) =>
      run.live && i === run.shown - 1
        ? { ...step, status: 'running' as const, meta: undefined, sources: undefined }
        : step,
    )

  function handleReplay() {
    setRun((current) =>
      stream
        ? { id: current.id + 1, shown: 1, live: true }
        : { id: current.id + 1, shown: STEPS.length, live: false },
    )
  }

  const usage = toUsageSnippet({
    component: 'ResearchLog',
    from: '@/components/ui/research-log',
    props: {
      steps: { expression: 'steps' },
      status: { expression: "streaming ? 'running' : 'done'" },
      duration: SECONDS,
      defaultSourcesOpen: sourcesOpen,
    },
    defaults: { defaultSourcesOpen: false },
  })

  return (
    <DemoPage
      eyebrow="ui / research-log"
      title="Research Log"
      description="The trail an AI agent leaves while it researches: each search and page on a thin rail, the running step shimmering with a spinner in its dot. Sources branch off as overlapping site marks, so a Reddit thread reads as one mark; open the row for titles and links."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoSwitch
            label="Stream steps"
            checked={stream}
            onCheckedChange={(next) => settings.set('stream', next)}
          />
          <DemoSwitch
            label="Expand sources by default"
            checked={sourcesOpen}
            onCheckedChange={(next) => settings.set('sourcesOpen', next)}
          />
          <DemoSwitch
            label="Lucide icons"
            checked={icons}
            onCheckedChange={(next) => settings.set('icons', next)}
          />
          <DemoAction onClick={handleReplay}>Replay research</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/research-log/'], usage, props: PROPS }}
    >
      <ResearchLog
        key={`${run.id}-${sourcesOpen}`}
        steps={steps}
        status={run.live ? 'running' : 'done'}
        duration={SECONDS}
        defaultSourcesOpen={sourcesOpen}
        className="max-w-md"
      />
    </DemoPage>
  )
}
