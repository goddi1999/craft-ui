import {
  GitBranch,
  MapPin,
  MessageCircleQuestion,
  Navigation,
  Play,
  ShieldCheck,
  Split,
  Square,
  Wrench,
  type LucideIcon,
} from 'lucide-react'

import type { AgentNodeKind } from './agent-studio.types'

// every transition in the studio: a strong ease-out, nothing over 200 ms
export const EASE = '[transition-timing-function:cubic-bezier(0.23,1,0.32,1)]'
export const FADE = `transition-opacity duration-150 ${EASE} motion-reduce:transition-none`

export const GRID = 20
export const ZOOM = { min: 0.25, max: 2 }
// how much one wheel unit zooms; trackpad pinch arrives as ctrl+wheel
export const WHEEL_ZOOM = 0.01
export const FIT_PADDING = 48
export const FIT_MAX_ZOOM = 1

// a basic card, and the rows of a card that lists conditions
export const NODE = { height: 64, minWidth: 148 }
export const ROWS = { header: 52, row: 36, gap: 6, bottom: 10, width: 440 }
// before the first measurement, so edges have somewhere to go
export const GUESS_WIDTH: Record<AgentNodeKind, number> = {
  start: 148,
  end: 148,
  agent: 180,
  tool: 180,
  guardrail: ROWS.width,
  ifElse: ROWS.width,
  question: 180,
  imagePin: 180,
  branch: 180,
}

// a pointer that travels less than this is a click, not a drag
export const DRAG_SLOP = 4
// arrow keys move a node this far; with shift, one grid cell
export const NUDGE = 1

export const PORT =
  'size-2.5 rounded-full border border-[#c9c9ce] bg-white dark:border-[#55555c] dark:bg-[#2a2a2e]'

export const KIND: Record<AgentNodeKind, { icon: LucideIcon; label: string; tint: string }> = {
  start: {
    icon: Play,
    label: 'Start',
    tint: 'bg-[#e3f1ec] text-[#1f7a5c] dark:bg-[#1f7a5c]/25 dark:text-[#6fd0a8]',
  },
  agent: {
    icon: Navigation,
    label: 'Agent',
    tint: 'bg-[#e6e9fb] text-[#4f63d2] dark:bg-[#4f63d2]/25 dark:text-[#a3aef5]',
  },
  end: {
    icon: Square,
    label: 'End',
    tint: 'bg-[#e0f2f1] text-[#0f766e] dark:bg-[#0f766e]/25 dark:text-[#5fd3c6]',
  },
  tool: {
    icon: Wrench,
    label: 'Tool',
    tint: 'bg-[#fcefd4] text-[#b7791f] dark:bg-[#b7791f]/25 dark:text-[#f0c060]',
  },
  guardrail: {
    icon: ShieldCheck,
    label: 'Guardrail',
    tint: 'bg-[#e6f4ea] text-[#2f855a] dark:bg-[#2f855a]/25 dark:text-[#7fd49f]',
  },
  ifElse: {
    icon: Split,
    label: 'If / else',
    tint: 'bg-[#fbefd4] text-[#c08a1e] dark:bg-[#c08a1e]/25 dark:text-[#f2c45c]',
  },
  question: {
    icon: MessageCircleQuestion,
    label: 'Open question',
    tint: 'bg-[#e0edfe] text-[#2563c9] dark:bg-[#2563c9]/30 dark:text-[#8dbbfb]',
  },
  imagePin: {
    icon: MapPin,
    label: 'Image pin',
    tint: 'bg-[#d8f3ef] text-[#0f766e] dark:bg-[#0f766e]/30 dark:text-[#5eddcc]',
  },
  branch: {
    icon: GitBranch,
    label: 'Branch',
    tint: 'bg-[#fee8d6] text-[#c2560c] dark:bg-[#c2560c]/30 dark:text-[#fdb374]',
  },
}
