import type { ComponentProps, ReactNode } from 'react'

export type AgentPoint = { x: number; y: number }
export type AgentSize = { width: number; height: number }

export type AgentNodeKind =
  | 'start'
  | 'agent'
  | 'end'
  | 'tool'
  | 'guardrail'
  | 'ifElse'
  | 'question'
  | 'imagePin'
  /** A small branch: several edges may leave its one port. */
  | 'branch'

type AgentNodeBase = {
  id: string
  title: string
  /** Small grey line under the title, e.g. `Agent`. */
  subtitle?: string
  /** Top-left corner in canvas units. */
  position: AgentPoint
}

export type AgentNode =
  | (AgentNodeBase & { kind: Exclude<AgentNodeKind, 'ifElse'> })
  | (AgentNodeBase & {
      kind: 'ifElse'
      /** One row per condition, each with its own port; an Else row is always last. */
      conditions: string[]
    })

export type AgentPort = { id: string; label?: string }

export type AgentEdge = {
  id: string
  from: string
  /** Output port on the `from` node; basic nodes have one, `out`. */
  fromPort: string
  to: string
}

export type AgentViewport = AgentPoint & { zoom: number }
export type AgentEdgeStyle = 'bezier' | 'step' | 'straight'
export type AgentTool = 'hand' | 'pointer'

/** A cubic curve: start, two handles, end. */
export type AgentCurve = readonly [AgentPoint, AgentPoint, AgentPoint, AgentPoint]

/** Where everything is right now, for an overlay that draws on the canvas. */
export type AgentCanvas = {
  view: AgentViewport
  /** Size of the visible area in px. */
  stage: AgentSize
  /** Measured cards by node id, in canvas units. */
  cards: ReadonlyMap<string, AgentPoint & AgentSize>
  /** Curves of the edges by edge id, in canvas units, as `bezier` draws them. */
  curves: ReadonlyMap<string, AgentCurve>
}

export type AgentStudioProps = Omit<ComponentProps<'div'>, 'onChange'> & {
  nodes?: AgentNode[]
  defaultNodes?: AgentNode[]
  onNodesChange?: (nodes: AgentNode[]) => void
  edges?: AgentEdge[]
  defaultEdges?: AgentEdge[]
  onEdgesChange?: (edges: AgentEdge[]) => void
  /** Ids of the selected nodes and edges. */
  selected?: string[]
  defaultSelected?: string[]
  onSelectedChange?: (ids: string[]) => void
  /** The node, or nodes, running right now: they wear the ring without being selected. */
  activeNodeId?: string | readonly string[] | null
  /** @default true */
  showGrid?: boolean
  /** @default false */
  snapToGrid?: boolean
  /** @default 20 */
  gridSize?: number
  /** @default 'bezier' */
  edgeStyle?: AgentEdgeStyle
  /** `hand` pans on empty space, `pointer` draws a selection box there. */
  tool?: AgentTool
  /** @default 'hand' */
  defaultTool?: AgentTool
  onToolChange?: (tool: AgentTool) => void
  /** Left out, the graph is fitted into view once it is measured. */
  defaultViewport?: AgentViewport
  /**
   * Keeps these nodes in the middle at this zoom and glides along when they change, until the
   * canvas is panned or zoomed by hand. The Fit button picks it up again.
   */
  focus?: { nodeIds: readonly string[]; zoom: number }
  /** Draws on the canvas above the cards, in canvas units. It never catches the pointer. */
  overlay?: (canvas: AgentCanvas) => ReactNode
  /** Nothing can be moved, connected or deleted; panning and zooming still work. */
  readOnly?: boolean
}
