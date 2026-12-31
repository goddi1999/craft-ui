import type { ComponentProps } from 'react'

export type VisionRoom = 'loft' | 'lagoon'

/** Where the camera stands. All zero is the middle of the room. */
export type RoomPov = {
  /** -1 is a step to the left, 1 a step to the right. */
  x?: number
  /** -1 is lower, 1 is higher. */
  y?: number
  /** 1 is a step towards the window. */
  zoom?: number
}

export type VisionRoomsProps = ComponentProps<'div'> & {
  /** The room around the children. Another one morphs into place. @default 'loft' */
  room?: VisionRoom
  /** The camera glides here with one spring, so near things move more than far ones. */
  pov?: RoomPov
  /** The model with both rooms. @default '/vision-rooms/rooms.glb' */
  src?: string
}
