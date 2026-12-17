import { CARD, FAR, FLING, PRESS, REACH, ROOM, SKEW, STEP, TURN } from './card-swap.constants'

/** The fixed place of the card that has `depth` cards in front of it. */
export const toSlot = (depth: number) =>
  `translate3d(${depth * STEP.x}px, ${-depth * STEP.y}px, ${-depth * STEP.z}px) skewY(${SKEW}deg)`

/** How many cards are in front of card `index` after `turns` swaps. */
export const toDepth = (index: number, turns: number, count: number) =>
  (((index - turns) % count) + count) % count

const pull = (distance: number) => REACH * Math.tanh(distance / REACH)

/** The front slot, moved by a drag. */
export const toDragged = (dx: number, dy: number) =>
  `${toSlot(0)} translate(${pull(dx)}px, ${pull(dy)}px) rotate(${pull(dx) * TURN}deg)`

/** A press, a long drag and a quick fling send the card back; anything else springs home. */
export const isSentBack = (distance: number, ms: number) =>
  distance < PRESS ||
  distance > FAR ||
  (distance > FLING.distance && distance / Math.max(1, ms) > FLING.speed)

/** Sizes for a stack of `visible` cards, with the viewer in front of its middle. */
export const toLayout = (visible: number) => {
  const spread = { x: STEP.x * (visible - 1), y: STEP.y * (visible - 1) }
  const width = CARD.width + spread.x
  return {
    root: { width: width + ROOM.x, height: CARD.height + spread.y + ROOM.y },
    stage: {
      ...CARD,
      // in a narrow place the room goes first, so the stack itself still fits
      left: `max(0px, 50% - ${width / 2}px)`,
      bottom: ROOM.y / 2,
      perspectiveOrigin: `${width / 2}px ${(CARD.height - spread.y) / 2}px`,
    },
  }
}
