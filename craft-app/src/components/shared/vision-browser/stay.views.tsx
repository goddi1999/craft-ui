import { BedDouble, Flower2, Images } from 'lucide-react'

import { GlyphRose } from '@/components/ui/glyph-rose'
import type { VisionBrowserView } from '@/components/ui/vision-browser'

import { STAY_ADDRESS, STAY_ROOMS } from './stay.data'
import { StayPage } from './StayPage'
import { StayPhotos } from './StayPhotos'
import { StayRoomView } from './StayRoomView'

/** Three pages with a tab, and one for every room that opens from inside. */
export const STAY_VIEWS: VisionBrowserView[] = [
  {
    value: 'stays',
    label: 'Stays',
    icon: BedDouble,
    address: STAY_ADDRESS,
    content: <StayPage />,
  },
  {
    value: 'photos',
    label: 'Photos',
    icon: Images,
    address: `${STAY_ADDRESS}/photos`,
    content: <StayPhotos />,
  },
  {
    value: 'rose',
    label: 'Rose',
    icon: Flower2,
    address: `${STAY_ADDRESS}/rose`,
    content: (
      <div className="grid min-h-full place-items-center bg-black p-4">
        <GlyphRose loop />
      </div>
    ),
  },
  ...STAY_ROOMS.map((room) => ({
    value: room.id,
    label: room.name,
    address: `${STAY_ADDRESS}/${room.id}`,
    content: <StayRoomView room={room} />,
  })),
]
