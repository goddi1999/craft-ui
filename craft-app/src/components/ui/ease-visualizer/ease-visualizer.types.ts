import type { ComponentProps } from 'react'

import type {
  CORE_EASES,
  DURATIONS,
  EASE_TYPES,
  EXTRA_EASES,
  PACK_EASES,
  VIEWS,
} from './ease-visualizer.constants'

export type EaseFamily =
  | (typeof CORE_EASES)[number]['family']
  | (typeof PACK_EASES)[number]
  | (typeof EXTRA_EASES)[number]

export type EaseType = (typeof EASE_TYPES)[number]

export type EaseDuration = (typeof DURATIONS)[number]

export type EaseView = (typeof VIEWS)[number]

/** One pick in the visualizer: a family, and for the adjustable ones its direction. */
export type EaseChoice = {
  family: EaseFamily
  type: EaseType
}

export type EaseVisualizerProps = Omit<ComponentProps<'div'>, 'children'> & {
  /** The ease shown first. @default { family: 'power1', type: 'out' } */
  defaultEase?: EaseChoice
  /** Called with the GSAP ease string each time another ease is picked. */
  onEaseChange?: (ease: string) => void
  /** Seconds the preview takes. @default 2.5 */
  defaultDuration?: EaseDuration
  /** How the preview shows the ease: a graph, a clock hand or a moving box. @default 'graph' */
  defaultView?: EaseView
  /** Plays the preview once when the visualizer appears. @default true */
  autoPlay?: boolean
}
