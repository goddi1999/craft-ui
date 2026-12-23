import { useRef } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSwatches,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import { CHARGE_COLORS } from '@/components/ui/charge-card'
import { toEaseString, type EaseChoice } from '@/components/ui/ease-visualizer'
import {
  NODE_TREE_VIEWS,
  NodeTree,
  type NodeTreeActions,
  type NodeTreeView,
  type TreeColor,
} from '@/components/ui/node-tree'

import { routesOf, TREE_NAMES, TREES, type TreeName } from './node-tree.sample'

const byName = (choices: EaseChoice[]) =>
  Object.fromEntries(choices.map((choice) => [toEaseString(choice), choice]))

const BUILD_EASES = byName([
  { family: 'power4', type: 'out' },
  { family: 'expo', type: 'out' },
  { family: 'back', type: 'out' },
  { family: 'bounce', type: 'out' },
  { family: 'elastic', type: 'out' },
])

const CAMERA_EASES = byName([
  { family: 'power3', type: 'inOut' },
  { family: 'sine', type: 'inOut' },
  { family: 'expo', type: 'inOut' },
  { family: 'back', type: 'out' },
])

const SWATCH_NAMES = [
  'red',
  'orange',
  'amber',
  'lime',
  'green',
  'turquoise',
  'cyan',
  'blue',
  'indigo',
  'purple',
  'pink',
  'grey',
  'ink',
] as const satisfies readonly TreeColor[]
type Swatch = (typeof SWATCH_NAMES)[number]

const SIGNAL_SWATCHES = Object.fromEntries(
  SWATCH_NAMES.map((name) => [name, CHARGE_COLORS[name]]),
) as Record<Swatch, string>
/** The first one leaves the colour to the theme. */
const SWATCHES: Record<Swatch | 'default', string> = {
  default: 'var(--muted)',
  ...SIGNAL_SWATCHES,
}
const toColor = (name: Swatch | 'default') => (name === 'default' ? undefined : name)

const CLOSE_UP_VIEWS = ['same', ...NODE_TREE_VIEWS] as const

const DEFAULTS = {
  closeUpView: 'same' as NodeTreeView | 'same',
  signalFrom: 'amber' as Swatch,
  signalTo: 'purple' as Swatch,
  line: 'default' as Swatch | 'default',
  border: 'default' as Swatch | 'default',
  tree: 'Travel agent' as TreeName,
  route: 'Flight info',
  buildEase: 'power4.out',
  cameraEase: 'power3.inOut',
  playing: true,
}

const PROPS: DemoPropDoc[] = [
  { name: 'nodes', type: 'AgentNode[]', description: 'The same nodes as in Agent Studio.' },
  { name: 'edges', type: 'AgentEdge[]', description: 'The same edges as in Agent Studio.' },
  {
    name: 'route',
    type: 'string[]',
    description: 'Ids of the nodes a run visits, in order. Left out, nothing runs.',
  },
  { name: 'playing', type: 'boolean', default: 'true', description: 'Pauses the run.' },
  { name: 'loop', type: 'boolean', default: 'true', description: 'Runs again after the end.' },
  { name: 'speed', type: 'number', default: '1', description: 'Of the run; 2 is twice as fast.' },
  {
    name: 'defaultView',
    type: "'front' | 'iso' | 'left' | 'right' | 'low'",
    default: "'front'",
    description: 'The angle it settles on after the build.',
  },
  {
    name: 'onViewChange',
    type: '(view) => void',
    description: 'Another angle was picked, by a button or a click on the floor.',
  },
  {
    name: 'closeUpView',
    type: "'same' | NodeTreeView",
    default: "'same'",
    description:
      'The angle a click on a node zooms in at. same zooms straight in at the angle the tree is seen from. Close up, the row of angles turns the camera around that node.',
  },
  {
    name: 'signalColors',
    type: '[TreeColor, TreeColor]',
    default: "['amber', 'purple']",
    description: 'The two colours of the signals along the lines the run has passed.',
  },
  {
    name: 'lineColor',
    type: 'TreeColor',
    default: 'grey of the theme',
    description: 'Of the lines nothing has passed yet.',
  },
  {
    name: 'borderColor',
    type: 'TreeColor',
    default: 'second signal colour',
    description:
      'Of the cards: full where the run is, lighter on the others. Left out, only the running card has one.',
  },
  {
    name: 'buildEase',
    type: 'EaseChoice',
    default: 'power4.out',
    description: 'How a card comes down during the build: any ease of the Ease Visualizer.',
  },
  {
    name: 'cameraEase',
    type: 'EaseChoice',
    default: 'power3.inOut',
    description: 'How the camera moves from one angle to the next.',
  },
  {
    name: 'showViews',
    type: 'boolean',
    default: 'true',
    description: 'The row of angles at the bottom.',
  },
  {
    name: 'actionsRef',
    type: 'Ref<NodeTreeActions>',
    description: 'From outside: build(), run(), look(view) and focus(nodeId, view?).',
  },
]

