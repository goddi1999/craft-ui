import type { AgentEdge, AgentNode } from '@/components/ui/agent-studio'
import type { BuddyTraveler, JourneyStep } from '@/components/ui/buddy-journey'

const COLUMN = 310
const ROW = 100

/**
 * Fourteen steps of a nursing case from Start to Ende; columns and rows as in a table. Start
 * leads to game components only: a branch needs an answer to decide on, so it follows one.
 */
const CASE_STEPS: [
  id: string,
  title: string,
  kind: 'start' | 'question' | 'imagePin' | 'branch' | 'end',
  col: number,
  row: number,
][] = [
  ['start', 'Start', 'start', 0, 4],
  ['pressure', 'Dekubitus erkennen', 'imagePin', 1, 1],
  ['pulse', 'Puls ertasten', 'imagePin', 1, 4],
  ['sixRights', '6-R-Regel', 'question', 1, 7],
  ['skin', 'Haut intakt?', 'branch', 2, 1],
  ['vitals', 'Vitalwerte stabil?', 'branch', 2, 4],
  ['allergy', 'Allergie bekannt?', 'branch', 2, 7],
  ['wound', 'Wunde versorgen', 'question', 3, 0],
  ['pain', 'Schmerz erfassen', 'question', 3, 2],
  ['bloodPressure', 'Blutdruck messen', 'question', 3, 4],
  ['emergency', 'Notruf absetzen', 'question', 3, 6],
  ['injection', 'Injektionsort finden', 'imagePin', 3, 8],
  ['handover', 'Übergabe', 'question', 4, 4],
  ['end', 'Ende', 'end', 5, 4],
]

const SUBTITLES = {
  start: undefined,
  question: 'Offene Frage',
  imagePin: 'Bild-Pin',
  branch: 'Verzweigung',
  end: undefined,
}

export const JOURNEY_NODES: AgentNode[] = CASE_STEPS.map(([id, title, kind, col, row]) => ({
  id,
  title,
  kind,
  subtitle: SUBTITLES[kind],
  position: { x: col * COLUMN, y: row * ROW },
}))

export const JOURNEY_EDGES: AgentEdge[] = [
  ['start', 'pressure'],
  ['start', 'pulse'],
  ['start', 'sixRights'],
  ['pressure', 'skin'],
  ['pulse', 'vitals'],
  ['sixRights', 'allergy'],
  ['skin', 'wound'],
  ['skin', 'pain'],
  ['vitals', 'pain'],
  ['vitals', 'bloodPressure'],
  ['vitals', 'emergency'],
  ['allergy', 'emergency'],
  ['allergy', 'injection'],
  ['wound', 'handover'],
  ['pain', 'handover'],
  ['bloodPressure', 'handover'],
  ['emergency', 'handover'],
  ['injection', 'handover'],
  ['handover', 'end'],
].map(([from, to]) => ({ id: `${from}-${to}`, from, fromPort: 'out', to }))

const SAYS: Record<string, string> = {
  start: 'Los geht’s!',
  skin: 'Ich lerne, Haut zu beurteilen.',
  vitals: 'Ich lerne, Vitalwerte zu deuten.',
  allergy: 'Ich lerne, nach Allergien zu fragen.',
  pressure: 'Ich lerne, Dekubitus früh zu sehen.',
  pain: 'Ich lerne, Schmerzen einzuschätzen.',
  pulse: 'Ich lerne, den Puls zu ertasten.',
  emergency: 'Ich lerne, im Notfall zu handeln.',
  sixRights: 'Ich lerne die 6-R-Regel.',
  wound: 'Ich lerne, Wunden zu versorgen.',
  bloodPressure: 'Ich lerne, Blutdruck zu messen.',
  injection: 'Ich lerne, wo ich sicher injiziere.',
  handover: 'Ich lerne, sicher zu übergeben.',
  end: 'Geschafft!',
}

const route = (...ids: string[]): JourneyStep[] =>
  ids.map((nodeId) => ({ nodeId, message: SAYS[nodeId] }))

const MIA = { id: 'mia', name: 'Mia', color: 'pink', skin: 'almond', tone: 'pink' } as const
const BEN = { id: 'ben', name: 'Ben', color: 'amber', skin: 'ink', tone: 'amber' } as const
const ZOE = { id: 'zoe', name: 'Zoe', color: 'blue', skin: 'blush', tone: 'blue' } as const
const KOFI = { id: 'kofi', name: 'Kofi', color: 'green', skin: 'cocoa', tone: 'green' } as const

export const JOURNEY_SCENARIOS = {
  'Own paths': [
    {
      ...MIA,
      travel: 'glide',
      steps: route('start', 'pressure', 'skin', 'wound', 'handover', 'end'),
    },
    {
      ...BEN,
      travel: 'hop',
      expression: 'smug',
      steps: route('start', 'pulse', 'vitals', 'bloodPressure', 'handover', 'end'),
    },
    {
      ...ZOE,
      travel: 'roll',
      expression: 'wink',
      steps: route('start', 'sixRights', 'allergy', 'injection', 'handover', 'end'),
    },
  ],
  'Study group': [
    {
      ...MIA,
      travel: 'glide',
      steps: route('start', 'pulse', 'vitals', 'pain', 'handover', 'end'),
    },
    {
      ...BEN,
      travel: 'hop',
      steps: route('start', 'pulse', 'vitals', 'bloodPressure', 'handover', 'end'),
    },
    {
      ...ZOE,
      travel: 'glide',
      steps: route('start', 'pulse', 'vitals', 'emergency', 'handover', 'end'),
    },
  ],
  Race: [
    {
      ...KOFI,
      travel: 'dash',
      expression: 'excited',
      pace: 1.5,
      steps: route('start', 'pressure', 'skin', 'pain', 'handover', 'end'),
    },
    {
      ...ZOE,
      travel: 'roll',
      pace: 1.2,
      steps: route('start', 'sixRights', 'allergy', 'emergency', 'handover', 'end'),
    },
    {
      ...BEN,
      travel: 'hop',
      expression: 'sleepy',
      pace: 0.8,
      steps: route('start', 'pulse', 'vitals', 'bloodPressure', 'handover', 'end'),
    },
  ],
} satisfies Record<string, BuddyTraveler[]>

export type JourneyScenario = keyof typeof JOURNEY_SCENARIOS
export const JOURNEY_SCENARIO_NAMES = Object.keys(JOURNEY_SCENARIOS) as JourneyScenario[]
