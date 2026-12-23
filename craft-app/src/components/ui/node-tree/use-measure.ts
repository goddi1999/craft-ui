import { useEffect, useState, type RefObject } from 'react'

import type { AgentNode, AgentSize } from '@/components/ui/agent-studio'

import type { Box } from './node-tree.types'

const NO_BOXES: ReadonlyMap<string, Box> = new Map()

/** Size of the stage and place of every card; a card is as wide as its title, whatever the font. */
export function useMeasure(root: RefObject<HTMLElement | null>, nodes: AgentNode[]) {
  const [stage, setStage] = useState<AgentSize | null>(null)
  const [boxes, setBoxes] = useState(NO_BOXES)

  useEffect(() => {
    const element = root.current
    if (!element) return
    const cards = [...element.querySelectorAll<HTMLElement>('[data-node-id]')]
    // offset sizes ignore every transform, so the camera does not matter
    const observer = new ResizeObserver(() => {
      setStage({ width: element.offsetWidth, height: element.offsetHeight })
      setBoxes(
        new Map(
          cards.map((card) => [
            card.dataset.nodeId ?? '',
            {
              x: card.offsetLeft,
              y: card.offsetTop,
              width: card.offsetWidth,
              height: card.offsetHeight,
            },
          ]),
        ),
      )
    })
    observer.observe(element)
    cards.forEach((card) => observer.observe(card))
    return () => observer.disconnect()
  }, [root, nodes])

  return { stage, boxes }
}
