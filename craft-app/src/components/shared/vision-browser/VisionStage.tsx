import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'

import { ButterflyBloom } from '@/components/ui/butterfly-bloom'
import {
  CameraSwitch,
  VisionBrowser,
  type BrowserCamera,
  type VisionBrowserView,
} from '@/components/ui/vision-browser'
import { VisionRooms } from '@/components/ui/vision-rooms'
import { cn } from '@/lib/utils'

import { povOf, ROOMS, type Behind } from './vision-stage.utils'

type VisionStageProps = {
  views: VisionBrowserView[]
  behind: Behind
  camera: BrowserCamera
  onCameraChange: (camera: BrowserCamera) => void
  angle: number
  curve: number
}

/** The browser in a room. The room's camera moves with the browser's, and with every page. */
export function VisionStage({
  views,
  behind,
  camera,
  onCameraChange,
  angle,
  curve,
}: VisionStageProps) {
  const [page, setPage] = useState(views[0].value)
  const room = ROOMS.find((value) => value === behind)

  return (
    <div className="relative isolate grid min-h-[min(56rem,100svh)] w-full place-items-center overflow-hidden px-4 pt-10 pb-24 sm:px-10">
      <AnimatePresence initial={false}>
        {behind !== 'none' && (
          <motion.div
            // the rooms are one place that changes, so they share a key
            key={room ? 'rooms' : 'dark'}
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 -z-10"
          >
            {room ? (
              <VisionRooms room={room} pov={povOf(camera, page)} className="size-full" />
            ) : (
              <ButterflyBloom className="aspect-auto size-full" />
            )}
          </motion.div>
        )}
      </AnimatePresence>
      {/* the lights go down for the big screen */}
      <div
        aria-hidden
        className={cn(
          'pointer-events-none absolute inset-0 -z-10 bg-black opacity-0 transition-opacity duration-900 ease-[cubic-bezier(0.32,0.72,0,1)]',
          camera === 'tv' && behind !== 'none' && 'opacity-45',
        )}
      />
      <VisionBrowser
        views={views}
        onViewChange={setPage}
        camera={camera}
        angle={angle}
        curve={curve}
      />
      <CameraSwitch
        value={camera}
        onChange={onCameraChange}
        className="absolute bottom-6 left-1/2 -translate-x-1/2"
      />
    </div>
  )
}
