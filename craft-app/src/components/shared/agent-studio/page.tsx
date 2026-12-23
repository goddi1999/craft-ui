import { useEffect, useRef, useState } from 'react'

import {
  DemoAction,
  DemoControlGroup,
  DemoSettings,
  DemoSwitch,
  useDemoSettings,
} from '@/components/shared/demo-controls'
import { toUsageSnippet, type DemoPropDoc } from '@/components/shared/demo-docs'
import { DemoPage } from '@/components/shared/demo-page'
import {
  AgentStudio,
  type AgentEdge,
  type AgentEdgeStyle,
  type AgentNode,
} from '@/components/ui/agent-studio'

import { TRAVEL_EDGES, TRAVEL_NODES, TRAVEL_RUN } from './agent-studio.sample'

const DEFAULTS = {
  showGrid: true,
  snapToGrid: false,
  edgeStyle: 'bezier' as AgentEdgeStyle,
  readOnly: false,
}

// how long each card stays lit while the sample run walks the graph
const RUN_STEP_MS = 700

const PROPS: DemoPropDoc[] = [
  {
    name: 'nodes / defaultNodes / onNodesChange',
    type: 'AgentNode[]',
    description:
      'The cards: id, kind (start, agent, end, tool, guardrail, ifElse, question, imagePin, branch), title, subtitle and position. An ifElse node lists its conditions; each one and the Else row is a port.',
  },
  {
    name: 'edges / defaultEdges / onEdgesChange',
    type: 'AgentEdge[]',
    description: 'Connections from a port (`fromPort`, `out` on basic cards) to a node.',
  },
  {
    name: 'selected / defaultSelected / onSelectedChange',
    type: 'string[]',
    description: 'Ids of the picked nodes and edges. Shift-click adds, Backspace deletes.',
  },
  {
    name: 'activeNodeId',
    type: 'string | null',
    description: 'The card that is running: it wears the ring without being selected.',
  },
  {
    name: 'showGrid',
    type: 'boolean',
    default: 'true',
    description: 'The dot grid behind the cards.',
  },
  {
    name: 'snapToGrid / gridSize',
    type: 'boolean / number',
    default: 'false / 20',
    description: 'Cards land on the grid while dragged.',
  },
  {
    name: 'edgeStyle',
    type: "'bezier' | 'step' | 'straight'",
    default: "'bezier'",
    description: 'How edges are drawn.',
  },
  {
    name: 'tool / defaultTool / onToolChange',
    type: "'hand' | 'pointer'",
    default: "'hand'",
    description:
      'Dragging empty space pans with the hand and draws a selection box with the pointer. Space or the middle button pans either way.',
  },
  {
    name: 'defaultViewport',
    type: '{ x, y, zoom }',
    description: 'Where to start. Left out, the graph is fitted into view once measured.',
  },
  {
    name: 'readOnly',
    type: 'boolean',
    default: 'false',
    description: 'Nothing moves, connects or deletes; panning and zooming still work.',
  },
]

export function AgentStudioPage() {
  const settings = useDemoSettings(DEFAULTS)
  const { showGrid, snapToGrid, edgeStyle, readOnly } = settings.values
  const [nodes, setNodes] = useState<AgentNode[]>(TRAVEL_NODES)
  const [edges, setEdges] = useState<AgentEdge[]>(TRAVEL_EDGES)
  const [active, setActive] = useState<string | null>(null)
  const timer = useRef(0)

  // the run: one card after another, then the ring goes out
  const run = () => {
    let step = 0
    const tick = () => {
      if (step >= TRAVEL_RUN.length) {
        setActive(null)
        return
      }
      setActive(TRAVEL_RUN[step++])
      timer.current = window.setTimeout(tick, RUN_STEP_MS)
    }
    tick()
  }
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const restore = () => {
    setNodes(TRAVEL_NODES)
    setEdges(TRAVEL_EDGES)
  }

  const usage = toUsageSnippet({
    component: 'AgentStudio',
    from: '@/components/ui/agent-studio',
    props: {
      nodes: '{nodes}',
      onNodesChange: '{setNodes}',
      edges: '{edges}',
      onEdgesChange: '{setEdges}',
      showGrid,
      snapToGrid,
      edgeStyle,
      readOnly,
      className: 'h-[520px]',
    },
    defaults: {
      showGrid: DEFAULTS.showGrid,
      snapToGrid: DEFAULTS.snapToGrid,
      edgeStyle: DEFAULTS.edgeStyle,
      readOnly: DEFAULTS.readOnly,
    },
  })

  return (
    <DemoPage
      eyebrow="ui / agent-studio"
      title="Agent Studio"
      description="A node graph for building an agent workflow: white cards with a tinted icon on a grey canvas, grey curves between their ports, a blue ring on the picked card. Drag cards, pan on empty space, zoom with the wheel or a pinch, pull a new edge out of a port, Backspace to delete. The If / else card gives every condition its own port."
      bleed
      align="stretch"
      previewClassName="h-[560px]"
      settings={
        <DemoSettings onReset={settings.reset} canReset={settings.isDirty}>
          <DemoControlGroup
            title="Edges"
            options={['bezier', 'step', 'straight'] as const}
            value={edgeStyle}
            onChange={(next) => settings.set('edgeStyle', next)}
          />
          <DemoSwitch
            label="Grid"
            checked={showGrid}
            onCheckedChange={(next) => settings.set('showGrid', next)}
          />
          <DemoSwitch
            label="Snap to grid"
            checked={snapToGrid}
            onCheckedChange={(next) => settings.set('snapToGrid', next)}
          />
          <DemoSwitch
            label="Read only"
            checked={readOnly}
            onCheckedChange={(next) => settings.set('readOnly', next)}
          />
          <DemoAction onClick={run} disabled={active !== null}>
            Run workflow
          </DemoAction>
          <DemoAction onClick={restore}>Restore graph</DemoAction>
        </DemoSettings>
      }
      docs={{ paths: ['src/components/ui/agent-studio/'], usage, props: PROPS }}
    >
      <AgentStudio
        nodes={nodes}
        onNodesChange={setNodes}
        edges={edges}
        onEdgesChange={setEdges}
        activeNodeId={active}
        showGrid={showGrid}
        snapToGrid={snapToGrid}
        edgeStyle={edgeStyle}
        readOnly={readOnly}
        className="size-full"
      />
    </DemoPage>
  )
}
