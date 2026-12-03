import { useState } from 'react'

import { DemoSettings, DemoTextField, useDemoSettings } from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { CardZoomTransition, type CardZoomItem } from '@/components/ui/card-zoom-transition'

import { CounterPreview, ExitPreview, FluidPreview, FocusPreview, SpringPreview } from './previews'

const DEFAULTS = { heading: 'Writing', backLabel: 'Robin Vale' }

const PROPS: DemoPropDoc[] = [
  { name: 'items', type: 'CardZoomItem[]', description: '{ id, title, meta?, preview, body } per card. The preview doubles as the article hero.' },
  { name: 'intro', type: 'ReactNode', description: 'Anything above the grid: a bio, other sections.' },
  { name: 'heading', type: 'string', default: "'Writing'", description: 'Heading over the grid.' },
  { name: 'backLabel', type: 'string', default: "'Back'", description: 'Text of the article’s back link.' },
  { name: 'defaultOpenId', type: 'string | null', default: 'null', description: 'Article open at first (shown without the zoom).' },
  { name: 'onOpenChange', type: '(id | null) => void', description: 'Called when an article opens or closes.' },
  { name: 'className', type: 'string', description: 'Merged onto the frame. Give it a height; both views scroll inside it.' },
]

const PARAGRAPH =
  'When a list item leaves, React removes it right away, so whatever it held is gone before the exit has a chance to play. The fix is to hold on to the last rendered content until the animation finishes, then let go.'

const ITEMS: CardZoomItem[] = [
  {
    id: 'exit',
    title: 'A small trick for smoother exit animations',
    meta: 'Feb 5, 2026',
    preview: <ExitPreview />,
    body: (
      <>
        <p>Keeping the old content on screen for one more beat makes an exit feel finished instead of cut off.</p>
        <h3>The problem</h3>
        <p>{PARAGRAPH}</p>
        <p>{PARAGRAPH}</p>
        <h3>The trick</h3>
        <p>{PARAGRAPH}</p>
      </>
    ),
  },
  {
    id: 'fluid',
    title: 'Notes on fluid type that respects zoom',
    meta: 'Design Notes · Nov 7, 2025',
    preview: <FluidPreview />,
    body: (
      <>
        <p>Clamped type scales smoothly with the viewport, but it has to keep growing when someone zooms in.</p>
        <h3>Why it breaks</h3>
        <p>{PARAGRAPH}</p>
      </>
    ),
  },
  {
    id: 'spring',
    title: 'Picking a spring by feel',
    meta: 'Aug 19, 2025',
    preview: <SpringPreview />,
    body: (
      <>
        <p>Duration and bounce are easier to reason about than stiffness and damping.</p>
        <h3>Start with the bounce</h3>
        <p>{PARAGRAPH}</p>
      </>
    ),
  },
  {
    id: 'focus',
    title: 'Focus rings that follow the shape',
    meta: 'May 2, 2025',
    preview: <FocusPreview />,
    body: (
      <>
        <p>An outline should hug the control, corners included.</p>
        <h3>Offset and radius</h3>
        <p>{PARAGRAPH}</p>
      </>
    ),
  },
]

function Intro() {
  return (
    <div className="mb-12 text-[13px] leading-relaxed">
      <p className="m-0 font-medium text-foreground">Robin Vale</p>
      <p className="m-0 text-muted-foreground">Interface Engineer</p>
      <p className="mt-6 mb-0 text-muted-foreground">
        I build component libraries and the small motion details in them. Before that I worked on dashboards and
        editors.
      </p>
      <h3 className="mt-10 mb-4 text-[13px] font-medium text-foreground">Projects</h3>
      <div className="grid grid-cols-1 gap-5 min-[440px]:grid-cols-2">
        {[
          { name: 'Stepper', line: 'A number input that rolls its digits.', art: <CounterPreview /> },
          { name: 'Fluid scale', line: 'Responsive type tokens in less code.', art: <FluidPreview /> },
        ].map((project) => (
          <div key={project.name} className="flex flex-col gap-3">
            <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-foreground/[0.06] bg-foreground/[0.03]">
              {project.art}
            </div>
            <div>
              <p className="m-0 font-medium text-foreground">{project.name}</p>
              <p className="m-0 text-[12px] text-muted-foreground">{project.line}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function CardZoomTransitionPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { heading, backLabel } = settings.values
  const [openId, setOpenId] = useState<string | null>(null)

  const usage = toUsageSnippet({
    component: 'CardZoomTransition',
    from: '@/components/ui/card-zoom-transition',
    props: {
      items: { expression: 'posts' },
      intro: { expression: '<Intro />' },
      heading,
      backLabel,
      className: 'h-[600px]',
    },
    defaults: { heading: 'Writing', backLabel: 'Back' },
  })

  const opened = ITEMS.find((item) => item.id === openId)

  return (
    <DemoPage
      eyebrow="ui / card-zoom-transition"
      title="Card Zoom Transition"
      description="A personal-site page with writing cards. Click a card and the whole article grows out of it: the card’s preview lands as the article’s hero while the page behind fades. Back or Escape shrinks the article into its card again, and a click mid-way turns it around."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoTextField label="Heading" value={heading} onValueChange={(next) => settings.set('heading', next)} maxLength={20} />
          <DemoTextField label="Back label" value={backLabel} onValueChange={(next) => settings.set('backLabel', next)} maxLength={20} />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/card-zoom-transition/'], usage, props: PROPS }}
    >
      <div data-testid="stage" className="flex w-full flex-col items-center gap-3">
        <div className="dark w-full max-w-[760px]">
          <CardZoomTransition
            items={ITEMS}
            intro={<Intro />}
            heading={heading}
            backLabel={backLabel}
            onOpenChange={setOpenId}
            className="h-[600px] rounded-2xl bg-[#0b0b0c] shadow-[0_0_0_1px_rgb(255_255_255/.06),0_30px_60px_-30px_rgb(0_0_0/.5)]"
          />
        </div>
        <p className="m-0 h-5 text-sm text-muted-foreground" aria-live="polite">
          {opened ? `Reading “${opened.title}”` : 'Click a writing card'}
        </p>
      </div>
    </DemoPage>
  )
}
