import type { AgentEdge, AgentNode } from '@/components/ui/agent-studio'

import { JOURNEY_EDGES, JOURNEY_NODES } from '../buddy-journey/buddy-journey.sample'

const TRAVEL_NODES: AgentNode[] = [
  { id: 'start', title: 'Start', kind: 'start', position: { x: 0, y: 200 } },
  {
    id: 'classifier',
    title: 'Classifier',
    subtitle: 'Agent',
    kind: 'agent',
    position: { x: 230, y: 200 },
  },
  {
    id: 'check',
    title: 'If / else',
    kind: 'ifElse',
    conditions: ['input.output_parsed.classification == "flight_info"'],
    position: { x: 490, y: 190 },
  },
  {
    id: 'flight',
    title: 'Flight Agent',
    subtitle: 'Agent',
    kind: 'agent',
    position: { x: 1090, y: 40 },
  },
  {
    id: 'itinerary',
    title: 'Itinerary Agent',
    subtitle: 'Agent',
    kind: 'agent',
    position: { x: 1110, y: 430 },
  },
]

const TRAVEL_EDGES: AgentEdge[] = [
  { id: 'start-classifier', from: 'start', fromPort: 'out', to: 'classifier' },
  { id: 'classifier-check', from: 'classifier', fromPort: 'out', to: 'check' },
  { id: 'check-flight', from: 'check', fromPort: 'cond-0', to: 'flight' },
  { id: 'check-itinerary', from: 'check', fromPort: 'else', to: 'itinerary' },
]

type SampleTree = {
  nodes: AgentNode[]
  edges: AgentEdge[]
  /** One run for each way through the tree. */
  routes: Record<string, readonly string[]>
}

export const TREES = {
  'Travel agent': {
    nodes: TRAVEL_NODES,
    edges: TRAVEL_EDGES,
    routes: {
      'Flight info': ['start', 'classifier', 'check', 'flight'],
      Else: ['start', 'classifier', 'check', 'itinerary'],
    },
  },
  'Nursing case': {
    nodes: JOURNEY_NODES,
    edges: JOURNEY_EDGES,
    routes: {
      Dekubitus: ['start', 'pressure', 'skin', 'wound', 'handover', 'end'],
      Vitalwerte: ['start', 'pulse', 'vitals', 'bloodPressure', 'handover', 'end'],
      '6-R-Regel': ['start', 'sixRights', 'allergy', 'injection', 'handover', 'end'],
    },
  },
} satisfies Record<string, SampleTree>

export type TreeName = keyof typeof TREES
export const TREE_NAMES = Object.keys(TREES) as TreeName[]
export const routesOf = (tree: TreeName): SampleTree['routes'] => TREES[tree].routes
