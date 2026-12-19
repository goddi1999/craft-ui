import type { ComponentProps } from 'react'

export type AgentPoint = { x: number; y: number }
export type AgentSize = { width: number; height: number }

export type AgentNodeKind = 'start' | 'agent' | 'end' | 'tool' | 'guardrail' | 'ifElse'

type AgentNodeBase = {
  id: string
  title: string
  /** Small grey line under the title, e.g. `Agent`. */
  subtitle?: string
  /** Top-left corner in canvas units. */
  position: AgentPoint
}

export type AgentNode =
  | (AgentNodeBase & { kind: 'start' | 'agent' | 'end' | 'tool' | 'guardrail' })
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
  /** The node that is running right now: it wears the ring without being selected. */
  activeNodeId?: string | null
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
  /** Nothing can be moved, connected or deleted; panning and zooming still work. */
  readOnly?: boolean
}
