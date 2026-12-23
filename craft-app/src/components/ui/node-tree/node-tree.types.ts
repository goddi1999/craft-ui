import type { ComponentProps, Ref } from 'react'

import type { AgentEdge, AgentNode, AgentPoint, AgentSize } from '@/components/ui/agent-studio'
import type { ChargeColor } from '@/components/ui/charge-card'
import type { EaseChoice } from '@/components/ui/ease-visualizer'

import type { NODE_TREE_VIEWS } from './node-tree.constants'

export type NodeTreeView = (typeof NODE_TREE_VIEWS)[number]

/** Any agent bot colour, white or the violet accent. */
export type TreeColor = ChargeColor

/** `waiting` lies flat on the floor, `active` is running, `done` has run, or nothing runs. */
export type NodeStatus = 'waiting' | 'active' | 'done'

/** Degrees the floor is turned by: `lift` tips it back, `turn` swings a side, `spin` rotates it. */
export type Angles = { lift: number; turn: number; spin: number }

/** Where the camera is: its angles, the point on the floor in the middle, and the picture. */
export type Pose = Angles & AgentPoint & { zoom: number; panX: number; panY: number }

export type Box = AgentPoint & AgentSize

/** A line from one card to the next. */
export type EdgeCurve = { path: string; start: AgentPoint; end: AgentPoint }

export type NodeTreeActions = {
  /** Takes the tree apart and puts it together again. */
  build: () => void
  /** Starts the run from the first node. */
  run: () => void
  /** Turns the whole tree to an angle. */
  look: (view: NodeTreeView) => void
  /** Moves in on one node, at `closeUpView` or at the angle given here. */
  focus: (nodeId: string, view?: NodeTreeView) => void
}

export type NodeTreeProps = Omit<ComponentProps<'div'>, 'children'> & {
  nodes: AgentNode[]
  edges: AgentEdge[]
  /** Ids of the nodes a run visits, in order. Left out, nothing runs. */
  route?: readonly string[]
  /** @default true */
  playing?: boolean
  /** Run again after the last node. @default true */
  loop?: boolean
  /** Of the run; 2 is twice as fast. @default 1 */
  speed?: number
  /** The angle it settles on after the build. @default 'front' */
  defaultView?: NodeTreeView
  onViewChange?: (view: NodeTreeView) => void
  /**
   * The angle a click on a node zooms in at. `same` zooms straight in at the angle the tree is
   * seen from. Close up, the row of angles turns the camera around that node. @default 'same'
   */
  closeUpView?: NodeTreeView | 'same'
  /** Of the lines nothing has passed yet. @default a quiet grey */
  lineColor?: TreeColor
  /** Of the cards: full where the run is, lighter elsewhere. @default the second signal colour, only where the run is */
  borderColor?: TreeColor
  /** The two colours of the signals along the lines the run has passed. @default ['amber', 'purple'] */
  signalColors?: readonly [TreeColor, TreeColor]
  /** How a card comes down during the build. @default power4.out */
  buildEase?: EaseChoice
  /** How the camera moves from one angle to the next. @default power3.inOut */
  cameraEase?: EaseChoice
  /** The row of angles at the bottom. @default true */
  showViews?: boolean
  /** `build`, `run`, `look` and `focus`, to call from outside. */
  actionsRef?: Ref<NodeTreeActions>
}
