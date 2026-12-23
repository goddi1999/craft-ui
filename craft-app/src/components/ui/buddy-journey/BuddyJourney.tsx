import { useInView } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { AgentStudio } from '@/components/ui/agent-studio'
import { cn } from '@/lib/utils'

import { COMPACT_WIDTH, FOLLOW_ZOOM } from './buddy-journey.constants'
import type { BuddyJourneyProps, JourneyPhase, JourneyPlace } from './buddy-journey.types'
import { queueOf } from './buddy-journey.utils'
import { JourneyBuddy } from './JourneyBuddy'

const WAITING: JourneyPlace = { step: 0, phase: 'hidden', arrival: 0 }

/**
 * Buddy heads travelling through an `AgentStudio` graph, each along its own branch and in its own
 * way. A speech bubble carries the name and, on every card, one sentence. Cards can still be
 * dragged: the heads and their trails go along.
 */
export function BuddyJourney({
  nodes,
  edges,
  travelers,
  playing = true,
  loop = true,
  speed = 1,
  follow,
  showGrid,
  readOnly,
  className,
  ...props
}: BuddyJourneyProps) {
  const root = useRef<HTMLDivElement>(null)
  const inView = useInView(root)
  const [compact, setCompact] = useState(false)
  const [places, setPlaces] = useState<Record<string, JourneyPlace>>({})

  useEffect(() => {
    const element = root.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) =>
      setCompact(entry.contentRect.width < COMPACT_WIDTH),
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const handlePlace = (id: string, step: number, phase: JourneyPhase) =>
    setPlaces((current) => {
      const arrival = Math.max(0, ...Object.values(current).map((place) => place.arrival)) + 1
      return { ...current, [id]: { step, phase, arrival } }
    })

  const byId = new Map(travelers.map((traveler) => [traveler.id, traveler]))
  const placeOf = (id: string) => places[id] ?? WAITING
  const nodeOf = (id: string) => byId.get(id)?.steps[placeOf(id).step]?.nodeId
  const edgeBetween = (from: string, to: string) =>
    edges.find((edge) => edge.from === from && edge.to === to)?.id

  const visited = travelers.flatMap(({ id }) => {
    const node = nodeOf(id)
    return node && placeOf(id).phase === 'rest' ? [node] : []
  })

  const followed = byId.get(follow === undefined && compact ? travelers[0]?.id : (follow ?? ''))
  // the view sets off together with the buddy, so it looks at the card ahead
  const ahead = followed && placeOf(followed.id)
  const focusStep = followed?.steps[ahead?.phase === 'move' ? ahead.step + 1 : (ahead?.step ?? 0)]

  return (
    <div
      ref={root}
      data-slot="buddy-journey"
      className={cn('relative h-[640px] w-full overflow-hidden', className)}
      {...props}
    >
      <ul className="sr-only">
        {travelers.map((traveler) => (
          <li key={traveler.id}>
            {traveler.name}:{' '}
            {traveler.steps
              .map((step) => nodes.find((node) => node.id === step.nodeId)?.title)
              .filter(Boolean)
              .join(', ')}
          </li>
        ))}
      </ul>
      <AgentStudio
        defaultNodes={nodes}
        defaultEdges={edges}
        activeNodeId={visited}
        focus={focusStep ? { nodeIds: [focusStep.nodeId], zoom: FOLLOW_ZOOM } : undefined}
        showGrid={showGrid}
        readOnly={readOnly}
        className="size-full"
        overlay={(canvas) => (
          // the list above says it once; bubbles that change all the time would talk without end
          <div aria-hidden>
            {travelers.map((traveler, order) => {
              const { id, steps } = traveler
              return (
                <JourneyBuddy
                  key={id}
                  traveler={traveler}
                  order={order}
                  place={placeOf(id)}
                  canvas={canvas}
                  edgeIds={steps
                    .slice(1)
                    .map((step, index) => edgeBetween(steps[index].nodeId, step.nodeId))}
                  queue={queueOf(id, travelers, placeOf)}
                  playing={playing && inView}
                  loop={loop}
                  speed={speed}
                  onPlace={handlePlace}
                />
              )
            })}
          </div>
        )}
      />
    </div>
  )
}
