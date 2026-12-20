import {
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { EaseVisualizer, type EaseView } from '@/components/ui/ease-visualizer'

const VIEWS: readonly EaseView[] = ['graph', 'clock', 'box']
const DEFAULTS = { view: 'graph' as EaseView, autoPlay: true }

const PROPS: DemoPropDoc[] = [
  {
    name: 'defaultEase',
    type: '{ family: EaseFamily; type: "in" | "out" | "inOut" }',
    default: "{ family: 'power1', type: 'out' }",
    description: 'The ease shown first.',
  },
  {
    name: 'onEaseChange',
    type: '(ease: string) => void',
    description: 'Called with the GSAP ease string, e.g. `back.inOut`, each time another ease is picked.',
  },
  { name: 'defaultDuration', type: '0.5 | 1 | 2.5 | 5 | 10', default: '2.5', description: 'Seconds the preview takes.' },
  {
    name: 'defaultView',
    type: "'graph' | 'clock' | 'box'",
    default: "'graph'",
    description: 'How the preview shows the ease: a graph that draws itself, a clock hand or a rising box.',
  },
  { name: 'autoPlay', type: 'boolean', default: 'true', description: 'Plays the preview once when it appears.' },
  { name: '...props', type: "ComponentProps<'div'>", description: 'Any other div attribute, merged onto the root.' },
]

export function EaseVisualizerPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { view, autoPlay } = settings.values

  const usage = toUsageSnippet({
    component: 'EaseVisualizer',
    from: '@/components/ui/ease-visualizer',
    props: { defaultView: view, autoPlay },
    defaults: { defaultView: 'graph', autoPlay: true },
  })

  return (
    <DemoPage
      eyebrow="ui / ease-visualizer"
      title="Ease Visualizer"
      align="stretch"
      description="GSAP's ease visualizer as one component. Pick an ease and its curve draws itself while a dot rides the value beside it; Preview plays it again, the code line is ready to copy. Every core ease with in, out and inOut, the EasePack eases and CustomEase, CustomBounce and CustomWiggle."
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Start view"
            options={VIEWS}
            value={view}
            onChange={(next) => settings.set('view', next)}
          />
          <DemoSwitch
            label="Play on load"
            checked={autoPlay}
            onCheckedChange={(next) => settings.set('autoPlay', next)}
          />
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/ease-visualizer/'], usage, props: PROPS }}
    >
      {/* a new start view or autoplay setting mounts a fresh visualizer */}
      <EaseVisualizer key={`${view}-${autoPlay}`} defaultView={view} autoPlay={autoPlay} />
    </DemoPage>
  )
}
