import type { ComponentProps } from 'react'

import type {
  AgentCurve,
  AgentPoint,
  AgentSize,
  AgentStudioProps,
} from '@/components/ui/agent-studio'
import type { BuddyColor, BuddyExpression, BuddySkin } from '@/components/ui/mushroom-buddy'
import type { SpeechBubbleTone } from '@/components/ui/speech-bubble'

import type { TRAVEL_STYLES } from './buddy-journey.constants'

export type TravelStyle = (typeof TRAVEL_STYLES)[number]

export type JourneyStep = {
  nodeId: string
  /** One sentence said on this card. Left out, only the name shows. */
  message?: string
}

export type BuddyTraveler = {
  id: string
  /** Shown in the bubble all the time. */
  name: string
  /** The cards it visits, in order. */
  steps: JourneyStep[]
  /** Hat, and the trail it leaves on the edges. */
  color: BuddyColor
  skin?: BuddySkin
  /** Face while it rests on a card. @default 'happy' */
  expression?: BuddyExpression
  /** Colour of the bubble. @default 'default' */
  tone?: SpeechBubbleTone
  /** @default 'glide' */
  travel?: TravelStyle
  /** 2 is twice as fast as the others, on the way and on the cards. @default 1 */
  pace?: number
}

/** `hidden` before the first round and between two, `rest` on a card, `move` on an edge. */
export type JourneyPhase = 'hidden' | 'rest' | 'move'

export type JourneyPlace = {
  /** Index into `steps`; on the way it is the card it left. */
  step: number
  phase: JourneyPhase
  /** Counts up with every arrival, which gives the order on a shared card. */
  arrival: number
}

export type JourneyQueue = {
  /** From the back of the queue; buddies on their way to or from the card count too. */
  slot: number
  size: number
  speaks: boolean
  /** On the way, with somebody still on the card it left. */
  leavesOthers: boolean
}

export type Card = AgentPoint & AgentSize
export type Leg = { from: Card; to: Card; curve?: AgentCurve }

export type BuddyJourneyProps = Omit<ComponentProps<'div'>, 'children'> &
  Pick<AgentStudioProps, 'showGrid' | 'readOnly'> & {
    nodes: NonNullable<AgentStudioProps['defaultNodes']>
    edges: NonNullable<AgentStudioProps['defaultEdges']>
    travelers: BuddyTraveler[]
    /** @default true */
    playing?: boolean
    /** Start again after the last card. @default true */
    loop?: boolean
    /** Of everyone at once. @default 1 */
    speed?: number
    /**
     * Id of the buddy the view goes along with; null shows the whole graph. Left out, the view
     * follows the first buddy on narrow screens only.
     */
    follow?: string | null
  }
