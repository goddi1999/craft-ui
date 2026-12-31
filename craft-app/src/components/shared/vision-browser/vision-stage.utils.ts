import type { BrowserCamera } from '@/components/ui/vision-browser'
import { VISION_ROOMS, type RoomPov } from '@/components/ui/vision-rooms'

export const ROOMS = VISION_ROOMS.map(({ value }) => value)
export const BEHIND = [...ROOMS, 'dark', 'none'] as const
export type Behind = (typeof BEHIND)[number]

/** Where the viewer stands in the room for each camera, and the step each page adds to it. */
const CAMERA_POV: Record<BrowserCamera, Required<RoomPov>> = {
  front: { x: 0, y: 0, zoom: 0 },
  side: { x: -1, y: 0.1, zoom: 0.2 },
  room: { x: 0, y: 0.3, zoom: -0.5 },
  tv: { x: 0, y: 0.6, zoom: -0.8 },
}
const PAGE_POV: Record<string, Required<RoomPov>> = {
  photos: { x: 0.6, y: 0.25, zoom: 0.3 },
  rose: { x: -0.6, y: -0.2, zoom: 0.5 },
}
const NO_STEP = { x: 0, y: 0, zoom: 0 }

export function povOf(camera: BrowserCamera, page: string): RoomPov {
  const [from, step] = [CAMERA_POV[camera], PAGE_POV[page] ?? NO_STEP]
  return { x: from.x + step.x, y: from.y + step.y, zoom: from.zoom + step.zoom }
}
