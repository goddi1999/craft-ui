import type { AgentEdge, AgentNode } from '@/components/ui/agent-studio'

/** The travel assistant: a classifier decides whether a message is about a flight or a trip. */
export const TRAVEL_NODES: AgentNode[] = [
  { id: 'start', kind: 'start', title: 'Start', position: { x: 0, y: 60 } },
  {
    id: 'classifier',
    kind: 'agent',
    title: 'Classifier',
    subtitle: 'Agent',
    position: { x: 212, y: 60 },
  },
  {
    id: 'branch',
    kind: 'ifElse',
    title: 'If / else',
    conditions: ['input.output_parsed.classification == "flight_info"'],
    position: { x: 456, y: 66 },
  },
  {
    id: 'flight',
    kind: 'agent',
    title: 'Flight Agent',
    subtitle: 'Agent',
    position: { x: 1020, y: -80 },
  },
  {
    id: 'itinerary',
    kind: 'agent',
    title: 'Itinerary Agent',
    subtitle: 'Agent',
    position: { x: 1044, y: 270 },
  },
]

export const TRAVEL_EDGES: AgentEdge[] = [
  { id: 'e-start', from: 'start', fromPort: 'out', to: 'classifier' },
  { id: 'e-classify', from: 'classifier', fromPort: 'out', to: 'branch' },
  { id: 'e-flight', from: 'branch', fromPort: 'cond-0', to: 'flight' },
  { id: 'e-itinerary', from: 'branch', fromPort: 'else', to: 'itinerary' },
]

/** The order the preview lights the cards up in when the message is about a trip. */
export const TRAVEL_RUN = ['start', 'classifier', 'branch', 'itinerary']
