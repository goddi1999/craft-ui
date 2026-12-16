/** A place in the window, in px. */
type Place = { x: number; y: number }

/** How far the head turns at most, in degrees, before the studio calms it down. */
const TURN = { side: 40, up: 26, down: 20 } as const
/** How far the eyes move ahead of the head, in units. */
const LOOK = { side: 0.1, up: 0.05, down: 0.07 } as const
/** Distance in px at which half of the turn is reached. Further away the rest comes slowly. */
const REACH = 180

/** Turns the head and the eyes of the avatar in `canvas` towards a place in the window. */
export function gazeAt(canvas: HTMLCanvasElement, { x, y }: Place) {
  const box = canvas.getBoundingClientRect()
  const [dx, dy] = [x - box.left - box.width / 2, y - box.top - box.height / 2]
  const away = Math.hypot(dx, dy) + REACH
  const [side, down] = [dx / away, dy / away]
  const way = down > 0 ? 'down' : 'up'
  return {
    body: { headYaw: side * TURN.side, headPitch: down * TURN[way] },
    look: [side * LOOK.side, -down * LOOK[way]],
  } as const
}

/** Follows the mouse or pen. A finger has no place between two touches, so it is left out. */
export function trackPointer() {
  const pointer = {
    at: null as Place | null,
    dispose: () => {
      window.removeEventListener('pointermove', handleMove)
      document.documentElement.removeEventListener('pointerleave', handleLeave)
    },
  }
  const handleMove = ({ pointerType, clientX, clientY }: PointerEvent) => {
    if (pointerType !== 'touch') pointer.at = { x: clientX, y: clientY }
  }
  const handleLeave = () => {
    pointer.at = null
  }
  window.addEventListener('pointermove', handleMove, { passive: true })
  document.documentElement.addEventListener('pointerleave', handleLeave)
  return pointer
}