const toExpression = (choice: EaseChoice) => ({
  expression: `{ family: '${choice.family}', type: '${choice.type}' }`,
})

export function NodeTreePage() {
  const settings = useDemoSettings(DEFAULTS)
  const { tree, route, buildEase, cameraEase, playing } = settings.values
  const { closeUpView, signalFrom, signalTo, line, border } = settings.values
  const actions = useRef<NodeTreeActions>(null)
  const routes = routesOf(tree)

  const handleTreeChange = (next: TreeName) => {
    settings.set('tree', next)
    settings.set('route', Object.keys(routesOf(next))[0])
  }

  const usage = toUsageSnippet({
    component: 'NodeTree',
    from: '@/components/ui/node-tree',
    props: {
      nodes: { expression: 'nodes' },
      edges: { expression: 'edges' },
      route: { expression: 'route' },
      playing,
      closeUpView,
      signalColors:
        signalFrom === DEFAULTS.signalFrom && signalTo === DEFAULTS.signalTo
          ? undefined
          : { expression: `['${signalFrom}', '${signalTo}']` },
      lineColor: toColor(line),
      borderColor: toColor(border),
      buildEase:
        buildEase === DEFAULTS.buildEase ? undefined : toExpression(BUILD_EASES[buildEase]),
      cameraEase:
        cameraEase === DEFAULTS.cameraEase ? undefined : toExpression(CAMERA_EASES[cameraEase]),
    },
    defaults: { playing: true, closeUpView: DEFAULTS.closeUpView },
  })

  return (
    <DemoPage
      eyebrow="ui / node-tree"
      title="Node Tree"
      description="A tree of nodes that puts itself together in space: cards come down level by level while the lines draw themselves towards them. Then it runs, and every node it reaches rises and lights up, and signals in two colours travel along the lines behind it. Click a node to zoom in at the angle you chose, click the floor for the next angle, or drag to turn it."
      bleed
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Tree"
            options={TREE_NAMES}
            value={tree}
            onChange={handleTreeChange}
          />
          <DemoControlGroup
            title="Way through"
            options={Object.keys(routes)}
            value={route}
            onChange={(next) => settings.set('route', next)}
          />
          <DemoControlGroup
            title="Zoom in at"
            options={CLOSE_UP_VIEWS}
            value={closeUpView}
            onChange={(next) => settings.set('closeUpView', next)}
            format={(option) => (option === 'same' ? 'same angle' : option)}
          />
          <DemoSwatches
            label="Signal, first color"
            colors={SIGNAL_SWATCHES}
            value={signalFrom}
            onChange={(next) => settings.set('signalFrom', next)}
          />
          <DemoSwatches
            label="Signal, second color"
            colors={SIGNAL_SWATCHES}
            value={signalTo}
            onChange={(next) => settings.set('signalTo', next)}
          />
          <DemoSwatches
            label="Lines"
            colors={SWATCHES}
            value={line}
            onChange={(next) => settings.set('line', next)}
          />
          <DemoSwatches
            label="Borders"
            colors={SWATCHES}
            value={border}
            onChange={(next) => settings.set('border', next)}
          />
          <DemoControlGroup
            title="Build ease"
            options={Object.keys(BUILD_EASES)}
            value={buildEase}
            onChange={(next) => settings.set('buildEase', next)}
          />
          <DemoControlGroup
            title="Camera ease"
            options={Object.keys(CAMERA_EASES)}
            value={cameraEase}
            onChange={(next) => settings.set('cameraEase', next)}
          />
          <DemoSwitch
            label="Play the run"
            checked={playing}
            onCheckedChange={(next) => settings.set('playing', next)}
          />
          <div className="flex gap-2">
            <DemoAction onClick={() => actions.current?.build()}>Build again</DemoAction>
            <DemoAction onClick={() => actions.current?.run()}>Run again</DemoAction>
          </div>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/node-tree/'], usage, props: PROPS }}
    >
      <NodeTree
        key={tree}
        actionsRef={actions}
        nodes={TREES[tree].nodes}
        edges={TREES[tree].edges}
        route={routes[route]}
        playing={playing}
        closeUpView={closeUpView}
        signalColors={[signalFrom, signalTo]}
        lineColor={toColor(line)}
        borderColor={toColor(border)}
        buildEase={BUILD_EASES[buildEase]}
        cameraEase={CAMERA_EASES[cameraEase]}
      />
    </DemoPage>
  )
}
