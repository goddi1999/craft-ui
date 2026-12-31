import {
  DndContext,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { ReactNode } from 'react'

/** A press that moves less than this is a click on the page. */
const MOUSE = { activationConstraint: { distance: 6 } }
/** A finger that moves at once scrolls the page; one that rests first takes the browser along. */
const TOUCH = { activationConstraint: { delay: 180, tolerance: 8 } }

/** Lets everything inside be dragged with the mouse, a finger or the arrow keys. */
export function BrowserDragContext({ children }: { children: ReactNode }) {
  const sensors = useSensors(
    useSensor(MouseSensor, MOUSE),
    useSensor(TouchSensor, TOUCH),
    useSensor(KeyboardSensor),
  )
  return (
    <DndContext sensors={sensors} autoScroll={false}>
      {children}
    </DndContext>
  )
}
